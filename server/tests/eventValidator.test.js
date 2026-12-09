import assert from "node:assert/strict";
import test from "node:test";
import {
  validateEventInput,
  validateGeneratedPlan,
} from "../src/validation/eventValidator.js";

function buildValidInput() {
  return {
    title: "PromptWars Hackathon",
    eventType: "Hackathon",
    date: "2026-12-20",
    format: "in-person",
    location: "Main Auditorium",
    headcount: 100,
    budget: 5000,
  };
}

function buildValidMastermind() {
  return {
    eventTitle: "PromptWars Hackathon",
    objectives: ["Build AI apps"],
    phases: [{ name: "Prep", timeframe: "2 weeks", goals: ["Setup"], milestones: ["Venue ready"] }],
    budgetPriorities: [
      {
        category: "Catering",
        priority: "High",
        estimatedAllocationPercent: 50,
        estimatedAmount: 2500,
        rationale: "Feed attendees",
        isEstimate: true,
      },
    ],
  };
}

function buildValidWorkhorse() {
  return {
    schedule: [
      {
        id: "S1",
        dayOrDate: "2026-12-20",
        startTime: "09:00",
        endTime: "10:00",
        title: "Registration & Check-in",
        owner: "Ops Lead",
        locationOrTrack: "Lobby",
        description: "Check in attendees",
        dependencies: [],
      },
      {
        id: "S2",
        dayOrDate: "2026-12-20",
        startTime: "10:00",
        endTime: "12:00",
        title: "Opening Keynote",
        owner: "MC",
        locationOrTrack: "Main Stage",
        description: "Kickoff",
        dependencies: ["S1"],
      },
    ],
    checklist: [
      {
        id: "T1",
        task: "Prepare check-in desk and badges",
        category: "Registration",
        owner: "Ops Lead",
        deadline: "2026-12-19",
        priority: "High",
        status: "Pending",
        dependencies: [],
      },
      {
        id: "T2",
        task: "Test AV microphones and Wi-Fi",
        category: "Technical",
        owner: "AV Lead",
        deadline: "2026-12-19",
        priority: "High",
        status: "Pending",
        dependencies: [],
      },
    ],
    budgetBreakdown: [
      { category: "Catering", estimatedAmount: 3000, notes: "Estimate", isEstimate: true },
      { category: "AV & Tech", estimatedAmount: 1500, notes: "Estimate", isEstimate: true },
      { category: "Contingency Reserve", estimatedAmount: 500, notes: "Buffer", isEstimate: true },
    ],
    totalEstimatedBudget: 5000,
    logistics: {
      venueNeeds: ["Main hall"],
      technicalNeeds: ["Wi-Fi"],
      cateringAndSupplies: ["Lunch"],
      staffingAndRoles: ["Volunteers"],
      accessibilityAndSafety: ["Wheelchair access"],
    },
  };
}

test("validateEventInput accepts valid event details and rejects missing fields", () => {
  const valid = validateEventInput(buildValidInput());
  assert.equal(valid.isValid, true);
  assert.equal(valid.errors.length, 0);

  const invalid = validateEventInput({ title: "", headcount: 0, budget: -10 });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.length >= 4);
});

test("validateGeneratedPlan passes for valid non-overlapping budget-aligned plan", () => {
  const input = validateEventInput(buildValidInput()).normalizedInput;
  const result = validateGeneratedPlan(
    input,
    buildValidMastermind(),
    buildValidWorkhorse()
  );

  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, []);
  assert.equal(result.computedTotals.categorySum, 5000);
  assert.equal(result.computedTotals.remainingBudget, 0);
});

test("validateGeneratedPlan detects budget mismatch, overspending, and schedule overlap", () => {
  const input = validateEventInput(buildValidInput()).normalizedInput;
  const workhorse = buildValidWorkhorse();
  workhorse.totalEstimatedBudget = 4500; // mismatch with 3000+1500+500 = 5000
  workhorse.budgetBreakdown[0].estimatedAmount = 4000; // sum becomes 6000 > 5000 user budget
  workhorse.schedule[1].startTime = "09:30"; // overlaps 09:00-10:00

  const result = validateGeneratedPlan(input, buildValidMastermind(), workhorse);
  assert.equal(result.isValid, false);
  assert.ok(result.errors.some((e) => e.includes("does not equal the sum")));
  assert.ok(result.errors.some((e) => e.includes("exceeds the user's budget")));
  assert.ok(result.errors.some((e) => e.includes("Schedule overlap")));
});

test("validateGeneratedPlan separates warnings from errors", () => {
  const input = validateEventInput(buildValidInput()).normalizedInput;
  const workhorse = buildValidWorkhorse();
  // Remove contingency category and registration/AV keywords to trigger warnings while keeping plan valid
  workhorse.budgetBreakdown = [
    { category: "Venue", estimatedAmount: 5000, notes: "Estimate", isEstimate: false },
  ];
  workhorse.checklist = [
    {
      id: "T1",
      task: "Print banners",
      category: "Signage",
      owner: "Design Lead",
      deadline: "2026-12-18",
      priority: "Medium",
      status: "Pending",
      dependencies: [],
    },
  ];

  const result = validateGeneratedPlan(input, buildValidMastermind(), workhorse);
  assert.equal(result.isValid, true);
  assert.equal(result.errors.length, 0);
  assert.ok(result.warnings.length >= 3);
});
