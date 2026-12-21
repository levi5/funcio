import { describe, expect, it } from 'vitest'
import { _Maybe, identity } from '@funcio/main.js'
import { ExtractValueError } from '@funcio/helpers/index.js'

describe('identity', () => {
  it('returns its argument untouched', () => {
    const obj = { a: 1 }
    expect(identity(obj)).toBe(obj)
    expect(identity(42)).toBe(42)
  })
})

describe('ExtractValueError', () => {
  it('prefixes the message and carries its own name', () => {
    const error = new ExtractValueError('boom')
    expect(error).toBeInstanceOf(Error)
    expect(error.message).toBe('Extract Value Error: boom')
    expect(error.name).toBe('ExtractValueError')
  })

  it('is what Nothing.get() hands back', () => {
    const result = _Maybe.of<string | null>(null).get()
    expect(result).toBeInstanceOf(ExtractValueError)
    expect((result as ExtractValueError).message).toBe("Extract Value Error: Can't extract the value of a Nothing.")
  })
})

describe('Nothing.getOrElse', () => {
  it('returns the fallback regardless of the declared Maybe type', () => {
    expect(_Maybe.of<number | null>(null).getOrElse(0)).toBe(0)
    expect(_Maybe.of<number | null>(null).getOrElse('fallback')).toBe('fallback')
  })
})
