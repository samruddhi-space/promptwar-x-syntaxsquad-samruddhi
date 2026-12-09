const AGENT_META = {
  Mastermind: {
    badge: 'Strategy',
    colorClass: 'agent-mastermind',
    summary: 'Defines objectives, phases, milestones & budget priorities',
  },
  Workhorse: {
    badge: 'Execution',
    colorClass: 'agent-workhorse',
    summary: 'Builds schedule, checklist, budget breakdown & logistics',
  },
  "Devil's Advocate": {
    badge: 'Risk Audit',
    colorClass: 'agent-devils-advocate',
    summary: 'Audits risks, schedule overlaps, budget math & backup plans',
  },
}

function formatDuration(ms) {
  if (!Number.isFinite(ms)) return '—'
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

export function AgentPipeline({
  isLoading = false,
  agentActivity = [],
  meta = null,
  compact = false,
}) {
  if (!isLoading && agentActivity.length === 0) {
    return null
  }

  return (
    <section
      className={`card ${compact ? 'card-compact' : ''}`}
      aria-labelledby="pipeline-heading"
    >
      <div className="card-header-row">
        <div>
          <span className="eyebrow">Orchestration Sequence</span>
          <h3 id="pipeline-heading">Agent Execution Status</h3>
        </div>
        {meta && (
          <div className="meta-pills">
            <span className="pill mono">{meta.model}</span>
            <span className="pill">
              Revisions: {meta.correctionIterationsUsed} /{' '}
              {meta.maxCorrectionIterations}
            </span>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="loading-pipeline" role="status" aria-live="polite">
          <div className="loading-banner">
            <span className="spinner" aria-hidden="true" />
            <div>
              <strong>
                Executing Mastermind → Workhorse → Devil&apos;s Advocate
              </strong>
              <p>
                Running Gemini structured reasoning and independent validation
                (including up to 2 automatic revision passes if issues are
                found).
              </p>
            </div>
          </div>
          <div className="skeleton-steps">
            {['Mastermind', 'Workhorse', "Devil's Advocate"].map((name, idx) => (
              <div
                key={name}
                className={`pipeline-step pending ${AGENT_META[name].colorClass}`}
              >
                <div className="step-index">0{idx + 1}</div>
                <div className="step-body">
                  <div className="step-title-row">
                    <strong>{name}</strong>
                    <span className="agent-tag">{AGENT_META[name].badge}</span>
                  </div>
                  <p>{AGENT_META[name].summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <ol className={`pipeline-timeline ${compact ? 'compact' : ''}`}>
          {agentActivity.map((item) => {
            const info = AGENT_META[item.agent] || {
              badge: 'Agent',
              colorClass: '',
            }
            return (
              <li
                key={`${item.step}-${item.agent}`}
                className={`pipeline-step completed ${info.colorClass}`}
              >
                <div className="step-index">
                  {String(item.step).padStart(2, '0')}
                </div>
                <div className="step-body">
                  <div className="step-title-row">
                    <div className="step-title-group">
                      <strong>{item.agent}</strong>
                      <span className="agent-tag">{info.badge}</span>
                      <span className="iteration-tag">
                        {item.iteration === 0
                          ? 'Initial'
                          : `Revision #${item.iteration}`}
                      </span>
                    </div>
                    <span className="duration-tag mono">
                      {formatDuration(item.durationMs)}
                    </span>
                  </div>
                  {!compact && <p>{item.action}</p>}
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
