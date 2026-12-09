import { MASTERMIND_SCHEMA } from "./schemas.js";

const MASTERMIND_SYSTEM_INSTRUCTION = `You are Mastermind, an expert strategic event architect.
Given an event brief, analyze the requirements and design a clear, realistic strategic plan covering:
- Event objectives, target audience, theme, and strategy
- Event phases and high-level milestones
- High-level budget priorities with estimated allocations (every budget item must have isEstimate: true and stay within the user's total budget)
- Assumptions and missing information that the organizer still needs to confirm

Rules:
- Never invent vendor quotations, venue availability, or confirmed bookings.
- Clearly label all budget figures as estimates and list assumptions explicitly.
- Stay practical and structured so Workhorse can translate your strategy into tasks, schedules, and logistics.
- Return valid JSON matching the requested schema.`;

export async function runMastermindAgent(geminiClient, eventInput) {
  const prompt = [
    "Create the strategic event plan for the following event brief:",
    JSON.stringify(eventInput, null, 2),
  ].join("\n\n");

  return geminiClient.generateStructuredJson({
    agentName: "Mastermind",
    systemInstruction: MASTERMIND_SYSTEM_INSTRUCTION,
    prompt,
    jsonSchema: MASTERMIND_SCHEMA,
    temperature: 0.4,
  });
}
