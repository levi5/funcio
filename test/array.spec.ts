import { expect, describe, expectTypeOf, it } from "vitest"
import Funcio, { _Array } from "@funcio/main.js"

describe("Array helpers", () => {
  it("Should export _Array from the main entrypoint", () => {
    expect(Funcio._Array).toBe(_Array)
  })

  it("Should map values asynchronously", async () => {
    const value = await _Array.mapAsync([1, 2, 3], async value => value * 2)

    expect(value).toEqual([2, 4, 6])
  })

  it("Should filter values asynchronously", async () => {
    const value = await _Array.filterAsync([1, 2, 3, 4], async value => value % 2 === 0)

    expect(value).toEqual([2, 4])
  })

  it("Should flatten one level by default depth of 1", () => {
    expect(_Array.flat(1, [[1, 2], [3], [4]])).toEqual([1, 2, 3, 4])
  })

  it("Should keep deeper levels untouched", () => {
    expect(_Array.flat(1, [[1, [2]], [3]])).toEqual([1, [2], 3])
  })

  it("Should flatten every level with Infinity", () => {
    expect(_Array.flat(Infinity, [1, [2, [3, [4, [5]]]]])).toEqual([1, 2, 3, 4, 5])
  })

  it("Should return a shallow copy when depth is 0", () => {
    const array = [[1], [2]]
    const value = _Array.flat(0, array)

    expect(value).toEqual([[1], [2]])
    expect(value).not.toBe(array)
  })

  it("Should mix flat values and nested arrays", () => {
    expect(_Array.flat(1, [1, [2, 3], 4])).toEqual([1, 2, 3, 4])
  })

  it("Should handle empty arrays and holes of empty nesting", () => {
    expect(_Array.flat(1, [])).toEqual([])
    expect(_Array.flat(1, [[], [], [1]])).toEqual([1])
  })

  it("Should reject invalid depths", () => {
    expect(() => _Array.flat(-1, [[1]])).toThrow(RangeError)
    expect(() => _Array.flat(1.5, [[1]])).toThrow(RangeError)
  })

  it("Should flatten lazily one level", () => {
    expect(_Array.lazy([[1, 2], [3]]).flat().toArray()).toEqual([1, 2, 3])
  })

  it("Should keep strings as values when flattening lazily", () => {
    expect(_Array.lazy([["ab"], ["cd"]]).flat().toArray()).toEqual(["ab", "cd"])
  })

  it("Should not consume more than needed when flattening lazily", () => {
    const seen: number[] = []
    function * source (): Generator<number[]> {
      for (const value of [1, 2, 3]) {
        seen.push(value)
        yield [value, value]
      }
    }

    const value = _Array.lazy(source()).flat().take(3).toArray()

    expect(value).toEqual([1, 1, 2])
    expect(seen).toEqual([1, 2])
  })
})

describe('P1: _Array sync', () => {
  it('chunk/uniq/groupBy/partition', () => {
    expect(_Array.chunk(2, [1, 2, 3, 4, 5])).toEqual([[1, 2], [3, 4], [5]])
    expect(_Array.uniq([1, 1, 2])).toEqual([1, 2])
    expect(_Array.groupBy((x: number) => (x % 2 === 0 ? 'even' : 'odd'), [1, 2, 3])).toEqual({ odd: [1, 3], even: [2] })
    expect(_Array.partition((x: number) => x > 2, [1, 2, 3])).toEqual([[3], [1, 2]])
  })

  it('zip/range/sortBy/take/drop', () => {
    expect(_Array.zip([1, 2], ['a', 'b'])).toEqual([[1, 'a'], [2, 'b']])
    expect(_Array.range(0, 3)).toEqual([0, 1, 2])
    expect(_Array.sortBy((x: number) => x, [3, 1, 2])).toEqual([1, 2, 3])
    expect(_Array.take(2, [1, 2, 3])).toEqual([1, 2])
    expect(_Array.drop(2, [1, 2, 3])).toEqual([3])
  })
})

