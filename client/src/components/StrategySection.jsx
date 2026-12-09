export function StrategySection({ mastermind, eventInput }) {
  if (!mastermind) {
    return (
      <section className="card empty-dashboard">
        <h3>No Strategy Generated</h3>
        <p>Submit an event brief to generate Mastermind&apos;s strategic plan.</p>
      </section>
    )
  }

  return (
    <div className="tab-panel-stack">
      <section className="card" aria-labelledby="strategy-heading">
        <div className="card-header-row">
          <div>
            <span className="eyebrow eyebrow-mastermind">
              Mastermind • Strategic Architect
            </span>
            <h2 id="strategy-heading">
              {eventInput?.title || mastermind.eventTitle}
            </h2>
            {mastermind.eventTitle &&
              eventInput?.title &&
              mastermind.eventTitle !== eventInput.title && (
                <p className="card-subtitle">
                  Working concept: <strong>{mastermind.eventTitle}</strong>
                </p>
              )}
          </div>
          {mastermind.theme && (
            <span className="pill pill-brand">{mastermind.theme}</span>
          )}
        </div>

        <p className="strategy-summary">{mastermind.summary}</p>

        <div className="strategy-meta-grid">
          <div className="info-box">
            <h4>Target Audience</h4>
            <p>{mastermind.targetAudience}</p>
          </div>
          <div className="info-box">
            <h4>Core Objectives</h4>
            <ul className="bullet-list">
              {(mastermind.objectives || []).map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </div>
          <div className="info-box">
            <h4>Strategic Pillars</h4>
            <ul className="bullet-list">
              {(mastermind.strategy || []).map((strat, idx) => (
                <li key={idx}>{strat}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {mastermind.phases?.length > 0 && (
        <section className="card" aria-labelledby="phases-heading">
          <div className="card-header-row">
            <div>
              <span className="eyebrow eyebrow-mastermind">Roadmap</span>
              <h3 id="phases-heading">Event Phases &amp; Milestones</h3>
            </div>
            <span className="pill">{mastermind.phases.length} Phases</span>
          </div>
          <div className="phases-grid">
            {mastermind.phases.map((phase, idx) => (
              <article key={idx} className="phase-card">
                <div className="phase-header">
                  <div className="phase-title-row">
                    <span className="phase-num">0{idx + 1}</span>
                    <strong>{phase.name}</strong>
                  </div>
                  <span className="pill">{phase.timeframe}</span>
                </div>
                {phase.goals?.length > 0 && (
                  <div className="phase-block">
                    <span className="mini-label">Goals</span>
                    <ul className="bullet-list">
                      {phase.goals.map((g, gIdx) => (
                        <li key={gIdx}>{g}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {phase.milestones?.length > 0 && (
                  <div className="phase-block">
                    <span className="mini-label">Milestones</span>
                    <ul className="bullet-list">
                      {phase.milestones.map((m, mIdx) => (
                        <li key={mIdx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {mastermind.budgetPriorities?.length > 0 && (
        <section className="card" aria-labelledby="priorities-heading">
          <div className="card-header-row">
            <div>
              <span className="eyebrow eyebrow-mastermind">
                Strategic Allocation
              </span>
              <h3 id="priorities-heading">High-Level Budget Priorities</h3>
            </div>
          </div>
          <div className="priorities-grid">
            {mastermind.budgetPriorities.map((bp, idx) => (
              <div key={idx} className="info-box">
                <div className="phase-header">
                  <strong>{bp.category}</strong>
                  <span
                    className={`pill ${
                      bp.priority === 'High'
                        ? 'pill-brand'
                        : bp.priority === 'Low'
                          ? ''
                          : 'pill-ok'
                    }`}
                  >
                    {bp.priority} ({bp.estimatedAllocationPercent}%)
                  </span>
                </div>
                <p>{bp.rationale}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {(mastermind.assumptions?.length > 0 ||
        mastermind.missingInformation?.length > 0) && (
        <div className="two-col-lists">
          {mastermind.assumptions?.length > 0 && (
            <section className="card">
              <h3>Mastermind Assumptions</h3>
              <ul className="bullet-list">
                {mastermind.assumptions.map((a, idx) => (
                  <li key={idx}>{a}</li>
                ))}
              </ul>
            </section>
          )}
          {mastermind.missingInformation?.length > 0 && (
            <section className="card card-warn-tint">
              <h3>Missing Information to Confirm</h3>
              <ul className="bullet-list">
                {mastermind.missingInformation.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
