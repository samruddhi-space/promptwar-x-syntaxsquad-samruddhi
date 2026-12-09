import { WORKHORSE_SCHEMA } from "./schemas.js";

const WORKHORSE_SYSTEM_INSTRUCTION = `You are Workhorse, a detail-oriented event operations coordinator.
Given an event brief and Mastermind's strategic blueprint, turn it into an actionable operational plan:
- A detailed, non-overlapping event schedule using 24-hour "HH:MM" startTime and endTime values (with endTime strictly after startTime on each dayOrDate)
- An actionable checklist with concrete tasks, categories, owners, deadlines, priorities, status ("Pending"), and dependencies
- A detailed budget breakdown where every item has isEstimate: true, totalEstimatedBudget equals the exact sum of budgetBreakdown[].estimatedAmount, and totalEstimatedBudget does not exceed the user's budget
- Logistics (venueNeeds, technicalNeeds, cateringAndSupplies, staffingAndRoles, accessibilityAndSafety) and resources
- Assumptions and a clear estimationDisclaimer

Rules:
- Never invent vendor quotations, venue availability, or confirmed bookings.
- Do not create overlapping activities on the same dayOrDate.
- If revising based on Devil's Advocate feedback or backend validation errors, directly resolve every reported issue and summarize what changed in revisionNotes.
- Return valid JSON matching the requested schema.`;

export async function runWorkhorseAgent(
  geminiClient,
  { eventInput, mastermindPlan, previousPlan = null, feedback = null, iteration = 0 }
) {
  const sections = [
    `Iteration: ${iteration === 0 ? "Initial Execution Plan" : `Revision #${iteration}`}`,
    "User Event Brief:\n" + JSON.stringify(eventInput, null, 2),
    "Mastermind Strategic Plan:\n" + JSON.stringify(mastermindPlan, null, 2),
  ];

  if (previousPlan && feedback) {
    sections.push(
      "Previous Workhorse Plan (to revise):\n" + JSON.stringify(previousPlan, null, 2),
      "Feedback & Validation Issues to Fix:\n" + JSON.stringify(feedback, null, 2)
    );
  }

  return geminiClient.generateStructuredJson({
    agentName: "Workhorse",
    systemInstruction: WORKHORSE_SYSTEM_INSTRUCTION,
    prompt: sections.join("\n\n"),
    jsonSchema: WORKHORSE_SCHEMA,
    temperature: 0.3,
  });
}
