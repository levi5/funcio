import { describe, expect, it } from 'vitest'
import { _Object } from '@funcio/main.js'

describe('P1: _Object extras', () => {
  it('pick/omit', () => {
    expect(_Object.pick(['a'], { a: 1, b: 2 })).toEqual({ a: 1 })
    expect(_Object.omit(['b'], { a: 1, b: 2 })).toEqual({ a: 1 })
  })

  it('mergeDeep merges nested', () => {
    expect(_Object.mergeDeep({ a: { x: 1 } }, { a: { y: 2 } })).toEqual({ a: { x: 1, y: 2 } })
  })

  it('evolve/hasPath/dissocPath', () => {
    expect(_Object.evolve({ a: (v: number) => v * 2 }, { a: 5 })).toEqual({ a: 10 })
    expect(_Object.hasPath(['a', 'b'], { a: { b: 1 } })).toBe(true)
    expect(_Object.dissocPath(['a'], { a: 1, b: 2 })).toEqual({ b: 2 })
  })

  it('copy preserves Date/Map/Set', () => {
    const src = { d: new Date(0), m: new Map([['k', 1]]), s: new Set([1]) }
    const frozen = _Object.makeImmutable(src)
    expect(frozen.d instanceof Date).toBe(true)
    expect(frozen.m instanceof Map).toBe(true)
  })
})
