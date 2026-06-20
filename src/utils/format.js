/**
 * Formats a number as currency (USD).
 */
export function formatCurrency(value, opts = {}) {
  const { compact = false, decimals = 2 } = opts
  if (compact) {
    if (Math.abs(value) >= 1e12) return `$${(value / 1e12).toFixed(2)}T`
    if (Math.abs(value) >= 1e9) return `$${(value / 1e9).toFixed(2)}B`
    if (Math.abs(value) >= 1e6) return `$${(value / 1e6).toFixed(2)}M`
    if (Math.abs(value) >= 1e3) return `$${(value / 1e3).toFixed(2)}K`
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

/**
 * Formats a percentage value.
 */
export function formatPercent(value, decimals = 2) {
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(decimals)}%`
}

/**
 * Formats large numbers (e.g. market cap).
 */
export function formatLargeNumber(value) {
  if (typeof value === 'string') return value
  if (value >= 1e12) return `${(value / 1e12).toFixed(2)}T`
  if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`
  if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`
  return value.toLocaleString()
}

/**
 * Calculates percentage change between two values.
 */
export function calcChange(current, reference) {
  if (!reference || reference === 0) return 0
  return ((current - reference) / reference) * 100
}

/**
 * Formats a timestamp for chart tooltips.
 */
export function formatChartTime(isoString, timeframe) {
  const d = new Date(isoString)
  if (timeframe === '1D') {
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }
  if (timeframe === '1W') {
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
  }
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/**
 * Clamps a number between min and max.
 */
export function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max)
}
