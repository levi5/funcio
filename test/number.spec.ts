import { describe, expect, it } from 'vitest'
import { _Number } from '@funcio/main.js'

describe('_Number.clamp / inRange', () => {
  it('clamps on both ends and keeps values inside the range', () => {
    expect(_Number.clamp(2, 8, 1)).toBe(2)
    expect(_Number.clamp(2, 8, 9)).toBe(8)
    expect(_Number.clamp(2, 8, 5)).toBe(5)
  })

  it('treats range bounds as inclusive', () => {
    expect(_Number.inRange(1, 3, 1)).toBe(true)
    expect(_Number.inRange(1, 3, 3)).toBe(true)
    expect(_Number.inRange(1, 3, 0)).toBe(false)
    expect(_Number.inRange(1, 3, 4)).toBe(false)
  })
})

describe('_Number.sum / avg', () => {
  it('sums and averages values', () => {
    expect(_Number.sum([1, 2, 3])).toBe(6)
    expect(_Number.avg([2, 4])).toBe(3)
  })

  it('returns 0 for empty lists instead of NaN', () => {
    expect(_Number.sum([])).toBe(0)
    expect(_Number.avg([])).toBe(0)
  })

  it('handles negative values', () => {
    expect(_Number.sum([-1, 1, -2])).toBe(-2)
    expect(_Number.avg([-2, 2])).toBe(0)
  })
})

describe('_Number.roundTo', () => {
  it('rounds to the given decimal precision', () => {
    expect(_Number.roundTo(2, 1.235)).toBe(1.24)
    expect(_Number.roundTo(0, 1.5)).toBe(2)
  })

  it('rounds to tens and above with negative precision', () => {
    expect(_Number.roundTo(-1, 1234)).toBe(1230)
    expect(_Number.roundTo(-2, 1234)).toBe(1200)
  })
})

describe('_Number.randomInt', () => {
  it('returns the bound itself when min equals max', () => {
    expect(_Number.randomInt(5, 5)).toBe(5)
  })

  it('normalizes inverted bounds', () => {
    for (let i = 0; i < 50; i++) {
      const value = _Number.randomInt(9, 3)
      expect(value).toBeGreaterThanOrEqual(3)
      expect(value).toBeLessThanOrEqual(9)
    }
  })

  it('only returns integers, including for fractional bounds', () => {
    for (let i = 0; i < 50; i++) {
      const value = _Number.randomInt(1.2, 4.8)
      expect(Number.isInteger(value)).toBe(true)
      expect(value).toBeGreaterThanOrEqual(2)
      expect(value).toBeLessThanOrEqual(4)
    }
  })
})
