import { formatCurrency } from '../utils/planValidation'
import { AgentPipeline } from './AgentPipeline'

export function PlanOverview({
  planResult,
  editedPlan,
  liveValidation,
  hasLocalEdits,
  onNavigateTab,
}) {
  const {
    eventInput,
    mastermind,
    validation,
    unresolvedIssues = [],
    agentActivity = [],
    meta,
  } = planResult

  const currency = eventInput?.currency || 'INR'
  const activeValidation = hasLocalEdits ? liveValidation : validation
  const isBackendApproved = Boolean(planResult.approved) && !hasLocalEdits

  const totalBudgetCap = Number(eventInput?.budget || 0)
  const totalAllocated =
    activeValidation?.computedTotals?.categorySum ??
    editedPlan?.totalEstimatedBudget ??
    0
  const remaining = activeValidation?.computedTotals?.remainingBudget ?? 0
  const budgetPct =
    totalBudgetCap > 0
      ? Math.min(Math.round((totalAllocated / totalBudgetCap) * 100), 100)
      : 0

  const checklist = editedPlan?.checklist || []
  const doneCount = checklist.filter((item) => item.status === 'Done').length
  const checklistPct =
    checklist.length > 0 ? Math.round((doneCount / checklist.length) * 100) : 0

  const criticalCount = unresolvedIssues.filter(
    (issue) => issue.severity === 'Critical'
  ).length

  let approvalLabel = 'Not Approved'
  let approvalTone = 'pill-danger'
  if (hasLocalEdits) {
    approvalLabel = 'Edited Locally (Re-review Pending)'
    approvalTone = 'pill-brand'
  } else if (isBackendApproved) {
    approvalLabel = 'Approved'
    approvalTone = 'pill-ok'
  } else if (criticalCount === 0 && validation?.isValid) {
    approvalLabel = 'Needs Attention'
    approvalTone = 'pill-warn'
  }

  return (
    <div className="tab-panel-stack">
      {/* Compact Event Snapshot Strip */}
      <section className="card event-snapshot-card" aria-label="Event Snapshot">
        <div className="snapshot-grid">
          <div className="snapshot-item">
            <span className="mini-label">Event Title</span>
            <strong>{eventInput?.title}</strong>
          </div>
          <div className="snapshot-item">
            <span className="mini-label">Type &amp; Format</span>
            <strong>
              {eventInput?.eventType} ({eventInput?.format})
            </strong>
          </div>
          <div className="snapshot-item">
            <span className="mini-label">Date</span>
            <strong className="mono">{eventInput?.date}</strong>
          </div>
          <div className="snapshot-item">
            <span className="mini-label">Location</span>
            <strong>{eventInput?.location || 'Online'}</strong>
          </div>
          <div className="snapshot-item">
            <span className="mini-label">Guest Count</span>
            <strong>{eventInput?.headcount} guests</strong>
          </div>
        </div>
      </section>

      {/* 4 Core KPI Cards */}
      <div className="kpi-grid">
        <button
          type="button"
          className="kpi-card kpi-interactive"
          onClick={() => onNavigateTab('budget')}
        >
          <div className="kpi-top">
            <span className="kpi-label">Budget Allocated</span>
            <span className="kpi-link">Open Budget →</span>
          </div>
          <strong className="kpi-value">
            {formatCurrency(totalAllocated, currency)}
          </strong>
          <div className="mini-progress" aria-hidden="true">
            <div
              className={`mini-progress-fill ${remaining < 0 ? 'danger' : ''}`}
              style={{ width: `${budgetPct}%` }}
            />
          </div>
          <span className={`kpi-sub ${remaining < 0 ? 'text-danger' : ''}`}>
            Remaining: {formatCurrency(remaining, currency)} (Cap:{' '}
            {formatCurrency(totalBudgetCap, currency)})
          </span>
        </button>

        <button
          type="button"
          className="kpi-card kpi-interactive"
          onClick={() => onNavigateTab('checklist')}
        >
          <div className="kpi-top">
            <span className="kpi-label">Checklist Progress</span>
            <span className="kpi-link">Open Tasks →</span>
          </div>
          <strong className="kpi-value">
            {doneCount} / {checklist.length} Done
          </strong>
          <div className="mini-progress" aria-hidden="true">
            <div
              className="mini-progress-fill ok"
              style={{ width: `${checklistPct}%` }}
            />
          </div>
          <span className="kpi-sub">
            {editedPlan?.schedule?.length || 0} scheduled activities
          </span>
        </button>

        <button
          type="button"
          className="kpi-card kpi-interactive"
          onClick={() => onNavigateTab('audit')}
        >
          <div className="kpi-top">
            <span className="kpi-label">Devil&apos;s Advocate</span>
            <span className="kpi-link">View Audit →</span>
          </div>
          <div className="kpi-pill-wrap">
            <span className={`pill ${approvalTone}`}>{approvalLabel}</span>
          </div>
          <span className="kpi-sub">
            {unresolvedIssues.length} unresolved finding
            {unresolvedIssues.length === 1 ? '' : 's'}
            {criticalCount > 0 ? ` (${criticalCount} Critical)` : ''}
          </span>
        </button>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Validation Status</span>
            <span
              className={`pill ${activeValidation?.isValid ? 'pill-ok' : 'pill-danger'}`}
            >
              {activeValidation?.isValid ? 'Valid' : 'Errors'}
            </span>
          </div>
          <strong className="kpi-value">
            {activeValidation?.errors?.length || 0} Errors
          </strong>
          <span className="kpi-sub">
            {activeValidation?.warnings?.length || 0} warning
            {activeValidation?.warnings?.length === 1 ? '' : 's'} •{' '}
            {meta?.correctionIterationsUsed ?? 0}/{meta?.maxCorrectionIterations ?? 2}{' '}
            revision passes
          </span>
        </div>
      </div>

      {/* Overview 2-Column Summary: Strategy + Agent Status */}
      <div className="overview-two-col">
        <section className="card">
          <div className="card-header-row">
            <div>
              <span className="eyebrow eyebrow-mastermind">
                Mastermind Summary
              </span>
              <h3>Event Strategy Highlights</h3>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigateTab('strategy')}
            >
              Full Strategy →
            </button>
          </div>

          {mastermind?.theme && (
            <div className="strategy-theme-row">
              <span className="mini-label">Theme</span>
              <span className="pill pill-brand">{mastermind.theme}</span>
            </div>
          )}

          <p className="overview-prose">{mastermind?.summary}</p>

          {mastermind?.objectives?.length > 0 && (
            <div className="overview-objectives">
              <span className="mini-label">Key Objectives</span>
              <ul className="bullet-list">
                {mastermind.objectives.slice(0, 3).map((obj, idx) => (
                  <li key={idx}>{obj}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <AgentPipeline
          agentActivity={agentActivity}
          meta={meta}
          compact
        />
      </div>

      {/* Validation Errors & Warnings (when present) */}
      {(activeValidation?.errors?.length > 0 ||
        activeValidation?.warnings?.length > 0) && (
        <section className="card validation-card">
          <div className="card-header-row">
            <div>
              <span className="eyebrow">
                {hasLocalEdits
                  ? 'Live Local Validation'
                  : 'Independent Backend Validation'}
              </span>
              <h3>Validation Findings</h3>
            </div>
            <span
              className={`pill ${activeValidation.isValid ? 'pill-ok' : 'pill-danger'}`}
            >
              {activeValidation.isValid ? 'Passed' : 'Action Required'}
            </span>
          </div>

          <div className="two-col-lists">
            {activeValidation.errors.length > 0 && (
              <div>
                <h4 className="validation-heading text-danger">
                  Errors ({activeValidation.errors.length})
                </h4>
                <ul className="plain-list error-list">
                  {activeValidation.errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}
            {activeValidation.warnings.length > 0 && (
              <div>
                <h4 className="validation-heading text-warn">
                  Warnings ({activeValidation.warnings.length})
                </h4>
                <ul className="plain-list warn-list">
                  {activeValidation.warnings.map((warn, i) => (
                    <li key={i}>{warn}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
