const LOGISTICS_LABELS = [
  ['venueNeeds', 'Venue Needs'],
  ['technicalNeeds', 'Technical & AV'],
  ['cateringAndSupplies', 'Catering & Supplies'],
  ['staffingAndRoles', 'Staffing & Roles'],
  ['accessibilityAndSafety', 'Accessibility & Safety'],
]

export function ChecklistAndLogistics({
  checklist = [],
  logistics = {},
  resources = [],
  assumptions = [],
  onChangeChecklist,
}) {
  const handleUpdate = (index, field, value) => {
    const next = checklist.map((item, idx) =>
      idx === index ? { ...item, [field]: value } : item
    )
    onChangeChecklist(next)
  }

  const handleAdd = () => {
    const nextId = `T${checklist.length + 1}`
    onChangeChecklist([
      ...checklist,
      {
        id: nextId,
        task: 'New operational task',
        category: 'Operations',
        owner: 'Coordinator',
        deadline: 'Before event',
        priority: 'Medium',
        status: 'Pending',
        dependencies: [],
      },
    ])
  }

  const handleRemove = (index) => {
    onChangeChecklist(checklist.filter((_, idx) => idx !== index))
  }

  const completedCount = checklist.filter((t) => t.status === 'Done').length
  const completionPct =
    checklist.length > 0
      ? Math.round((completedCount / checklist.length) * 100)
      : 0

  return (
    <div className="tab-panel-stack">
      <section className="card" aria-labelledby="checklist-heading">
        <div className="card-header-row">
          <div>
            <span className="eyebrow eyebrow-workhorse">
              Workhorse • Task Tracker
            </span>
            <h2 id="checklist-heading">
              Execution Checklist ({completedCount}/{checklist.length} Done)
            </h2>
          </div>
          <div className="header-right-actions">
            <span className="pill pill-ok">{completionPct}% complete</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleAdd}
            >
              + Add Task
            </button>
          </div>
        </div>

        <div className="mini-progress checklist-progress" aria-hidden="true">
          <div
            className="mini-progress-fill ok"
            style={{ width: `${completionPct}%` }}
          />
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Status</th>
                <th>Task</th>
                <th>Owner</th>
                <th>Deadline</th>
                <th>Priority</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {checklist.map((item, idx) => (
                <tr
                  key={`${item.id || idx}-${idx}`}
                  className={item.status === 'Done' ? 'row-done' : ''}
                >
                  <td>
                    <select
                      aria-label={`Status for ${item.task || idx + 1}`}
                      className="cell-select"
                      value={item.status || 'Pending'}
                      onChange={(e) =>
                        handleUpdate(idx, 'status', e.target.value)
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Done">Done</option>
                    </select>
                  </td>
                  <td className="col-wide">
                    <input
                      aria-label={`Task description ${idx + 1}`}
                      className="cell-input"
                      type="text"
                      title={item.task || ''}
                      value={item.task || ''}
                      onChange={(e) =>
                        handleUpdate(idx, 'task', e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`Owner for ${item.task || idx + 1}`}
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
                      aria-label={`Deadline for ${item.task || idx + 1}`}
                      className="cell-input cell-date mono"
                      type="text"
                      value={item.deadline || ''}
                      onChange={(e) =>
                        handleUpdate(idx, 'deadline', e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <select
                      aria-label={`Priority for ${item.task || idx + 1}`}
                      className={`cell-select prio-${(item.priority || 'Medium').toLowerCase()}`}
                      value={item.priority || 'Medium'}
                      onChange={(e) =>
                        handleUpdate(idx, 'priority', e.target.value)
                      }
                    >
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn-icon-danger"
                      onClick={() => handleRemove(idx)}
                      title="Remove task"
                      aria-label={`Remove ${item.task || 'task'}`}
                    >
                      ×
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card" aria-labelledby="logistics-heading">
        <div className="card-header-row">
          <div>
            <span className="eyebrow eyebrow-workhorse">Operations</span>
            <h3 id="logistics-heading">Logistics, Resources &amp; Assumptions</h3>
          </div>
        </div>

        <div className="logistics-grid">
          {LOGISTICS_LABELS.map(([key, label]) => {
            const items = Array.isArray(logistics?.[key]) ? logistics[key] : []
            return (
              <div key={key} className="info-box">
                <h4>{label}</h4>
                {items.length > 0 ? (
                  <ul className="bullet-list">
                    {items.map((entry, idx) => (
                      <li key={idx}>{entry}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted-inline">None specified</p>
                )}
              </div>
            )
          })}

          <div className="info-box">
            <h4>Resources &amp; Equipment</h4>
            {resources.length > 0 ? (
              <ul className="bullet-list">
                {resources.map((res, idx) => (
                  <li key={idx}>{res}</li>
                ))}
              </ul>
            ) : (
              <p className="muted-inline">None specified</p>
            )}
          </div>
        </div>

        {assumptions.length > 0 && (
          <div className="info-box assumptions-box">
            <h4>Operational Assumptions</h4>
            <ul className="bullet-list">
              {assumptions.map((a, idx) => (
                <li key={idx}>{a}</li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  )
}
