import { formatCurrency } from '../utils/planValidation'

const BAR_COLORS = [
  '#4f46e5',
  '#0891b2',
  '#059669',
  '#d97706',
  '#db2777',
  '#7c3aed',
  '#2563eb',
]

export function BudgetSection({
  budgetBreakdown = [],
  userBudget = 0,
  currency = 'INR',
  disclaimer = '',
  onChange,
}) {
  const totalEstimated = budgetBreakdown.reduce((sum, item) => {
    const val = Number(item?.estimatedAmount)
    return Number.isFinite(val) && val > 0 ? sum + val : sum
  }, 0)

  const remaining = Math.round((userBudget - totalEstimated) * 100) / 100
  const utilizationPct =
    userBudget > 0 ? Math.min((totalEstimated / userBudget) * 100, 100) : 0
  const isOverBudget = totalEstimated > userBudget + 0.01

  const handleUpdate = (index, field, value) => {
    const next = budgetBreakdown.map((item, idx) => {
      if (idx !== index) return item
      if (field === 'estimatedAmount') {
        const parsed = value === '' ? 0 : Number(value)
        return { ...item, estimatedAmount: Number.isFinite(parsed) ? parsed : 0 }
      }
      return { ...item, [field]: value }
    })
    onChange(next)
  }

  const handleAdd = () => {
    onChange([
      ...budgetBreakdown,
      {
        category: 'New Category',
        estimatedAmount: 0,
        notes: 'User-added estimate',
        isEstimate: true,
      },
    ])
  }

  const handleRemove = (index) => {
    onChange(budgetBreakdown.filter((_, idx) => idx !== index))
  }

  return (
    <section className="card" aria-labelledby="budget-heading">
      <div className="card-header-row">
        <div>
          <span className="eyebrow eyebrow-workhorse">
            Workhorse • Financial Allocation (Estimates)
          </span>
          <h2 id="budget-heading">Budget Breakdown</h2>
          <p className="card-subtitle">
            All amounts are AI-estimated allocations in {currency}. Remaining
            balance updates live as you edit.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleAdd}
        >
          + Add Category
        </button>
      </div>

      {/* Budget Summary & Visualization */}
      <div className="budget-viz">
        <div className="budget-stats-strip">
          <div>
            <span className="mini-label">Allocated</span>
            <strong className={isOverBudget ? 'text-danger' : ''}>
              {formatCurrency(totalEstimated, currency)}
            </strong>
          </div>
          <div>
            <span className="mini-label">User Budget Cap</span>
            <strong>{formatCurrency(userBudget, currency)}</strong>
          </div>
          <div>
            <span className="mini-label">Remaining Balance</span>
            <strong className={remaining < 0 ? 'text-danger' : 'text-ok'}>
              {formatCurrency(remaining, currency)}
            </strong>
          </div>
          <span className={`pill ${isOverBudget ? 'pill-danger' : 'pill-ok'}`}>
            {userBudget > 0
              ? `${Math.round((totalEstimated / userBudget) * 100)}% used`
              : '0%'}
          </span>
        </div>

        <div
          className="stacked-bar"
          role="img"
          aria-label="Budget allocation breakdown bar"
        >
          {budgetBreakdown.map((item, idx) => {
            const amount = Number(item?.estimatedAmount) || 0
            const denominator = Math.max(userBudget, totalEstimated, 1)
            const widthPct = Math.max((amount / denominator) * 100, 0)
            if (widthPct <= 0) return null
            return (
              <div
                key={`${item.category}-${idx}`}
                className="stacked-segment"
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: BAR_COLORS[idx % BAR_COLORS.length],
                }}
                title={`${item.category}: ${formatCurrency(amount, currency)}`}
              />
            )
          })}
        </div>

        <div className="bar-legend">
          {budgetBreakdown.map((item, idx) => (
            <span key={`${item.category}-legend-${idx}`} className="legend-item">
              <span
                className="legend-swatch"
                style={{
                  backgroundColor: BAR_COLORS[idx % BAR_COLORS.length],
                }}
              />
              {item.category || 'Untitled'}:{' '}
              <strong>{formatCurrency(item.estimatedAmount, currency)}</strong>
            </span>
          ))}
        </div>

        <div className="utilization-track" aria-hidden="true">
          <div
            className={`utilization-fill ${isOverBudget ? 'over' : ''}`}
            style={{ width: `${utilizationPct}%` }}
          />
        </div>
      </div>

      {/* Editable Budget Table */}
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Estimated ({currency})</th>
              <th>Share</th>
              <th>Notes</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {budgetBreakdown.map((item, idx) => {
              const amount = Number(item?.estimatedAmount) || 0
              const share =
                totalEstimated > 0
                  ? `${((amount / totalEstimated) * 100).toFixed(1)}%`
                  : '0%'
              return (
                <tr key={idx}>
                  <td className="col-wide">
                    <input
                      aria-label={`Budget category ${idx + 1}`}
                      className="cell-input"
                      type="text"
                      title={item.category || ''}
                      value={item.category || ''}
                      onChange={(e) =>
                        handleUpdate(idx, 'category', e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`Estimated amount for ${item.category || idx + 1}`}
                      className="cell-input cell-num mono"
                      type="number"
                      min="0"
                      step="100"
                      value={item.estimatedAmount ?? 0}
                      onChange={(e) =>
                        handleUpdate(idx, 'estimatedAmount', e.target.value)
                      }
                    />
                  </td>
                  <td className="mono muted-cell">{share}</td>
                  <td className="col-wide">
                    <input
                      aria-label={`Notes for ${item.category || idx + 1}`}
                      className="cell-input"
                      type="text"
                      title={item.notes || ''}
                      value={item.notes || ''}
                      onChange={(e) =>
                        handleUpdate(idx, 'notes', e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn-icon-danger"
                      onClick={() => handleRemove(idx)}
                      title="Remove category"
                      aria-label={`Remove ${item.category || 'category'}`}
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

      {disclaimer && <p className="disclaimer-note">{disclaimer}</p>}
    </section>
  )
}
