import assert from "node:assert/strict";
import test from "node:test";
import { createGeminiClient } from "../src/services/geminiClient.js";
import { AgentOutputError, GeminiApiError } from "../src/utils/errors.js";

const originalApiKey = process.env.GEMINI_API_KEY;
const originalFallbackModel = process.env.GEMINI_FALLBACK_MODEL;

test.beforeEach(() => {
  process.env.GEMINI_API_KEY = "test-gemini-key";
  delete process.env.GEMINI_FALLBACK_MODEL;
});

test.after(() => {
  if (originalApiKey === undefined) {
    delete process.env.GEMINI_API_KEY;
  } else {
    process.env.GEMINI_API_KEY = originalApiKey;
  }

  if (originalFallbackModel === undefined) {
    delete process.env.GEMINI_FALLBACK_MODEL;
  } else {
    process.env.GEMINI_FALLBACK_MODEL = originalFallbackModel;
  }
});

function makeError(status, message = `Gemini returned ${status}`) {
  return Object.assign(new Error(message), { status });
}

function makeAiClient(responses) {
  let calls = 0;
  const modelsCalled = [];
  return {
    get calls() {
      return calls;
    },
    modelsCalled,
    aiClient: {
      models: {
        async generateContent({ model }) {
          modelsCalled.push(model);
          const response = responses[Math.min(calls, responses.length - 1)];
          calls += 1;
          if (response instanceof Error) {
            throw response;
          }
          return response;
        },
      },
    },
  };
}

async function requestPlan(client) {
  return client.generateStructuredJson({
    agentName: "Mastermind",
    systemInstruction: "test instruction",
    prompt: "test prompt",
    jsonSchema: {},
  });
}

test("retries 429 and 5xx Gemini errors with exponential backoff", async (t) => {
  for (const status of [429, 500, 503]) {
    await t.test(`retries status ${status}`, async () => {
      const execution = makeAiClient([
        makeError(status),
        makeError(status),
        { text: '{"ok":true}' },
      ]);
      const delays = [];
      const client = createGeminiClient({
        aiClient: execution.aiClient,
        sleep: async (ms) => delays.push(ms),
        logger: { info() {} },
      });

      assert.deepEqual(await requestPlan(client), { ok: true });
      assert.equal(execution.calls, 3);
      assert.deepEqual(delays, [250, 500]);
    });
  }
});

test("uses the configured fallback model after three primary 503s", async () => {
  process.env.GEMINI_FALLBACK_MODEL = "fallback-test-model";
  const execution = makeAiClient([
    makeError(503),
    makeError(503),
    makeError(503),
    { text: '{"ok":true}' },
  ]);
  const logs = [];
  const client = createGeminiClient({
    aiClient: execution.aiClient,
    sleep: async () => {},
    logger: { info: (message, details) => logs.push({ message, details }) },
  });

  assert.deepEqual(await requestPlan(client), { ok: true });
  assert.equal(execution.calls, 4);
  assert.deepEqual(execution.modelsCalled, [
    client.model,
    client.model,
    client.model,
    "fallback-test-model",
  ]);
  assert.deepEqual(logs, [
    {
      message: "Gemini model succeeded",
      details: {
        agentName: "Mastermind",
        model: "fallback-test-model",
      },
    },
  ]);
  assert.equal(JSON.stringify(logs).includes("test-gemini-key"), false);
});

test("does not retry a permanent fallback-model error", async () => {
  process.env.GEMINI_FALLBACK_MODEL = "fallback-test-model";
  const execution = makeAiClient([
    makeError(503),
    makeError(503),
    makeError(503),
    makeError(401, "Invalid key: test-gemini-key"),
  ]);
  const client = createGeminiClient({
    aiClient: execution.aiClient,
    sleep: async () => {},
    logger: { info() {} },
  });

  await assert.rejects(requestPlan(client), (err) => {
    assert.ok(err instanceof GeminiApiError);
    assert.equal(err.message.includes("test-gemini-key"), false);
    return true;
  });
  assert.equal(execution.calls, 4);
  assert.deepEqual(execution.modelsCalled, [
    client.model,
    client.model,
    client.model,
    "fallback-test-model",
  ]);
});

test("does not use the fallback for non-503 errors", async () => {
  process.env.GEMINI_FALLBACK_MODEL = "fallback-test-model";
  const execution = makeAiClient([
    makeError(500),
    makeError(500),
    makeError(500),
  ]);
  const client = createGeminiClient({
    aiClient: execution.aiClient,
    sleep: async () => {},
    logger: { info() {} },
  });

  await assert.rejects(requestPlan(client), GeminiApiError);
  assert.equal(execution.calls, 3);
  assert.ok(execution.modelsCalled.every((model) => model === client.model));
});

test("returns a clear temporary error after three transient failures", async () => {
  const execution = makeAiClient([
    makeError(503),
    makeError(503),
    makeError(503),
  ]);
  const delays = [];
  const client = createGeminiClient({
    aiClient: execution.aiClient,
    sleep: async (ms) => delays.push(ms),
    logger: { info() {} },
  });

  await assert.rejects(requestPlan(client), (err) => {
    assert.ok(err instanceof GeminiApiError);
    assert.equal(err.statusCode, 503);
    assert.match(err.message, /failed after 3 attempts/i);
    assert.match(err.message, /try again shortly/i);
    assert.equal(err.details.upstreamStatus, 503);
    assert.equal(err.details.attempts, 3);
    return true;
  });
  assert.equal(execution.calls, 3);
  assert.deepEqual(delays, [250, 500]);
});

test("does not retry permanent API errors or malformed requests", async (t) => {
  for (const status of [400, 401, 403]) {
    await t.test(`does not retry status ${status}`, async () => {
      process.env.GEMINI_FALLBACK_MODEL = "fallback-test-model";
      const execution = makeAiClient([
        makeError(status, "Invalid key: test-gemini-key"),
      ]);
      const delays = [];
      const client = createGeminiClient({
        aiClient: execution.aiClient,
        sleep: async (ms) => delays.push(ms),
        logger: { info() {} },
      });

      await assert.rejects(requestPlan(client), (err) => {
        assert.ok(err instanceof GeminiApiError);
        assert.equal(err.message.includes("test-gemini-key"), false);
        return true;
      });
      assert.equal(execution.calls, 1);
      assert.equal(execution.modelsCalled[0], client.model);
      assert.deepEqual(delays, []);
    });
  }
});

test("does not retry malformed model output", async () => {
  const execution = makeAiClient([{ text: "not valid JSON" }]);
  const delays = [];
  const client = createGeminiClient({
    aiClient: execution.aiClient,
    sleep: async (ms) => delays.push(ms),
    logger: { info() {} },
  });

  await assert.rejects(requestPlan(client), AgentOutputError);
  assert.equal(execution.calls, 1);
  assert.deepEqual(delays, []);
});
