import { AgentOutputError } from "./errors.js";

/**
 * Extracts and parses a JSON object from a Gemini text response.
 * Handles plain JSON as well as markdown-fenced JSON blocks safely.
 */
export function parseAgentJson(rawText, agentName = "Agent") {
  if (typeof rawText !== "string" || rawText.trim().length === 0) {
    throw new AgentOutputError(`${agentName} returned an empty response.`);
  }

  let candidate = rawText.trim();

  // Strip ```json ... ``` or ``` ... ``` fences if present.
  const fenceMatch = candidate.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenceMatch) {
    candidate = fenceMatch[1].trim();
  }

  try {
    const parsed = JSON.parse(candidate);
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new AgentOutputError(
        `${agentName} returned JSON, but expected a top-level object.`
      );
    }
    return parsed;
  } catch (err) {
    if (err instanceof AgentOutputError) {
      throw err;
    }

    // Fallback: try locating the outermost JSON object braces if extra prose wrapped it.
    const firstBrace = candidate.indexOf("{");
    const lastBrace = candidate.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const sliced = candidate.slice(firstBrace, lastBrace + 1);
      try {
        const parsed = JSON.parse(sliced);
        if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
          return parsed;
        }
      } catch {
        // Fall through to throw clear AgentOutputError below.
      }
    }

    throw new AgentOutputError(
      `${agentName} returned malformed JSON that could not be parsed.`,
      { parseError: err.message }
    );
  }
}
