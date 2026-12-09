import { DEVILS_ADVOCATE_SCHEMA } from "./schemas.js";

const DEVILS_ADVOCATE_SYSTEM_INSTRUCTION = `You are Devil's Advocate, a sharp event risk analyst and critical reviewer.
Examine the user's event brief, Mastermind's strategic plan, and Workhorse's execution plan to uncover:
- Unrealistic or overlapping schedules, insufficient setup/teardown buffers, or missing run-of-show transitions
- Budget problems (exceeding user budget, missing contingency, underestimated or unsummed categories, or invented quotes)
- Missing tasks, unclear owners/deadlines, or broken dependencies
- Operational risks across weather (if relevant), venue constraints, technical/AV/Wi-Fi failures, accessibility gaps, safety/compliance, and backup plans

Rules:
- Return specific, constructive corrections and severity levels ("Critical", "High", "Medium", or "Low") for each issue.
- Never approve a plan (approved MUST be false) if ANY unresolved Critical issue exists, or if High severity issues still require plan revision.
- Check weather, venue, technical, accessibility, and backupPlans explicitly in checkedAreas (noting "N/A - virtual event" with digital equivalents where appropriate).
- Never invent vendor quotes, venue availability, or confirmed bookings.
- Return valid JSON matching the requested schema.`;

export async function runDevilsAdvocateAgent(
  geminiClient,
  { eventInput, mastermindPlan, workhorsePlan, validationResult, iteration = 0 }
) {
  const prompt = [
    `Review Pass: ${iteration === 0 ? "Initial Review" : `Re-review after Revision #${iteration}`}`,
    "User Event Brief:\n" + JSON.stringify(eventInput, null, 2),
    "Mastermind Strategic Plan:\n" + JSON.stringify(mastermindPlan, null, 2),
    "Workhorse Execution Plan:\n" + JSON.stringify(workhorsePlan, null, 2),
    "Independent Backend Validation Findings:\n" +
      JSON.stringify(validationResult, null, 2),
  ].join("\n\n");

  return geminiClient.generateStructuredJson({
    agentName: "Devil's Advocate",
    systemInstruction: DEVILS_ADVOCATE_SYSTEM_INSTRUCTION,
    prompt,
    jsonSchema: DEVILS_ADVOCATE_SCHEMA,
    temperature: 0.25,
  });
}
