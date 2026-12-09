const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

async function parseJsonSafe(response) {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return { error: text }
  }
}

export async function fetchHealthStatus() {
  const response = await fetch(`${API_BASE}/api/health`)
  const data = await parseJsonSafe(response)
  if (!response.ok) {
    throw new Error(data?.error || `Health check failed (${response.status})`)
  }
  return data
}

export async function generateEventPlan(payload) {
  const response = await fetch(`${API_BASE}/api/events/plan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  const data = await parseJsonSafe(response)
  if (!response.ok) {
    const err = new Error(
      data?.error || `Request failed with status ${response.status}`
    )
    err.code = data?.code || 'API_ERROR'
    err.details = data?.details || null
    err.status = response.status
    throw err
  }

  return data
}