describe('bounded async collections', () => {
  it('limits concurrency and preserves input order', async () => {
    let active = 0
    let peak = 0
    const result = await _Array.mapAsync([3, 2, 1, 0], async (value) => {
      peak = Math.max(peak, ++active)
      await new Promise((resolve) => setTimeout(resolve, value))
      active--
      return value * 2
    }, { concurrency: 2 })
    expect(result).toEqual([6, 4, 2, 0])
    expect(peak).toBe(2)
    expect(await _Array.filterAsync([1, 2, 3], async (x) => x % 2 === 1, { concurrency: 1 })).toEqual([1, 3])
  })

  it('rejects invalid limits and returns empty collections', async () => {
    for (const concurrency of [0, -1, 1.5, NaN]) {
      await expect(_Array.mapAsync([], (x) => x, { concurrency })).rejects.toThrow(RangeError)
    }
    expect(await _Array.mapAsync([], (x) => x)).toEqual([])
  })

  it('preserves thrown values and does not schedule more work after failure', async () => {
    const seen: number[] = []
    await expect(_Array.mapAsync([1, 2, 3], (x) => {
      seen.push(x)
      throw 'raw-error'
    }, { concurrency: 1 })).rejects.toBe('raw-error')
    expect(seen).toEqual([1])
  })

  it('cancels immediately, even when a callback ignores the signal', async () => {
    const controller = new AbortController()
    let seen = 0
    const result = _Array.mapAsync([1, 2, 3], async () => {
      seen++
      return await new Promise<number>(() => {})
    }, { concurrency: 1, signal: controller.signal })
    controller.abort()
    await expect(result).rejects.toHaveProperty('name', 'AbortError')
    expect(seen).toBe(1)
    await expect(_Array.mapAsync([1], () => { throw new Error('must not run') }, { signal: controller.signal })).rejects.toHaveProperty('name', 'AbortError')
  })

  it('retains sparse-array map/filter behavior', async () => {
    const values = new Array<number>(3)
    values[0] = 1
    values[2] = 3
    const result = await _Array.mapAsync(values, (x) => x * 2)
    expect(result.length).toBe(3)
    expect(1 in result).toBe(true)
    expect(result[1]).toBeUndefined()
    expect(await _Array.filterAsync(values, () => true)).toEqual([1, 3])
  })

  it('preserves native callback arguments and supplies cancellation separately', async () => {
    const values = [1, 2]
    const controller = new AbortController()
    expect(await _Array.mapAsync(values, (value, index, array, signal) => {
      expect(array).toBe(values)
      expect(signal).toBe(controller.signal)
      return value + index
    }, { signal: controller.signal })).toEqual([1, 3])
  })
})

describe('lazy iterables', () => {
  it('does no work until consumption and never over-reads take', () => {
    let calls = 0
    const values = _Array.lazy([1, 2, 3]).map((x) => { calls++; return x * 2 }).take(2)
    expect(calls).toBe(0)
    expect(values.toArray()).toEqual([2, 4])
    expect(calls).toBe(2)
    expect(values.toArray()).toEqual([2, 4])
    expect(calls).toBe(4)
    expect(_Array.lazy([1]).map(() => { throw new Error('over-read') }).take(0).toArray()).toEqual([])
  })

  it('handles infinite inputs, closes generators and composes operations', () => {
    let closed = false
    function * naturals (): Generator<number> {
      try { for (let n = 0; ; n++) yield n } finally { closed = true }
    }
    expect(_Array.lazy(naturals()).drop(2).filter((x) => x % 2 === 0).take(3).toArray()).toEqual([2, 4, 6])
    expect(closed).toBe(true)
    expect(_Array.lazy([1, 2]).flatMap((x) => [x, x]).reduce((acc, x) => acc + x, 0)).toBe(6)
    expect(() => _Array.lazy([]).take(-1)).toThrow(RangeError)
    expect(() => _Array.lazy([]).drop(NaN)).toThrow(RangeError)
  })
})

describe('_Array.head / last / compact', () => {
  it('reads the ends of a populated array', () => {
    expect(_Array.head([1, 2, 3])).toBe(1)
    expect(_Array.last([1, 2, 3])).toBe(3)
  })

  it('returns undefined for an empty array', () => {
    expect(_Array.head([])).toBeUndefined()
    expect(_Array.last([])).toBeUndefined()
  })

  it('handles single-element arrays on both ends', () => {
    expect(_Array.head(['only'])).toBe('only')
    expect(_Array.last(['only'])).toBe('only')
  })

  it('drops null and undefined but keeps other falsy values', () => {
    expect(_Array.compact([1, null, 2, undefined, 3])).toEqual([1, 2, 3])
    expect(_Array.compact([0, '', false, null, undefined])).toEqual([0, '', false])
  })

  it('narrows the element type', () => {
    const values: Array<number | null | undefined> = [1, null, 2]
    expectTypeOf(_Array.compact(values)).toEqualTypeOf<number[]>()
    expect(_Array.compact([])).toEqual([])
  })
})
