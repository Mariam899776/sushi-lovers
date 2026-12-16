// Money helpers.
//
// Every total is added up in integer piastres (cents) so it cannot drift: 0.1 + 0.2 is
// 0.30000000000000004 in floating point, but 30 cents here. Prices are only turned back
// into a decimal number for display or for sending to the server.

export function toCents(value) {
  if (typeof value === 'string') {
    const text = value.trim()
    if (!/^-?\d*(\.\d*)?$/.test(text) || !/\d/.test(text)) return NaN
    const negative = text.startsWith('-')
    const [whole, frac = ''] = (negative ? text.slice(1) : text).split('.')
    let cents = Number(whole || '0') * 100 + Number((frac + '00').slice(0, 2))
    if (Number(frac[2] || 0) >= 5) cents += 1
    return negative ? -cents : cents
  }
  const n = Number(value)
  if (!Number.isFinite(n)) return NaN
  return Math.round(n * 100)
}

export function fromCents(cents) {
  const n = Number(cents)
  if (!Number.isFinite(n)) return 0
  return Math.round(n) / 100
}
