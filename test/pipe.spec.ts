import { expect, describe, expectTypeOf, it } from "vitest"
import { _compose, _pipeFn } from '@funcio/main.js'
import { _pipe } from '@funcio/function/Pipe/index.js'

describe("Pipe function", () => {
  it("Should apply two sum functions and return the value 10 as the final result", async () => {
    const someTwo = (a: number) => a + 2
    const someThree = (a: number) => a + 3

    const value = _pipe(5,
      someTwo,
      someThree)
    expect(value).toEqual(10)
  })

  it("should apply different functions with different returns", async () => {
    const pow = (a: number) => a ** 2
    const format = (a: number) => `Value: ${a}`

    const value = _pipe(4,
      pow,
      format)
    expect(value).toEqual(`Value: 16`)
  })

  it("should apply sync and async functions in order", async () => {
    const addTwo = (a: number) => a + 2
    const multiplyAsync = async (a: number) => a * 3
    const format = (a: number) => `Value: ${a}`

    const value = await _pipe.async(4,
      addTwo,
      multiplyAsync,
      format)

    expect(value).toEqual(`Value: 18`)
  })
})

describe('typed async pipelines', () => {
  it('infers mixed sync/async steps and awaits the input', async () => {
    const result = _pipe.async(Promise.resolve(2), (x) => x + 1, async (x) => String(x), (x) => x.length)
    expectTypeOf(result).toEqualTypeOf<Promise<number>>()
    expect(await result).toBe(1)
    expect(await _pipe.async(Promise.resolve(7))).toBe(7)
  })

  it('preserves rejection and stops subsequent steps', async () => {
    const error = new Error('stop')
    let ran = false
    await expect(_pipe.async(1, () => { throw error }, () => { ran = true })).rejects.toBe(error)
    expect(ran).toBe(false)
  })

  it('supports long annotated pipelines and function arrays', async () => {
    const result = _pipe.async(1,
      (x: number) => x + 1,
      (x: number) => x + 1,
      (x: number) => x + 1,
      (x: number) => x + 1,
      (x: number) => x + 1,
      async (x: number) => String(x))
    expectTypeOf(result).toEqualTypeOf<Promise<string>>()
    expect(await result).toBe('6')
    const functions: Array<(value: number) => number> = [(x) => x + 1, (x) => x * 2]
    expect(await _pipe.async(1, ...functions)).toBe(4)
  })
})

describe('_compose / _pipeFn', () => {
  it('_compose runs right-to-left', () => {
    const f = _compose((x: number) => x + 1, (x: number) => x * 2)
    expect(f(5)).toBe(11)
  })

  it('_pipeFn is reusable data-last pipe', () => {
    const f = _pipeFn((x: number) => x + 2, (x: number) => x * x)
    expect(f(2)).toBe(16)
    expect(_pipe(2, (x: number) => x + 1)).toBe(3)
  })
})
