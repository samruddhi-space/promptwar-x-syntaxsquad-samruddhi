export function formatCurrency(amount, currency = 'INR') {
  const numeric = Number(amount)
  if (!Number.isFinite(numeric)) return '—'
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency: currency || 'INR',
      maximumFractionDigits: 0,
    }).format(numeric)
  } catch {
    return `${currency} ${numeric.toLocaleString()}`
  }
}

export function parseTimeToMinutes(timeStr) {
  if (typeof timeStr !== 'string') return null
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/)
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    minutes < 0 ||
    minutes > 59 ||
    hours < 0 ||
    hours > 24 ||
    (hours === 24 && minutes !== 0)
  ) {
    return null
  }
  return hours * 60 + minutes
}

export function validateEditablePlan(eventInput, editedPlan) {
  const errors = []
  const warnings = []
  const overlappingIds = new Set()

  const schedule = Array.isArray(editedPlan?.schedule) ? editedPlan.schedule : []
  const checklist = Array.isArray(editedPlan?.checklist) ? editedPlan.checklist : []
  const budgetBreakdown = Array.isArray(editedPlan?.budgetBreakdown)
    ? editedPlan.budgetBreakdown
    : []

  if (schedule.length === 0) {
    errors.push('Schedule must include at least one activity.')
  }
  if (checklist.length === 0) {
    errors.push('Checklist must include at least one task.')
  }
  if (budgetBreakdown.length === 0) {
    errors.push('Budget breakdown must include at least one category.')
  }

  let categorySum = 0
  budgetBreakdown.forEach((item, index) => {
    const label = String(item?.category || '').trim() || `#${index + 1}`
    const amount = Number(item?.estimatedAmount)
    if (!String(item?.category || '').trim()) {
      errors.push(`Budget row #${index + 1} is missing a category name.`)
    }
    if (!Number.isFinite(amount) || amount < 0) {
      errors.push(`Budget category "${label}" must have a non-negative amount.`)
    } else {
      categorySum += amount
    }
  })

  categorySum = Math.round(categorySum * 100) / 100
  const userBudget = Number(eventInput?.budget || 0)

  if (categorySum > userBudget + 0.01) {
    errors.push(
      `Edited budget total (${formatCurrency(categorySum, eventInput?.currency)}) exceeds your budget (${formatCurrency(userBudget, eventInput?.currency)}).`
    )
  }

  const hasContingency = budgetBreakdown.some((item) =>
    /(contingenc|buffer|reserve|emergency)/i.test(String(item?.category || ''))
  )
  if (budgetBreakdown.length > 0 && !hasContingency) {
    warnings.push('No contingency or reserve category is present in the budget.')
  }

  const byDay = new Map()
  schedule.forEach((item, index) => {
    const label = String(item?.title || item?.id || `#${index + 1}`).trim()
    const dayKey = String(item?.dayOrDate || '').trim()
    if (!dayKey) {
      errors.push(`Schedule item "${label}" is missing dayOrDate.`)
      return
    }
    const startMin = parseTimeToMinutes(item?.startTime)
    const endMin = parseTimeToMinutes(item?.endTime)
    if (startMin === null || endMin === null) {
      errors.push(
        `Schedule item "${label}" requires valid 24-hour HH:MM start and end times.`
      )
      return
    }
    if (endMin <= startMin) {
      errors.push(
        `Schedule item "${label}" has endTime (${item.endTime}) not after startTime (${item.startTime}).`
      )
      return
    }
    const key = dayKey.toLowerCase()
    if (!byDay.has(key)) byDay.set(key, [])
    byDay.get(key).push({
      id: item.id || String(index),
      dayKey,
      label,
      startTime: item.startTime,
      endTime: item.endTime,
      startMin,
      endMin,
    })
  })

  for (const entries of byDay.values()) {
    entries.sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin)
    for (let i = 1; i < entries.length; i++) {
      const prev = entries[i - 1]
      const curr = entries[i]
      if (curr.startMin < prev.endMin) {
        overlappingIds.add(prev.id)
        overlappingIds.add(curr.id)
        errors.push(
          `Schedule overlap on ${curr.dayKey}: "${prev.label}" (${prev.startTime}-${prev.endTime}) overlaps with "${curr.label}" (${curr.startTime}-${curr.endTime}).`
        )
      }
    }
  }

  checklist.forEach((item, index) => {
    const label = item?.id || `#${index + 1}`
    if (!String(item?.task || '').trim()) {
      errors.push(`Checklist task ${label} cannot be empty.`)
    }
    if (!String(item?.owner || '').trim()) {
      errors.push(`Checklist task ${label} is missing an owner.`)
    }
    if (!String(item?.deadline || '').trim()) {
      errors.push(`Checklist task ${label} is missing a deadline.`)
    }
  })

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    overlappingIds,
    computedTotals: {
      categorySum,
      declaredTotal: categorySum,
      userBudget,
      remainingBudget: Math.round((userBudget - categorySum) * 100) / 100,
    },
  }
}

export function buildRevisionPayload(formValues, editedPlan) {
  const scheduleSummary = (editedPlan?.schedule || [])
    .map(
      (s) =>
        `${s.dayOrDate} ${s.startTime}-${s.endTime}: ${s.title} (Owner: ${s.owner})`
    )
    .join('; ')

  const budgetSummary = (editedPlan?.budgetBreakdown || [])
    .map((b) => `${b.category}: INR ${b.estimatedAmount}`)
    .join('; ')

  const checklistSummary = (editedPlan?.checklist || [])
    .map((c) => `[${c.status}] ${c.task} (Owner: ${c.owner}, Due: ${c.deadline})`)
    .join('; ')

  const userConstraints = String(formValues.constraints || '').trim()
  const editNotes = [
    'USER-EDITED PLAN REQUIREMENTS (incorporate and review these updates):',
    scheduleSummary ? `- Schedule updates: ${scheduleSummary}` : '',
    budgetSummary ? `- Budget breakdown updates: ${budgetSummary}` : '',
    checklistSummary ? `- Checklist updates: ${checklistSummary}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  return {
    title: formValues.title.trim(),
    eventType: formValues.eventType.trim(),
    date: formValues.date.trim(),
    format: formValues.format,
    location:
      formValues.format === 'virtual'
        ? formValues.location.trim() || 'Online'
        : formValues.location.trim(),
    headcount: Number(formValues.headcount),
    budget: Number(formValues.budget),
    currency: 'INR',
    description: formValues.description.trim(),
    constraints: userConstraints
      ? `${userConstraints}\n\n${editNotes}`
      : editNotes,
  }
}
