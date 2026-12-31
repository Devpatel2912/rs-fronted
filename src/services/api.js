const PRODUCTION_API_URL = 'https://32-236-95-89.sslip.io'
let activeBaseUrl = null

function isLocalHost() {
  if (typeof window === 'undefined') return false
  const h = window.location.hostname
  return h === 'localhost' || h === '127.0.0.1'
}

function getCandidateBaseUrls() {
  const candidates = []

  const envVal = (import.meta.env.VITE_API_BASE_URL || '').trim()
  if (envVal) {
    const parts = envVal.split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean)
    for (const p of parts) {
      if (!candidates.includes(p)) {
        candidates.push(p)
      }
    }
  }

  if (isLocalHost()) {
    if (!candidates.includes('')) candidates.push('')
    for (const def of ['http://localhost:8000', 'http://127.0.0.1:8000', PRODUCTION_API_URL]) {
      if (!candidates.includes(def)) candidates.push(def)
    }
  } else {
    if (!candidates.includes(PRODUCTION_API_URL)) {
      candidates.push(PRODUCTION_API_URL)
    }
  }

  return candidates
}

function getBaseUrl() {
  if (activeBaseUrl !== null) return activeBaseUrl
  const candidates = getCandidateBaseUrls()
  return candidates[0] || ''
}

function getHeaders(customHeaders = {}) {
  return {
    Accept: 'application/json',
    ...customHeaders,
  }
}

/**
 * GET /health -> { status: "ok", as_of: "YYYY-MM-DD" }
 */
export async function checkHealth() {
  const candidates = getCandidateBaseUrls()
  for (const base of candidates) {
    try {
      const res = await fetch(`${base}/health`, {
        headers: getHeaders(),
      })
      if (res.ok) {
        const data = await res.json()
        if (data && data.status === 'ok') {
          activeBaseUrl = base
          return data
        }
      }
    } catch {
      // Try next candidate
    }
  }
  return false
}

/**
 * GET /meta -> { as_of, stocks, sessions, universes, benchmarks, metrics, operators, units, max_days }
 */
export async function fetchMeta() {
  const base = getBaseUrl()
  const res = await fetch(`${base}/meta`, {
    headers: getHeaders(),
  })
  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Failed to fetch metadata (${res.status}): ${errText || res.statusText}`)
  }
  return await res.json()
}

/**
 * POST /screen -> { as_of, universe, benchmark, total, columns, rows }
 */
export async function runScreen(payload) {
  const base = getBaseUrl()
  const res = await fetch(`${base}/screen`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  })
  const body = (await res.text()).trim()
  const failure = `Screener query failed (${res.status})`
  if (!body) {
    throw new Error(`${failure}: ${res.ok ? 'Empty response' : res.statusText || 'Empty error response'}`)
  }

  let data
  try {
    data = JSON.parse(body)
  } catch {
    if (body.startsWith('<')) {
      throw new Error(`${failure}: /screen returned HTML. Check VITE_API_BASE_URL and the API proxy.`)
    }
    throw new Error(`${failure}: ${res.ok ? 'Expected JSON from /screen' : body}`)
  }

  if (!res.ok) {
    const detail = data?.detail ?? data?.message ?? data
    const message = Array.isArray(detail)
      ? detail.map(item => {
          if (item && typeof item === 'object' && item.msg) {
            const loc = Array.isArray(item.loc) ? item.loc.join('.') : ''
            const input = item.input !== undefined ? ` (got ${JSON.stringify(item.input)})` : ''
            return loc ? `${loc}: ${item.msg}${input}` : `${item.msg}${input}`
          }
          return item?.msg ?? JSON.stringify(item)
        }).join(', ')
      : typeof detail === 'string' ? detail : JSON.stringify(detail)
    throw new Error(`${failure}: ${message || res.statusText}`)
  }
  return data
}
