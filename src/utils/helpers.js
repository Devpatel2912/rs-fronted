export function getTickerColor(symbol = '') {
  const colors = [
    '#2563eb', '#059669', '#f59e0b', '#8b5cf6',
    '#ec4899', '#0284c7', '#10b981', '#6366f1',
    '#d97706', '#ef4444', '#14b8a6', '#0ea5e9',
  ]
  let hash = 0
  for (let i = 0; i < symbol.length; i++) {
    hash = symbol.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}
