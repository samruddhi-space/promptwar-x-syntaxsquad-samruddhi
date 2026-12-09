const ALLOWED_FORMATS = new Set(["in-person", "virtual", "hybrid"]);

export function parseTimeToMinutes(timeStr) {
  if (typeof timeStr !== "string") {
    return null;
  }
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    minutes < 0 ||
    minutes > 59 ||
    hours < 0 ||
    hours > 24 ||
    (hours === 24 && minutes !== 0)
  ) {
    return null;
  }
  return hours * 60 + minutes;
}

export function validateEventInput(rawBody) {
  const errors = [];

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return {
      isValid: false,
      errors: ["Request body must be a JSON object containing event details."],
      normalizedInput: null,
    };
  }

  const title = String(
    rawBody.title ?? rawBody.eventName ?? rawBody.name ?? ""
  ).trim();
  const eventType = String(rawBody.eventType ?? rawBody.type ?? "").trim();
  const date = String(rawBody.date ?? rawBody.eventDate ?? "").trim();
  const formatRaw = String(rawBody.format ?? "in-person").trim().toLowerCase();
  const locationRaw = String(rawBody.location ?? rawBody.venue ?? "").trim();
  const description = String(
    rawBody.description ?? rawBody.goals ?? ""
  ).trim();
  const constraints = String(rawBody.constraints ?? "").trim();
  const currency = String(rawBody.currency ?? "USD").trim() || "USD";

  const headcountRaw = rawBody.headcount ?? rawBody.attendees;
  const headcount = Number(headcountRaw);

  const budget = Number(rawBody.budget);

  const durationRaw = rawBody.durationHours;
  const durationHours =
    durationRaw === undefined || durationRaw === null || durationRaw === ""
      ? null
      : Number(durationRaw);

  if (!title) {
    errors.push("Event title is required (title).");
  }
  if (!eventType) {
    errors.push("Event type is required (eventType).");
  }
  if (!date) {
    errors.push("Event date or timeframe is required (date).");
  }
  if (!Number.isInteger(headcount) || headcount < 1) {
    errors.push("Headcount must be a positive integer (headcount).");
  }
  if (!Number.isFinite(budget) || budget <= 0) {
    errors.push("Budget must be a positive number (budget).");
  }
  if (!ALLOWED_FORMATS.has(formatRaw)) {
    errors.push('Format must be one of: "in-person", "virtual", or "hybrid".');
  }
  if ((formatRaw === "in-person" || formatRaw === "hybrid") && !locationRaw) {
    errors.push("Location is required for in-person or hybrid events (location).");
  }
  if (durationHours !== null && (!Number.isFinite(durationHours) || durationHours <= 0)) {
    errors.push("durationHours must be a positive number when provided.");
  }

  const normalizedInput = {
    title,
    eventType,
    date,
    format: formatRaw,
    location: locationRaw || (formatRaw === "virtual" ? "Online" : ""),
    headcount,
    budget,
    currency,
    durationHours,
    description,
    constraints,
  };

  return {
    isValid: errors.length === 0,
    errors,
    normalizedInput,
  };
}

function roundCurrency(value) {
  return Math.round(value * 100) / 100;
}

