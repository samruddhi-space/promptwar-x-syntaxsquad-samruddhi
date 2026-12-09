export function ScheduleSection({
  schedule = [],
  overlappingIds = new Set(),
  defaultDate = '',
  onChange,
}) {
  const handleUpdate = (index, field, value) => {
    const next = schedule.map((item, idx) =>
      idx === index ? { ...item, [field]: value } : item
    )
    onChange(next)
  }

  const handleAdd = () => {
    const nextId = `S${schedule.length + 1}`
    onChange([
      ...schedule,
      {
        id: nextId,
        dayOrDate: defaultDate || 'Day 1',
        startTime: '18:00',
        endTime: '19:00',
        title: 'New Activity',
        owner: 'Coordinator',
        locationOrTrack: 'Main Area',
        description: '',
        dependencies: [],
      },
    ])
  }

  const handleRemove = (index) => {
    onChange(schedule.filter((_, idx) => idx !== index))
  }

  const hasOverlaps = overlappingIds.size > 0

  return (
    <section className="card" aria-labelledby="schedule-heading">
      <div className="card-header-row">
        <div>
          <span className="eyebrow eyebrow-workhorse">
            Workhorse • Run-of-Show
          </span>
          <h2 id="schedule-heading">
            Event Schedule ({schedule.length} Activities)
          </h2>
          <p className="card-subtitle">
            Edit dates, 24-hour times, activities, owners, or tracks. Overlaps
            are flagged automatically.
          </p>
        </div>
        <div className="header-right-actions">
          <span className={`pill ${hasOverlaps ? 'pill-danger' : 'pill-ok'}`}>
            {hasOverlaps ? 'Overlap Detected' : 'No Overlaps'}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleAdd}
          >
            + Add Activity
          </button>
        </div>
      </div>

      {schedule.length === 0 ? (
        <p className="empty-state">
          No schedule items yet. Click &ldquo;+ Add Activity&rdquo; to create
          one.
        </p>
      ) : (
        <>
          <div className="schedule-timeline-wrap">
            <div className="timeline-heading">
              <span className="mini-label">Run of show</span>
              <span className="timeline-caption">
                {schedule.length} planned activities
              </span>
            </div>
            <ol className="schedule-timeline" aria-label="Event schedule timeline">
              {schedule.map((item, idx) => (
                <li
                  key={`timeline-${item.id || idx}-${idx}`}
                  className={`timeline-item ${
                    overlappingIds.has(item.id || String(idx))
                      ? 'timeline-item-overlap'
                      : ''
                  }`}
                >
                  <span className="timeline-marker" aria-hidden="true">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="timeline-card">
                    <div className="timeline-meta">
                      <span>{item.dayOrDate || 'Date to confirm'}</span>
                      <strong className="mono">
                        {item.startTime || '—'} – {item.endTime || '—'}
                      </strong>
                    </div>
                    <h3>{item.title || 'Untitled activity'}</h3>
                    <div className="timeline-details">
                      <span>{item.locationOrTrack || 'Location to confirm'}</span>
                      <span>Owner: {item.owner || 'Unassigned'}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="table-scroll">
            <table className="data-table schedule-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time Window</th>
                  <th>Activity</th>
                  <th>Owner</th>
                  <th>Track / Area</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {schedule.map((item, idx) => {
                  const rowId = item.id || String(idx)
                  const isOverlapping = overlappingIds.has(rowId)
                  return (
                    <tr
                      key={`${rowId}-${idx}`}
                      className={isOverlapping ? 'row-overlap' : ''}
                    >
                      <td>
                        <input
                          aria-label={`Date for ${item.title || idx + 1}`}
                          className="cell-input cell-date mono"
                          type="text"
                          value={item.dayOrDate || ''}
                          onChange={(e) =>
                            handleUpdate(idx, 'dayOrDate', e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <div className="time-pair">
                          <input
                            aria-label={`Start time for ${item.title || idx + 1}`}
                            className="cell-input cell-time mono"
                            type="text"
                            placeholder="09:00"
                            value={item.startTime || ''}
                            onChange={(e) =>
                              handleUpdate(idx, 'startTime', e.target.value)
                            }
                          />
                          <span className="time-sep">–</span>
                          <input
                            aria-label={`End time for ${item.title || idx + 1}`}
                            className="cell-input cell-time mono"
                            type="text"
                            placeholder="10:00"
                            value={item.endTime || ''}
                            onChange={(e) =>
                              handleUpdate(idx, 'endTime', e.target.value)
                            }
                          />
                        </div>
                      </td>
                      <td className="col-wide">
                        <input
                          aria-label={`Title for schedule row ${idx + 1}`}
                          className="cell-input"
                          type="text"
                          title={item.title || ''}
                          value={item.title || ''}
                          onChange={(e) =>
                            handleUpdate(idx, 'title', e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          aria-label={`Owner for ${item.title || idx + 1}`}
                          className="cell-input cell-md"
                          type="text"
                          value={item.owner || ''}
                          onChange={(e) =>
                            handleUpdate(idx, 'owner', e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          aria-label={`Location for ${item.title || idx + 1}`}
                          className="cell-input cell-md"
                          type="text"
                          value={item.locationOrTrack || ''}
                          onChange={(e) =>
                            handleUpdate(idx, 'locationOrTrack', e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-icon-danger"
                          onClick={() => handleRemove(idx)}
                          title="Remove activity"
                          aria-label={`Remove ${item.title || 'activity'}`}
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}
