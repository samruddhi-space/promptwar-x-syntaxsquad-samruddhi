import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "../src/app.js";
import { ApiConfigurationError } from "../src/utils/errors.js";

async function startTestServer(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test("Vercel entry serves GET /api/health without a Gemini API key", async () => {
  const previousVercel = process.env.VERCEL;
  const previousApiKey = process.env.GEMINI_API_KEY;
  process.env.VERCEL = "1";
  delete process.env.GEMINI_API_KEY;

  let server;
  try {
    const { default: app } = await import("../src/app.js");
    const { default: entryApp } = await import("../index.js");
    assert.equal(typeof app, "function");
    assert.equal(entryApp, app);

    const started = await startTestServer(app);
    server = started.server;

    const res = await fetch(`${started.baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, "ok");
    assert.equal(body.geminiConfigured, false);
    assert.equal(typeof body.model, "string");
    assert.equal("geminiApiKey" in body, false);
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }

    if (previousVercel === undefined) {
      delete process.env.VERCEL;
    } else {
      process.env.VERCEL = previousVercel;
    }

    if (previousApiKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = previousApiKey;
    }
  }
});

test("POST /api/events/plan returns 400 for invalid input", async () => {
  const app = createApp();
  const { server, baseUrl } = await startTestServer(app);
  try {
    const res = await fetch(`${baseUrl}/api/events/plan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "" }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.code, "VALIDATION_ERROR");
    assert.ok(Array.isArray(body.details));
  } finally {
    server.close();
  }
});

test("POST /api/events/plan returns 503 when Gemini API key is missing", async () => {
  const app = createApp({
    orchestratorDeps: {
      createClient: () => {
        throw new ApiConfigurationError("GEMINI_API_KEY is missing.");
      },
    },
  });
  const { server, baseUrl } = await startTestServer(app);
  try {
    const res = await fetch(`${baseUrl}/api/events/plan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Hackathon",
        eventType: "Hackathon",
        date: "2026-12-20",
        format: "virtual",
        headcount: 50,
        budget: 1000,
      }),
    });
    assert.equal(res.status, 503);
    const body = await res.json();
    assert.equal(body.code, "API_CONFIGURATION_ERROR");
  } finally {
    server.close();
  }
});