export function validateGeneratedPlan(eventInput, mastermindPlan, workhorsePlan) {
  const errors = [];
  const warnings = [];

  // 1. Verify Mastermind required sections
  if (!mastermindPlan || typeof mastermindPlan !== "object") {
    errors.push("Mastermind plan output is missing.");
  } else {
    if (!String(mastermindPlan.eventTitle || "").trim()) {
      errors.push("Mastermind plan is missing eventTitle.");
    }
    if (!Array.isArray(mastermindPlan.objectives) || mastermindPlan.objectives.length === 0) {
      errors.push("Mastermind plan must include at least one objective.");
    }
    if (!Array.isArray(mastermindPlan.phases) || mastermindPlan.phases.length === 0) {
      errors.push("Mastermind plan must include at least one event phase.");
    }
    if (
      !Array.isArray(mastermindPlan.budgetPriorities) ||
      mastermindPlan.budgetPriorities.length === 0
    ) {
      warnings.push("Mastermind plan did not specify budget priorities.");
    }
  }

  // 2. Verify Workhorse required sections
  if (!workhorsePlan || typeof workhorsePlan !== "object") {
    errors.push("Workhorse plan output is missing.");
    return {
      isValid: false,
      errors,
      warnings,
      computedTotals: {
        categorySum: 0,
        declaredTotal: 0,
        userBudget: eventInput?.budget ?? 0,
        remainingBudget: eventInput?.budget ?? 0,
      },
    };
  }

  const schedule = Array.isArray(workhorsePlan.schedule) ? workhorsePlan.schedule : [];
  const checklist = Array.isArray(workhorsePlan.checklist) ? workhorsePlan.checklist : [];
  const budgetBreakdown = Array.isArray(workhorsePlan.budgetBreakdown)
    ? workhorsePlan.budgetBreakdown
    : [];

  if (schedule.length === 0) {
    errors.push("Workhorse plan must include at least one scheduled activity.");
  }
  if (checklist.length === 0) {
    errors.push("Workhorse plan must include at least one checklist task.");
  }
  if (budgetBreakdown.length === 0) {
    errors.push("Workhorse plan must include a budget breakdown.");
  }

  if (!workhorsePlan.logistics || typeof workhorsePlan.logistics !== "object") {
    errors.push("Workhorse plan is missing logistics details.");
  }

  // 3. Validate checklist tasks have required fields
  checklist.forEach((item, index) => {
    const label = item?.id || `#${index + 1}`;
    if (!String(item?.task || "").trim()) {
      errors.push(`Checklist task ${label} is missing a task description.`);
    }
    if (!String(item?.owner || "").trim()) {
      errors.push(`Checklist task ${label} is missing an owner.`);
    }
    if (!String(item?.deadline || "").trim()) {
      errors.push(`Checklist task ${label} is missing a deadline.`);
    }
  });

  // Check basic operational coverage as warnings
  const checklistText = checklist
    .map((t) => `${t?.category || ""} ${t?.task || ""}`.toLowerCase())
    .join(" ");
  if (checklist.length > 0 && !/(registr|check-in|rsvp|ticketing)/.test(checklistText)) {
    warnings.push("Checklist does not explicitly mention attendee registration or check-in.");
  }
  if (
    checklist.length > 0 &&
    !/(tech|av|audio|visual|wifi|wi-fi|stream|platform|mic|projector)/.test(checklistText)
  ) {
    warnings.push("Checklist does not explicitly mention technical/AV or platform readiness.");
  }

  // 4. Budget calculations & constraints
  let categorySum = 0;
  budgetBreakdown.forEach((entry, index) => {
    const catName = String(entry?.category || "").trim() || `#${index + 1}`;
    const amount = Number(entry?.estimatedAmount);
    if (!Number.isFinite(amount) || amount < 0) {
      errors.push(
        `Budget category "${catName}" has an invalid estimatedAmount (${entry?.estimatedAmount}).`
      );
    } else {
      categorySum += amount;
    }
    if (entry?.isEstimate !== true) {
      warnings.push(`Budget category "${catName}" should be explicitly marked as isEstimate: true.`);
    }
  });

  categorySum = roundCurrency(categorySum);
  const declaredTotal = Number(workhorsePlan.totalEstimatedBudget);

  if (!Number.isFinite(declaredTotal)) {
    errors.push("Workhorse totalEstimatedBudget is missing or not a valid number.");
  } else if (Math.abs(declaredTotal - categorySum) > 0.01) {
    errors.push(
      `Total estimated budget (${declaredTotal}) does not equal the sum of budget categories (${categorySum}).`
    );
  }

  const userBudget = Number(eventInput?.budget ?? 0);
  if (categorySum > userBudget + 0.01) {
    errors.push(
      `Budget category sum (${categorySum}) exceeds the user's budget (${userBudget}).`
    );
  } else if (Number.isFinite(declaredTotal) && declaredTotal > userBudget + 0.01) {
    errors.push(
      `Total estimated budget (${declaredTotal}) exceeds the user's budget (${userBudget}).`
    );
  }

  const hasContingency = budgetBreakdown.some((entry) =>
    /(contingenc|buffer|reserve|emergency)/i.test(String(entry?.category || ""))
  );
  if (budgetBreakdown.length > 0 && !hasContingency) {
    warnings.push("Budget breakdown does not include a contingency or reserve category.");
  }

  // 5. Schedule time & overlap validation
  const byDay = new Map();
  schedule.forEach((item, index) => {
    const label = String(item?.title || item?.id || `#${index + 1}`).trim();
    const dayKey = String(item?.dayOrDate || "").trim();
    if (!dayKey) {
      errors.push(`Schedule item "${label}" is missing dayOrDate.`);
      return;
    }

    const startMin = parseTimeToMinutes(item?.startTime);
    const endMin = parseTimeToMinutes(item?.endTime);

    if (startMin === null) {
      errors.push(
        `Schedule item "${label}" has an invalid startTime ("${item?.startTime}"). Expected 24-hour HH:MM.`
      );
      return;
    }
    if (endMin === null) {
      errors.push(
        `Schedule item "${label}" has an invalid endTime ("${item?.endTime}"). Expected 24-hour HH:MM.`
      );
      return;
    }
    if (endMin <= startMin) {
      errors.push(
        `Schedule item "${label}" on ${dayKey} has endTime (${item.endTime}) not after startTime (${item.startTime}).`
      );
      return;
    }

    const normalizedDay = dayKey.toLowerCase();
    if (!byDay.has(normalizedDay)) {
      byDay.set(normalizedDay, []);
    }
    byDay.get(normalizedDay).push({
      dayKey,
      label,
      startTime: item.startTime,
      endTime: item.endTime,
      startMin,
      endMin,
    });
  });

  for (const entries of byDay.values()) {
    entries.sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);
    for (let i = 1; i < entries.length; i++) {
      const prev = entries[i - 1];
      const curr = entries[i];
      if (curr.startMin < prev.endMin) {
        errors.push(
          `Schedule overlap on ${curr.dayKey}: "${prev.label}" (${prev.startTime}-${prev.endTime}) overlaps with "${curr.label}" (${curr.startTime}-${curr.endTime}).`
        );
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    computedTotals: {
      categorySum,
      declaredTotal: Number.isFinite(declaredTotal) ? roundCurrency(declaredTotal) : null,
      userBudget,
      remainingBudget: roundCurrency(userBudget - categorySum),
    },
  };
}
