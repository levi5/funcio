import { describe, expect, it } from 'vitest'
import { _flip, _memoize, _once, _tap } from '@funcio/main.js'

describe('_tap', () => {
  it('_tap returns value untouched', () => {
    let seen = 0
    const t = _tap<number>((v) => { seen = v })
    expect(t(5)).toBe(5)
    expect(seen).toBe(5)
  })
})

describe('_once', () => {
  it('_once runs only once', () => {
    let n = 0
    const f = _once(() => ++n)
    f(); f()
    expect(n).toBe(1)
  })
})

describe('_memoize', () => {
  it('_memoize caches by args', () => {
    let n = 0
    const f = _memoize((x: number) => { n++; return x * 2 })
    expect(f(2)).toBe(4)
    expect(f(2)).toBe(4)
    expect(n).toBe(1)
  })

  it('uses the key resolver when provided', () => {
    let calls = 0
    const f = _memoize((a: number, b: number) => { calls++; return a + b }, (a) => String(a))
    expect(f(1, 1)).toBe(2)
    expect(f(1, 99)).toBe(2)
    expect(calls).toBe(1)
  })

  it('exposes the cache size and clears it on demand', () => {
    let calls = 0
    const f = _memoize((x: number) => { calls++; return x * 2 })
    expect(f.size).toBe(0)
    f(2)
    f(3)
    f(2)
    expect(f.size).toBe(2)
    expect(calls).toBe(2)
    f.clear()
    expect(f.size).toBe(0)
    expect(f(2)).toBe(4)
    expect(calls).toBe(3)
  })

  it('keeps clear and size off the enumerable surface', () => {
    const f = _memoize((x: number) => x)
    expect(Object.keys(f)).not.toContain('clear')
    expect(Object.keys(f)).not.toContain('size')
    expect(typeof f.clear).toBe('function')
  })
})

describe('_flip', () => {
  it('_flip swaps args', () => {
    const sub = (a: number, b: number) => a - b
    expect(_flip(sub)(2, 10)).toBe(8)
  })
})
