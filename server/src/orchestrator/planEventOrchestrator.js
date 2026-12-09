import { runDevilsAdvocateAgent } from "../agents/devilsAdvocateAgent.js";
import { runMastermindAgent } from "../agents/mastermindAgent.js";
import { runWorkhorseAgent } from "../agents/workhorseAgent.js";
import { createGeminiClient } from "../services/geminiClient.js";
import { ValidationError } from "../utils/errors.js";
import {
  validateEventInput,
  validateGeneratedPlan,
} from "../validation/eventValidator.js";

const MAX_CORRECTION_ITERATIONS = 2;

function normalizeReview(review, validationResult) {
  const issues = Array.isArray(review?.issues) ? review.issues : [];
  const hasCritical = issues.some((issue) => issue?.severity === "Critical");
  const approved =
    Boolean(review?.approved) && !hasCritical && validationResult.isValid;

  return {
    ...review,
    issues,
    approved,
  };
}

function shouldRunCorrection(review, validationResult) {
  if (!validationResult.isValid) {
    return true;
  }
  if (!review.approved) {
    return true;
  }
  return review.issues.some((issue) =>
    ["Critical", "High", "Medium"].includes(issue?.severity)
  );
}

export async function planEventWithTrio(
  rawEventInput,
  deps = {}
) {
  const {
    createClient = createGeminiClient,
    mastermindRunner = runMastermindAgent,
    workhorseRunner = runWorkhorseAgent,
    devilsAdvocateRunner = runDevilsAdvocateAgent,
    maxCorrectionIterations = MAX_CORRECTION_ITERATIONS,
  } = deps;

  const inputCheck = validateEventInput(rawEventInput);
  if (!inputCheck.isValid) {
    throw new ValidationError(
      "Invalid event details provided.",
      inputCheck.errors
    );
  }

  const eventInput = inputCheck.normalizedInput;
  const geminiClient = createClient();
  const agentActivity = [];
  const corrections = [];

  const recordActivity = async (agent, action, iteration, fn) => {
    const startedAt = Date.now();
    const result = await fn();
    agentActivity.push({
      step: agentActivity.length + 1,
      agent,
      action,
      iteration,
      status: "completed",
      durationMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    });
    return result;
  };

  // 1. Mastermind: Strategy & architecture
  const mastermindPlan = await recordActivity(
    "Mastermind",
    "Analyze event requirements and create strategic blueprint",
    0,
    () => mastermindRunner(geminiClient, eventInput)
  );

  // 2. Workhorse: Initial operational plan
  let workhorsePlan = await recordActivity(
    "Workhorse",
    "Generate initial schedule, checklist, budget breakdown, and logistics",
    0,
    () =>
      workhorseRunner(geminiClient, {
        eventInput,
        mastermindPlan,
        iteration: 0,
      })
  );

  let validationResult = validateGeneratedPlan(
    eventInput,
    mastermindPlan,
    workhorsePlan
  );

  // 3. Devil's Advocate: Initial critical review
  let review = normalizeReview(
    await recordActivity(
      "Devil's Advocate",
      "Review strategy and execution plan for risks and gaps",
      0,
      () =>
        devilsAdvocateRunner(geminiClient, {
          eventInput,
          mastermindPlan,
          workhorsePlan,
          validationResult,
          iteration: 0,
        })
    ),
    validationResult
  );

  // 4. Correction loop (max 2 iterations)
  let iteration = 0;
  while (
    iteration < maxCorrectionIterations &&
    shouldRunCorrection(review, validationResult)
  ) {
    iteration += 1;
    const issuesBeforeRevision = review.issues;
    const validationErrorsBefore = validationResult.errors;

    const feedbackPayload = {
      devilsAdvocateAssessment: review.overallAssessment,
      issues: issuesBeforeRevision,
      missingTasks: review.missingTasks || [],
      budgetConcerns: review.budgetConcerns || [],
      scheduleConcerns: review.scheduleConcerns || [],
      backendValidationErrors: validationErrorsBefore,
      backendValidationWarnings: validationResult.warnings,
    };

    workhorsePlan = await recordActivity(
      "Workhorse",
      `Revise execution plan to address feedback (iteration ${iteration})`,
      iteration,
      () =>
        workhorseRunner(geminiClient, {
          eventInput,
          mastermindPlan,
          previousPlan: workhorsePlan,
          feedback: feedbackPayload,
          iteration,
        })
    );

    validationResult = validateGeneratedPlan(
      eventInput,
      mastermindPlan,
      workhorsePlan
    );

    review = normalizeReview(
      await recordActivity(
        "Devil's Advocate",
        `Re-review revised plan (iteration ${iteration})`,
        iteration,
        () =>
          devilsAdvocateRunner(geminiClient, {
            eventInput,
            mastermindPlan,
            workhorsePlan,
            validationResult,
            iteration,
          })
      ),
      validationResult
    );

    corrections.push({
      iteration,
      issuesAddressedCount: issuesBeforeRevision.length,
      backendValidationErrorsAddressedCount: validationErrorsBefore.length,
      workhorseRevisionNotes: workhorsePlan.revisionNotes || "",
      approvedAfterRevision: review.approved,
      remainingIssueCount: review.issues.length,
    });
  }

  return {
    status: "completed",
    eventInput,
    approved: review.approved,
    mastermind: mastermindPlan,
    finalPlan: workhorsePlan,
    review,
    unresolvedIssues: review.issues,
    corrections,
    agentActivity,
    validation: validationResult,
    meta: {
      model: geminiClient.model,
      correctionIterationsUsed: iteration,
      maxCorrectionIterations,
    },
  };
}
