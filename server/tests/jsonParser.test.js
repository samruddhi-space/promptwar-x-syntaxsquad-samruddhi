import assert from "node:assert/strict";
import test from "node:test";
import { parseAgentJson } from "../src/utils/jsonParser.js";

test("parseAgentJson parses raw JSON object", () => {
  const result = parseAgentJson('{"approved": true, "issues": []}', "TestAgent");
  assert.deepEqual(result, { approved: true, issues: [] });
});

test("parseAgentJson strips markdown code fences", () => {
  const result = parseAgentJson(
    '```json\n{"eventTitle": "Hackathon"}\n```',
    "Mastermind"
  );
  assert.equal(result.eventTitle, "Hackathon");
});

test("parseAgentJson throws AgentOutputError on malformed JSON", () => {
  assert.throws(
    () => parseAgentJson("{broken json", "Workhorse"),
    (err) => err.name === "AgentOutputError" && err.statusCode === 502
  );
});

test("parseAgentJson rejects top-level arrays", () => {
  assert.throws(
    () => parseAgentJson("[1, 2, 3]", "Workhorse"),
    (err) => err.name === "AgentOutputError"
  );
});
