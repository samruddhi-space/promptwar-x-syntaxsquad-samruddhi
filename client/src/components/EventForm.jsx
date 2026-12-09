import { useState } from 'react'
import { formatCurrency } from '../utils/planValidation'

const EVENT_TYPES = [
  'Hackathon',
  'Tech Conference',
  'Workshop',
  'Corporate Offsite',
  'College Fest',
  'Community Meetup',
  'Product Launch',
  'Other',
]

export function EventForm({
  values,
  onChange,
  onSubmit,
  onLoadSample,
  isSubmitting,
  collapsed = false,
  onToggleCollapse,
  hasPlan = false,
}) {
  const [clientError, setClientError] = useState('')

  const handleField = (field) => (event) => {
    setClientError('')
    onChange({ ...values, [field]: event.target.value })
  }

  const effectiveEventType =
    values.eventType === 'Other'
      ? values.customEventType.trim()
      : values.eventType.trim()

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!values.title.trim()) {
      setClientError('Please enter an event title.')
      return
    }
    if (!effectiveEventType) {
      setClientError('Please specify an event type.')
      return
    }
    if (!values.date.trim()) {
      setClientError('Please select an event date.')
      return
    }
    const headcountNum = Number(values.headcount)
    if (!Number.isInteger(headcountNum) || headcountNum < 1) {
      setClientError('Guest count must be a whole number of at least 1.')
      return
    }
    const budgetNum = Number(values.budget)
    if (!Number.isFinite(budgetNum) || budgetNum <= 0) {
      setClientError('Budget (INR) must be greater than 0.')
      return
    }
    if (
      (values.format === 'in-person' || values.format === 'hybrid') &&
      !values.location.trim()
    ) {
      setClientError('Location is required for in-person or hybrid events.')
      return
    }

    setClientError('')
    onSubmit({
      title: values.title.trim(),
      eventType: effectiveEventType,
      date: values.date.trim(),
      budget: budgetNum,
      headcount: headcountNum,
      format: values.format,
      location:
        values.format === 'virtual'
          ? values.location.trim() || 'Online'
          : values.location.trim(),
      currency: 'INR',
      description: values.description.trim(),
      constraints: values.constraints.trim(),
    })
  }

  const previewBudget = Number(values.budget)

  return (
    <aside className="card sidebar-form-card" aria-labelledby="event-form-heading">
      <div className="sidebar-header">
        <div>
          <span className="eyebrow">Event Brief</span>
          <h2 id="event-form-heading">Configure Event</h2>
        </div>
        <div className="sidebar-header-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setClientError('')
              onLoadSample()
            }}
            disabled={isSubmitting}
          >
            Fill Sample Brief
          </button>
          {hasPlan && onToggleCollapse && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onToggleCollapse}
              aria-expanded={!collapsed}
            >
              {collapsed ? 'Expand' : 'Hide'}
            </button>
          )}
        </div>
      </div>

      {collapsed ? (
        <div className="collapsed-brief-summary">
          <p>
            <strong>{values.title || 'Untitled Event'}</strong>
          </p>
          <p className="muted-inline">
            {effectiveEventType} • {values.date || 'No date'} •{' '}
            {values.headcount || 0} guests •{' '}
            {Number.isFinite(previewBudget) && previewBudget > 0
              ? formatCurrency(previewBudget, 'INR')
              : '—'}
          </p>
        </div>
      ) : (
        <form className="event-form" onSubmit={handleSubmit} noValidate>
          <div className="sidebar-form-grid">
            <div className="field field-full">
              <label htmlFor="event-title">
                Event Title <span className="required">*</span>
              </label>
              <input
                id="event-title"
                type="text"
                placeholder="e.g., PromptWars AI Hackathon"
                value={values.title}
                onChange={handleField('title')}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="event-type">
                Event Type <span className="required">*</span>
              </label>
              <select
                id="event-type"
                value={values.eventType}
                onChange={handleField('eventType')}
                disabled={isSubmitting}
              >
                {EVENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="event-date">
                Date <span className="required">*</span>
              </label>
              <input
                id="event-date"
                type="date"
                value={values.date}
                onChange={handleField('date')}
                disabled={isSubmitting}
                required
              />
            </div>

            {values.eventType === 'Other' && (
              <div className="field field-full">
                <label htmlFor="custom-event-type">
                  Custom Event Type <span className="required">*</span>
                </label>
                <input
                  id="custom-event-type"
                  type="text"
                  placeholder="e.g., Design Summit"
                  value={values.customEventType}
                  onChange={handleField('customEventType')}
                  disabled={isSubmitting}
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="event-budget">
                Budget (INR) <span className="required">*</span>
                {Number.isFinite(previewBudget) && previewBudget > 0 && (
                  <span className="label-hint">
                    {formatCurrency(previewBudget, 'INR')}
                  </span>
                )}
              </label>
              <input
                id="event-budget"
                type="number"
                min="1"
                step="100"
                placeholder="150000"
                value={values.budget}
                onChange={handleField('budget')}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="event-headcount">
                Guest Count <span className="required">*</span>
              </label>
              <input
                id="event-headcount"
                type="number"
                min="1"
                step="1"
                placeholder="120"
                value={values.headcount}
                onChange={handleField('headcount')}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="event-format">
                Format <span className="required">*</span>
              </label>
              <select
                id="event-format"
                value={values.format}
                onChange={handleField('format')}
                disabled={isSubmitting}
              >
                <option value="in-person">In-Person</option>
                <option value="hybrid">Hybrid</option>
                <option value="virtual">Virtual</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="event-location">
                Location{' '}
                {values.format !== 'virtual' && (
                  <span className="required">*</span>
                )}
              </label>
              <input
                id="event-location"
                type="text"
                placeholder={
                  values.format === 'virtual'
                    ? 'Zoom / Discord'
                    : 'Venue or city'
                }
                value={values.location}
                onChange={handleField('location')}
                disabled={isSubmitting}
              />
            </div>

            <div className="field field-full">
              <label htmlFor="event-goals">Goals &amp; Overview</label>
              <textarea
                id="event-goals"
                rows={3}
                placeholder="Purpose, target audience, key sessions..."
                value={values.description}
                onChange={handleField('description')}
                disabled={isSubmitting}
              />
            </div>

            <div className="field field-full">
              <label htmlFor="event-constraints">
                Additional Requirements
              </label>
              <textarea
                id="event-constraints"
                rows={2}
                placeholder="Catering, Wi-Fi, accessibility, AV needs..."
                value={values.constraints}
                onChange={handleField('constraints')}
                disabled={isSubmitting}
              />
            </div>
          </div>

          {clientError && (
            <div className="alert alert-error" role="alert">
              {clientError}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Running Agent Trio…' : 'Generate Event Plan'}
          </button>
          <p className="form-note">
            AI-generated costs are estimates only; no vendor quotes or bookings
            are assumed.
          </p>
        </form>
      )}
    </aside>
  )
}
