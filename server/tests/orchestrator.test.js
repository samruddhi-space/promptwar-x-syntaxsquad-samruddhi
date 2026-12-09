import assert from "node:assert/strict";
import test from "node:test";
import { planEventWithTrio } from "../src/orchestrator/planEventOrchestrator.js";

const SAMPLE_INPUT = {
  title: "Syntax Squad Tech Meetup",
  eventType: "Meetup",
  date: "2026-12-22",
  format: "in-person",
  location: "Innovation Hub",
  headcount: 60,
  budget: 2000,
};

const MASTERMIND_MOCK = {
  eventTitle: "Syntax Squad Tech Meetup",
  summary: "Evening tech meetup",
  theme: "Practical AI",
  targetAudience: "Developers",
  objectives: ["Knowledge sharing"],
  strategy: ["Two lightning talks and networking"],
  phases: [
    {
      name: "Prep",
      timeframe: "2 weeks prior",
      goals: ["Confirm space"],
      milestones: ["Agenda published"],
    },
  ],
  budgetPriorities: [
    {
      category: "Food & Drinks",
      priority: "High",
      estimatedAllocationPercent: 60,
      estimatedAmount: 1200,
      rationale: "Hospitality",
      isEstimate: true,
    },
  ],
  assumptions: ["Venue has projector"],
  missingInformation: ["Dietary restrictions"],
};

function makeWorkhorsePlan({ overlap = false, notes = "Initial plan" } = {}) {
  return {
    schedule: [
      {
        id: "S1",
        dayOrDate: "2026-12-22",
        startTime: "18:00",
        endTime: "18:30",
        title: "Check-in",
        owner: "Host",
        locationOrTrack: "Entrance",
        description: "Attendee check-in",
        dependencies: [],
      },
      {
        id: "S2",
        dayOrDate: "2026-12-22",
        startTime: overlap ? "18:15" : "18:30",
        endTime: "19:30",
        title: "Tech Talks & AV Session",
        owner: "Speakers",
        locationOrTrack: "Main Room",
        description: "Talks",
        dependencies: ["S1"],
      },
    ],
    checklist: [
      {
        id: "T1",
        task: "Set up registration table and AV check",
        category: "Operations",
        owner: "Host",
        deadline: "2026-12-22",
        priority: "High",
        status: "Pending",
        dependencies: [],
      },
    ],
    budgetBreakdown: [
      { category: "Food & Drinks", estimatedAmount: 1500, notes: "Estimate", isEstimate: true },
      { category: "Contingency Reserve", estimatedAmount: 500, notes: "Buffer", isEstimate: true },
    ],
    totalEstimatedBudget: 2000,
    logistics: {
      venueNeeds: ["Chairs"],
      technicalNeeds: ["Projector"],
      cateringAndSupplies: ["Snacks"],
      staffingAndRoles: ["2 volunteers"],
      accessibilityAndSafety: ["Step-free entry"],
    },
    resources: ["2 microphones"],
    assumptions: ["Estimated catering prices"],
    estimationDisclaimer: "All costs are estimates only.",
    revisionNotes: notes,
  };
}

test("orchestrator runs correction loop up to max 2 iterations and approves once resolved", async () => {
  let workhorseCalls = 0;
  let daCalls = 0;

  const result = await planEventWithTrio(SAMPLE_INPUT, {
    createClient: () => ({ model: "mock-model" }),
    mastermindRunner: async () => MASTERMIND_MOCK,
    workhorseRunner: async (_client, { iteration }) => {
      workhorseCalls += 1;
      return makeWorkhorsePlan({
        overlap: iteration === 0,
        notes: iteration === 0 ? "Initial" : `Fixed in iteration ${iteration}`,
      });
    },
    devilsAdvocateRunner: async (_client, { iteration }) => {
      daCalls += 1;
      if (iteration === 0) {
        return {
          approved: false,
          overallAssessment: "Overlap found",
          issues: [
            {
              id: "I1",
              title: "Schedule overlap",
              category: "Schedule",
              severity: "Critical",
              description: "Check-in overlaps talk",
              affectedItems: ["S1", "S2"],
              recommendedCorrection: "Start S2 at 18:30",
            },
          ],
          checkedAreas: {
            weather: "Indoor",
            venue: "Check room capacity",
            technical: "Test mic",
            accessibility: "Confirm elevator",
            backupPlans: "Backup HDMI cable",
          },
          missingTasks: [],
          budgetConcerns: [],
          scheduleConcerns: ["Overlap between S1 and S2"],
          correctionSummary: "Fix schedule overlap",
        };
      }
      return {
        approved: true,
        overallAssessment: "All critical issues resolved",
        issues: [],
        checkedAreas: {
          weather: "Indoor",
          venue: "OK",
          technical: "OK",
          accessibility: "OK",
          backupPlans: "OK",
        },
        missingTasks: [],
        budgetConcerns: [],
        scheduleConcerns: [],
        correctionSummary: "None",
      };
    },
  });

  assert.equal(workhorseCalls, 2);
  assert.equal(daCalls, 2);
  assert.equal(result.approved, true);
  assert.equal(result.meta.correctionIterationsUsed, 1);
  assert.equal(result.corrections.length, 1);
  assert.equal(result.unresolvedIssues.length, 0);
  assert.equal(result.agentActivity.length, 5);
});

test("orchestrator stops after 2 revisions and refuses approval if critical issue remains", async () => {
  let workhorseCalls = 0;

  const result = await planEventWithTrio(SAMPLE_INPUT, {
    createClient: () => ({ model: "mock-model" }),
    mastermindRunner: async () => MASTERMIND_MOCK,
    workhorseRunner: async () => {
      workhorseCalls += 1;
      return makeWorkhorsePlan({ overlap: false });
    },
    devilsAdvocateRunner: async () => ({
      // Even if model mistakenly says approved: true, Critical issue must force approved: false
      approved: true,
      overallAssessment: "Unresolved critical venue permit gap",
      issues: [
        {
          id: "CRIT-1",
          title: "Missing fire safety permit",
          category: "Safety",
          severity: "Critical",
          description: "Permit not verified",
          affectedItems: ["Logistics"],
          recommendedCorrection: "Obtain venue fire safety approval",
        },
      ],
      checkedAreas: {
        weather: "Indoor",
        venue: "Needs permit",
        technical: "OK",
        accessibility: "OK",
        backupPlans: "Backup venue needed",
      },
      missingTasks: ["Obtain permit"],
      budgetConcerns: [],
      scheduleConcerns: [],
      correctionSummary: "Add fire permit step",
    }),
  });

  assert.equal(workhorseCalls, 3); // 1 initial + 2 revisions
  assert.equal(result.meta.correctionIterationsUsed, 2);
  assert.equal(result.approved, false);
  assert.equal(result.unresolvedIssues.length, 1);
  assert.equal(result.unresolvedIssues[0].severity, "Critical");
});
