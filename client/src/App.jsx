import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { AgentPipeline } from './components/AgentPipeline'
import { BudgetSection } from './components/BudgetSection'
import { ChecklistAndLogistics } from './components/ChecklistAndLogistics'
import { DevilsAdvocateSection } from './components/DevilsAdvocateSection'
import { EventForm } from './components/EventForm'
import { PlanOverview } from './components/PlanOverview'
import { ScheduleSection } from './components/ScheduleSection'
import { StrategySection } from './components/StrategySection'
import { fetchHealthStatus, generateEventPlan } from './services/api'
import {
  buildRevisionPayload,
  validateEditablePlan,
} from './utils/planValidation'
import { SAMPLE_EVENT_BRIEF } from './utils/sampleBrief'

const INITIAL_FORM_VALUES = {
  title: '',
  eventType: 'Hackathon',
  customEventType: '',
  date: '',
  budget: '',
  headcount: '',
  format: 'in-person',
  location: '',
  description: '',
  constraints: '',
}

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'strategy', label: 'Strategy & Overview' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'budget', label: 'Budget' },
  { id: 'checklist', label: 'Checklist & Logistics' },
  { id: 'audit', label: "Devil's Advocate" },
]

function clonePlan(plan) {
  if (!plan) return null
  return JSON.parse(JSON.stringify(plan))
}

