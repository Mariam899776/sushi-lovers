import test from 'node:test'
import assert from 'node:assert/strict'
import { toCents, fromCents } from '../src/lib/money.js'

test('toCents rounds to the piastre', () => {
  assert.equal(toCents(120), 12000)
  assert.equal(toCents('34.50'), 3450)
  assert.equal(toCents('1.005'), 101)
  assert.equal(toCents(0.1 + 0.2), 30)
})

test('a cart total in cents is exact where floats drift', () => {
  const prices = ['1.15', '1.15', '1.15']
  const floatSum = prices.reduce((a, p) => a + Number(p), 0)
  const centsSum = prices.reduce((a, p) => a + toCents(p), 0)
  assert.notEqual(floatSum, 3.45)
  assert.equal(centsSum, 345)
  assert.equal(fromCents(centsSum), 3.45)
})

test('delivery is decided in cents, not on a float comparison', () => {
  const subtotalCents = ['59.99', '59.99'].reduce((a, p) => a + toCents(p), 0)
  const thresholdCents = toCents('120.00')
  assert.equal(subtotalCents >= thresholdCents, false)
  assert.equal(fromCents(thresholdCents), 120)
})

test('a discount and a delivery fee add up exactly', () => {
  const subtotalCents = toCents('99.90')
  const discountCents = toCents('10.00')
  const deliveryCents = toCents('25.00')
  assert.equal(fromCents(Math.max(0, subtotalCents - discountCents) + deliveryCents), 114.9)
})
