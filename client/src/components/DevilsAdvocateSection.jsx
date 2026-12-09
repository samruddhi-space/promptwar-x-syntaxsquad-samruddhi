const SEVERITY_CLASS = {
  Critical: 'sev-critical',
  High: 'sev-high',
  Medium: 'sev-medium',
  Low: 'sev-low',
}

const CHECKED_AREA_LABELS = [
  ['weather', 'Weather'],
  ['venue', 'Venue'],
  ['technical', 'Technical & AV'],
  ['accessibility', 'Accessibility'],
  ['backupPlans', 'Backup Plans'],
]

export function DevilsAdvocateSection({
  review,
  unresolvedIssues = [],
  corrections = [],
}) {
  if (!review) return null

  const issues =
    unresolvedIssues.length > 0 ? unresolvedIssues : review.issues || []

  const severityCounts = ['Critical', 'High', 'Medium', 'Low'].map((sev) => ({
    severity: sev,
    count: issues.filter((i) => i.severity === sev).length,
  }))

  return (
    <div className="tab-panel-stack">
      <section className="card" aria-labelledby="da-heading">
        <div className="card-header-row">
          <div>
            <span className="eyebrow eyebrow-da">
              Devil&apos;s Advocate • Risk &amp; Reality Audit
            </span>
            <h2 id="da-heading">Risk Audit &amp; Recommendations</h2>
            <p className="card-subtitle">{review.overallAssessment}</p>
          </div>
          <span
            className={`pill ${review.approved ? 'pill-ok' : 'pill-danger'}`}
          >
            {review.approved ? 'Review Approved' : 'Issues Flagged'}
          </span>
        </div>

        {/* Severity Summary Strip */}
        <div className="severity-strip">
          {severityCounts.map(({ severity, count }) => (
            <div
              key={severity}
              className={`severity-chip ${SEVERITY_CLASS[severity]}`}
            >
              <span>{severity}</span>
              <strong>{count}</strong>
            </div>
          ))}
        </div>

        {/* Checked Areas */}
        {review.checkedAreas && (
          <div className="checked-areas-grid">
            {CHECKED_AREA_LABELS.map(([key, label]) => (
              <div key={key} className="info-box">
                <h4>{label}</h4>
                <p>{review.checkedAreas[key] || 'Not reported'}</p>
              </div>
            ))}
          </div>
        )}

        {/* Unresolved Issues */}
        <div className="subsection">
          <h3>Findings &amp; Recommended Corrections ({issues.length})</h3>
          {issues.length === 0 ? (
            <div className="alert alert-ok">
              No unresolved issues reported by Devil&apos;s Advocate.
            </div>
          ) : (
            <div className="issues-list">
              {issues.map((issue, idx) => (
                <article
                  key={`${issue.id || idx}-${idx}`}
                  className={`issue-card ${SEVERITY_CLASS[issue.severity] || 'sev-medium'}`}
                >
                  <div className="issue-header">
                    <div className="issue-title-group">
                      <span
                        className={`sev-badge ${SEVERITY_CLASS[issue.severity] || ''}`}
                      >
                        {issue.severity}
                      </span>
                      <span className="pill">{issue.category}</span>
                      <strong>{issue.title}</strong>
                    </div>
                    {issue.id && (
                      <span className="mono muted-inline">{issue.id}</span>
                    )}
                  </div>
                  <p className="issue-desc">{issue.description}</p>
                  <div className="issue-fix">
                    <strong>Recommended Correction:</strong>{' '}
                    {issue.recommendedCorrection}
                  </div>
                  {issue.affectedItems?.length > 0 && (
                    <div className="affected-tags">
                      <span>Affected:</span>
                      {issue.affectedItems.map((tag, tIdx) => (
                        <span key={tIdx} className="pill">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Additional Concerns */}
        {(review.missingTasks?.length > 0 ||
          review.budgetConcerns?.length > 0 ||
          review.scheduleConcerns?.length > 0) && (
          <div className="three-col-lists subsection">
            {review.missingTasks?.length > 0 && (
              <div className="info-box">
                <h4>Missing Tasks</h4>
                <ul className="bullet-list">
                  {review.missingTasks.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            )}
            {review.budgetConcerns?.length > 0 && (
              <div className="info-box">
                <h4>Budget Concerns</h4>
                <ul className="bullet-list">
                  {review.budgetConcerns.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            )}
            {review.scheduleConcerns?.length > 0 && (
              <div className="info-box">
                <h4>Schedule Concerns</h4>
                <ul className="bullet-list">
                  {review.scheduleConcerns.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Correction Loop History */}
      {corrections.length > 0 && (
        <section className="card" aria-labelledby="corrections-heading">
          <div className="card-header-row">
            <div>
              <span className="eyebrow eyebrow-workhorse">
                Workhorse ↔ Devil&apos;s Advocate Loop
              </span>
              <h3 id="corrections-heading">
                Correction History ({corrections.length} Pass
                {corrections.length === 1 ? '' : 'es'})
              </h3>
            </div>
          </div>
          <div className="corrections-list">
            {corrections.map((c) => (
              <div key={c.iteration} className="correction-item">
                <div className="correction-header">
                  <strong>Revision Iteration #{c.iteration}</strong>
                  <span className="pill">
                    Addressed {c.issuesAddressedCount} review issue
                    {c.issuesAddressedCount === 1 ? '' : 's'} &amp;{' '}
                    {c.backendValidationErrorsAddressedCount} validation error
                    {c.backendValidationErrorsAddressedCount === 1 ? '' : 's'}
                  </span>
                </div>
                {c.workhorseRevisionNotes && (
                  <p className="correction-notes">{c.workhorseRevisionNotes}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
