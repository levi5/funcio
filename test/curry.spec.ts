import { describe, expect, it } from 'vitest'
import { _curry, _placeholder } from '@funcio/main.js'

describe('flexible currying', () => {
  it('accepts unary, grouped and complete applications', () => {
    const sum = _curry((a: number, b: number, c: number) => a + b + c)
    expect(sum(1)(2)(3)).toBe(6)
    expect(sum(1, 2)(3)).toBe(6)
    expect(sum(1)(2, 3)).toBe(6)
    expect(sum(1, 2, 3)).toBe(6)
    expect(_curry(() => 42)).toBe(42)
  })

  it('supports reusable partials and placeholders across calls', () => {
    const join = _curry((a: string, b: number, c: boolean) => `${a}:${b}:${c}`)
    const partial = join(_placeholder, 2, _curry.placeholder)
    expect(partial('a', true)).toBe('a:2:true')
    expect(partial('b')(false)).toBe('b:2:false')
    expect(join('c', _placeholder) (3, true)).toBe('c:3:true')
    const untyped = _curry((a: unknown, b: number) => `${a}:${b}`)
    expect(untyped(_placeholder)('a')(2)).toBe('a:2')
  })
})
