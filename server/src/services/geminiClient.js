import { GoogleGenAI } from "@google/genai";
import { getEnvConfig } from "../config/env.js";
import { ApiConfigurationError, GeminiApiError } from "../utils/errors.js";
import { parseAgentJson } from "../utils/jsonParser.js";

const MAX_ATTEMPTS = 3;
const RETRY_BASE_DELAY_MS = 250;

function sanitizeErrorMessage(message, apiKey) {
  if (!message) {
    return "Unknown Gemini API error";
  }
  let sanitized = String(message);
  if (apiKey) {
    sanitized = sanitized.split(apiKey).join("[REDACTED]");
  }
  return sanitized;
}

function getUpstreamStatus(err) {
  const candidates = [
    err?.status,
    err?.statusCode,
    err?.response?.status,
    err?.error?.code,
  ];

  for (const candidate of candidates) {
    const status = Number(candidate);
    if (Number.isInteger(status) && status >= 100 && status <= 599) {
      return status;
    }
  }

  const providerStatus = err?.error?.status || err?.status;
  if (providerStatus === "UNAVAILABLE") return 503;
  if (providerStatus === "RESOURCE_EXHAUSTED") return 429;
  return undefined;
}

function isRetryableStatus(status) {
  return status === 429 || (status >= 500 && status <= 599);
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateWithRetry(generate, sleep) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await generate();
    } catch (err) {
      const status = getUpstreamStatus(err);
      if (!isRetryableStatus(status) || attempt >= MAX_ATTEMPTS) {
        throw err;
      }

      await sleep(RETRY_BASE_DELAY_MS * 2 ** (attempt - 1));
    }
  }
}

export function createGeminiClient({
  aiClient,
  sleep = wait,
  logger = console,
} = {}) {
  const env = getEnvConfig();

  if (!env.isGeminiConfigured) {
    throw new ApiConfigurationError(
      "GEMINI_API_KEY is missing or still set to a placeholder in server/.env."
    );
  }

  const ai =
    aiClient ||
    new GoogleGenAI({
      apiKey: env.geminiApiKey,
      httpOptions: { retryOptions: { attempts: 1 } },
    });

  return {
    model: env.geminiModel,

    async generateStructuredJson({
      agentName,
      systemInstruction,
      prompt,
      jsonSchema,
      temperature = 0.4,
    }) {
      let modelUsed = env.geminiModel;

      try {
        const generate = (model) =>
          ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              systemInstruction,
              responseMimeType: "application/json",
              responseJsonSchema: jsonSchema,
              temperature,
            },
          });

        let response;
        try {
          response = await generateWithRetry(
            () => generate(env.geminiModel),
            sleep
          );
        } catch (primaryError) {
          const fallbackModel = env.geminiFallbackModel;
          if (
            getUpstreamStatus(primaryError) !== 503 ||
            !fallbackModel ||
            fallbackModel === env.geminiModel
          ) {
            throw primaryError;
          }

          modelUsed = fallbackModel;
          response = await generate(fallbackModel);
        }

        const result = parseAgentJson(response?.text, agentName);
        logger.info("Gemini model succeeded", {
          agentName,
          model: sanitizeErrorMessage(modelUsed, env.geminiApiKey),
        });
        return result;
      } catch (err) {
        if (
          err.name === "AgentOutputError" ||
          err.name === "ApiConfigurationError"
        ) {
          throw err;
        }

        const safeMsg = sanitizeErrorMessage(err?.message, env.geminiApiKey);
        const upstreamStatus = getUpstreamStatus(err);
        if (isRetryableStatus(upstreamStatus)) {
          const fallbackWasUsed = modelUsed !== env.geminiModel;
          const message = fallbackWasUsed
            ? `${agentName} could not complete the request. The primary model failed with 503 after ${MAX_ATTEMPTS} attempts, and the fallback model failed with ${upstreamStatus}. Please try again shortly.`
            : `${agentName} is temporarily unavailable because Gemini is busy or experiencing an outage. The request failed after ${MAX_ATTEMPTS} attempts. Please try again shortly.`;

          throw new GeminiApiError(message, 503, {
            model: sanitizeErrorMessage(modelUsed, env.geminiApiKey),
            upstreamStatus,
            attempts: fallbackWasUsed ? 1 : MAX_ATTEMPTS,
            ...(fallbackWasUsed && {
              primaryModel: sanitizeErrorMessage(
                env.geminiModel,
                env.geminiApiKey
              ),
              primaryAttempts: MAX_ATTEMPTS,
            }),
          });
        }

        const httpStatus = upstreamStatus === 429 ? 429 : 502;

        throw new GeminiApiError(
          `${agentName} failed during Gemini API call: ${safeMsg}`,
          httpStatus,
          {
            model: sanitizeErrorMessage(modelUsed, env.geminiApiKey),
            upstreamStatus,
          }
        );
      }
    },
  };
}