function App() {
  const [health, setHealth] = useState({
    loading: true,
    ok: false,
    geminiConfigured: false,
    model: '',
    error: '',
  })
  const [formValues, setFormValues] = useState(INITIAL_FORM_VALUES)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [apiError, setApiError] = useState(null)
  const [planResult, setPlanResult] = useState(null)
  const [editedPlan, setEditedPlan] = useState(null)
  const [hasLocalEdits, setHasLocalEdits] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')

  const loadHealth = async () => {
    setHealth((prev) => ({ ...prev, loading: true, error: '' }))
    try {
      const data = await fetchHealthStatus()
      setHealth({
        loading: false,
        ok: data?.status === 'ok',
        geminiConfigured: Boolean(data?.geminiConfigured),
        model: data?.model || '',
        error: '',
      })
    } catch (err) {
      setHealth({
        loading: false,
        ok: false,
        geminiConfigured: false,
        model: '',
        error: err.message || 'Backend unreachable',
      })
    }
  }

  useEffect(() => {
    loadHealth()
  }, [])

  const submitPlanRequest = async (payload) => {
    setIsSubmitting(true)
    setApiError(null)
    try {
      const result = await generateEventPlan(payload)
      setPlanResult(result)
      setEditedPlan(clonePlan(result.finalPlan))
      setHasLocalEdits(false)
      setActiveTab('overview')
    } catch (err) {
      setApiError({
        message: err.message || 'Failed to generate event plan.',
        code: err.code || 'API_ERROR',
        details: err.details || null,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRerunReview = () => {
    if (!planResult) return
    const effectiveType =
      formValues.eventType === 'Other'
        ? formValues.customEventType.trim()
        : formValues.eventType.trim()

    const baseValues = {
      ...formValues,
      title: formValues.title.trim() || planResult.eventInput?.title || '',
      eventType: effectiveType || planResult.eventInput?.eventType || 'Event',
      date: formValues.date.trim() || planResult.eventInput?.date || '',
      budget: formValues.budget || planResult.eventInput?.budget || 0,
      headcount: formValues.headcount || planResult.eventInput?.headcount || 1,
      format: formValues.format || planResult.eventInput?.format || 'in-person',
      location: formValues.location || planResult.eventInput?.location || '',
    }

    const payload = hasLocalEdits
      ? buildRevisionPayload(baseValues, editedPlan)
      : {
          title: baseValues.title,
          eventType: baseValues.eventType,
          date: baseValues.date,
          format: baseValues.format,
          location:
            baseValues.format === 'virtual'
              ? baseValues.location.trim() || 'Online'
              : baseValues.location.trim(),
          headcount: Number(baseValues.headcount),
          budget: Number(baseValues.budget),
          currency: 'INR',
          description: baseValues.description.trim(),
          constraints: baseValues.constraints.trim(),
        }

    submitPlanRequest(payload)
  }

  const handleResetEdits = () => {
    if (!planResult?.finalPlan) return
    setEditedPlan(clonePlan(planResult.finalPlan))
    setHasLocalEdits(false)
  }

  const updateSchedule = (nextSchedule) => {
    setEditedPlan((prev) => ({ ...prev, schedule: nextSchedule }))
    setHasLocalEdits(true)
  }

  const updateBudget = (nextBudget) => {
    const newTotal = nextBudget.reduce((sum, item) => {
      const v = Number(item?.estimatedAmount)
      return Number.isFinite(v) && v > 0 ? sum + v : sum
    }, 0)
    setEditedPlan((prev) => ({
      ...prev,
      budgetBreakdown: nextBudget,
      totalEstimatedBudget: Math.round(newTotal * 100) / 100,
    }))
    setHasLocalEdits(true)
  }

  const updateChecklist = (nextChecklist) => {
    setEditedPlan((prev) => ({ ...prev, checklist: nextChecklist }))
    setHasLocalEdits(true)
  }

  const liveValidation = useMemo(() => {
    if (!planResult || !editedPlan) return null
    return validateEditablePlan(planResult.eventInput, editedPlan)
  }, [planResult, editedPlan])

  const getTabBadge = (tabId) => {
    if (!planResult || !editedPlan) return null
    if (tabId === 'schedule') return editedPlan.schedule?.length || 0
    if (tabId === 'budget') return editedPlan.budgetBreakdown?.length || 0
    if (tabId === 'checklist') return editedPlan.checklist?.length || 0
    if (tabId === 'audit') return planResult.unresolvedIssues?.length || 0
    return null
  }

  const isBackendApproved = Boolean(planResult?.approved) && !hasLocalEdits
  const criticalCount = (planResult?.unresolvedIssues || []).filter(
    (issue) => issue.severity === 'Critical'
  ).length

  let bannerClass = 'status-warning'
  let bannerTitle = 'Plan Not Approved — Review Issues Remain'
  if (hasLocalEdits) {
    bannerClass = 'status-edited'
    bannerTitle = 'Edited Locally — Re-run Review Pending'
  } else if (isBackendApproved) {
    bannerClass = 'status-approved'
    bannerTitle = "Backend & Devil's Advocate Approved"
  } else if (criticalCount > 0 || (planResult && !planResult.validation?.isValid)) {
    bannerClass = 'status-critical'
    bannerTitle = 'Not Approved — Critical or Validation Errors'
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-block">
            <span className="brand-mark" aria-hidden="true">
              EM
            </span>
            <div>
              <h1>Event Manager AI</h1>
              <p className="brand-sub">
                PromptWars × Syntax Squad • Mastermind, Workhorse &amp;
                Devil&apos;s Advocate
              </p>
            </div>
          </div>

          <div className="health-status-bar">
            {health.loading ? (
              <span className="pill">Checking backend…</span>
            ) : health.ok ? (
              <>
                <span className="pill pill-ok">API Connected</span>
                <span
                  className={`pill ${health.geminiConfigured ? 'pill-brand' : 'pill-danger'}`}
                >
                  {health.geminiConfigured
                    ? `Gemini: ${health.model}`
                    : 'GEMINI_API_KEY Missing'}
                </span>
              </>
            ) : (
              <span className="pill pill-danger" title={health.error}>
                Backend Offline
              </span>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={loadHealth}
              disabled={health.loading}
            >
              Refresh
            </button>
          </div>
        </div>
      </header>

      <div
        className={`workspace-layout ${sidebarCollapsed ? 'sidebar-is-collapsed' : ''}`}
      >
        <EventForm
          values={formValues}
          onChange={setFormValues}
          onSubmit={submitPlanRequest}
          onLoadSample={() => setFormValues({ ...SAMPLE_EVENT_BRIEF })}
          isSubmitting={isSubmitting}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          hasPlan={Boolean(planResult)}
        />

        <main className="workspace-content">
          {apiError && (
            <div className="card error-banner" role="alert">
              <div className="error-banner-header">
                <strong>Request Failed ({apiError.code})</strong>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setApiError(null)}
                >
                  Dismiss
                </button>
              </div>
              <p>{apiError.message}</p>
              {Array.isArray(apiError.details) && apiError.details.length > 0 && (
                <ul className="bullet-list">
                  {apiError.details.map((detail, idx) => (
                    <li key={idx}>{detail}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {isSubmitting && <AgentPipeline isLoading />}

          {!isSubmitting && !planResult && (
            <section className="card onboarding-empty">
              <span className="eyebrow">Three-Agent Planning Studio</span>
              <h2>Plan Your Event with The Agent Trio</h2>
              <p className="card-subtitle">
                Enter your event brief on the left (or click{' '}
                <strong>Fill Sample Brief</strong>) to run Mastermind,
                Workhorse, and Devil&apos;s Advocate through the Express +
                Gemini backend.
              </p>
              <div className="trio-intro-grid">
                <div className="info-box trio-card agent-mastermind">
                  <span className="eyebrow eyebrow-mastermind">01 Strategy</span>
                  <h4>Mastermind</h4>
                  <p>
                    Defines objectives, audience, theme, phases, milestones, and
                    strategic budget priorities.
                  </p>
                </div>
                <div className="info-box trio-card agent-workhorse">
                  <span className="eyebrow eyebrow-workhorse">02 Execution</span>
                  <h4>Workhorse</h4>
                  <p>
                    Generates a non-overlapping schedule, itemized INR budget,
                    task checklist, and logistics.
                  </p>
                </div>
                <div className="info-box trio-card agent-devils-advocate">
                  <span className="eyebrow eyebrow-da">03 Risk Audit</span>
                  <h4>Devil&apos;s Advocate</h4>
                  <p>
                    Audits weather, venue, tech, accessibility, and backup plans
                    across up to 2 revision passes.
                  </p>
                </div>
              </div>
            </section>
          )}

          {!isSubmitting && planResult && editedPlan && (
            <div className="workspace-panel-shell">
              {/* Persistent Command Header */}
              <section className={`command-bar ${bannerClass}`}>
                <div className="command-title-block">
                  <div className="command-status-row">
                    <span className="status-dot" aria-hidden="true" />
                    <span className="command-status-text">{bannerTitle}</span>
                  </div>
                  <h2>{planResult.eventInput?.title}</h2>
                  <p className="command-meta">
                    {planResult.eventInput?.eventType} •{' '}
                    {planResult.eventInput?.date} •{' '}
                    {planResult.eventInput?.location || 'Online'} •{' '}
                    {planResult.eventInput?.headcount} guests
                  </p>
                </div>

                <div className="approval-actions">
                  {hasLocalEdits && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={handleResetEdits}
                      disabled={isSubmitting}
                    >
                      Reset Edits
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={handleRerunReview}
                    disabled={isSubmitting}
                    title="Re-runs POST /api/events/plan with your current brief and edits"
                  >
                    {hasLocalEdits
                      ? 'Re-run AI Review with Edits'
                      : 'Re-run Plan & Review'}
                  </button>
                </div>
              </section>

              {hasLocalEdits && (
                <p className="helper-banner">
                  Local edits are validated client-side immediately. Clicking{' '}
                  <strong>Re-run AI Review with Edits</strong> sends your
                  changes as updated constraints to{' '}
                  <code>POST /api/events/plan</code> for backend re-approval.
                </p>
              )}

              {/* True Single-View Tab Bar */}
              <nav className="tabs-bar" role="tablist" aria-label="Dashboard tabs">
                {TABS.map((tab) => {
                  const count = getTabBadge(tab.id)
                  const isActive = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`tab-btn ${isActive ? 'active' : ''}`}
                      onClick={() => setActiveTab(tab.id)}
                    >
                      <span>{tab.label}</span>
                      {count !== null && (
                        <span
                          className={`tab-count ${
                            tab.id === 'audit' && count > 0 ? 'has-issues' : ''
                          }`}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  )
                })}
              </nav>

              {/* Selected Tab Content Only */}
              <div className="tab-viewport" role="tabpanel">
                {activeTab === 'overview' && (
                  <PlanOverview
                    planResult={planResult}
                    editedPlan={editedPlan}
                    liveValidation={liveValidation}
                    hasLocalEdits={hasLocalEdits}
                    onNavigateTab={setActiveTab}
                  />
                )}

                {activeTab === 'strategy' && (
                  <StrategySection
                    mastermind={planResult.mastermind}
                    eventInput={planResult.eventInput}
                  />
                )}

                {activeTab === 'schedule' && (
                  <ScheduleSection
                    schedule={editedPlan.schedule}
                    overlappingIds={liveValidation?.overlappingIds}
                    defaultDate={planResult.eventInput?.date}
                    onChange={updateSchedule}
                  />
                )}

                {activeTab === 'budget' && (
                  <BudgetSection
                    budgetBreakdown={editedPlan.budgetBreakdown}
                    userBudget={planResult.eventInput?.budget}
                    currency={planResult.eventInput?.currency || 'INR'}
                    disclaimer={editedPlan.estimationDisclaimer}
                    onChange={updateBudget}
                  />
                )}

                {activeTab === 'checklist' && (
                  <ChecklistAndLogistics
                    checklist={editedPlan.checklist}
                    logistics={editedPlan.logistics}
                    resources={editedPlan.resources}
                    assumptions={editedPlan.assumptions}
                    onChangeChecklist={updateChecklist}
                  />
                )}

                {activeTab === 'audit' && (
                  <DevilsAdvocateSection
                    review={planResult.review}
                    unresolvedIssues={planResult.unresolvedIssues}
                    corrections={planResult.corrections}
                  />
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default App
