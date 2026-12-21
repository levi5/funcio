import { _match } from '@funcio/function/Match/match.js'
import { left, right } from "@funcio/Monads/Either/index.js"
import type { IEither } from "@funcio/@Types/index.js"
import { expect, describe, it } from "vitest"

describe("Match function", () => {
  it("Should return 4 when executing the _match function with an argument of 2", () => {
    const response = _match<number, number>(2)
      .with(1, (v) => v * 2)
      .with(2, (v) => v * v)
      ._(() => -1)
      .exec()
    expect(4).toBe(response)
  })

  it("Should return 'value is null' when executing the _match function with an argument of left(null)", () => {
    const parameter: IEither.Either<null, number> = left(null)
    const response: string = _match<IEither.Either<null, number>, string>(parameter)
      .with(left(null), (result) => `value is ${result.value}`)
      .with(right(2), () => 'value is 2')
      ._(():string => 'not value')
      .exec()
    expect(response).toBe('value is null');
  })

  it("Should return the default expression when no pattern matches", () => {
    const response: string = _match<number, string>(999)
      .with(200, () => 'ok')
      .with(404, () => 'not found')
      ._(() => 'unknown')
      .exec()
    expect(response).toBe('unknown');
  })

  it("Should keep the default expression when a pattern is added after it", () => {
    const response: string = _match<number, string>(999)
      ._(() => 'unknown')
      .with(200, () => 'ok')
      .exec()
    expect(response).toBe('unknown');
  })
})

describe('exhaustive matching', () => {
  it('covers literal unions and discriminated unions', () => {
    const match = (value: 'yes' | 'no'): number => _match<typeof value, number>(value)
      .with('yes', () => 1).with('no', () => 0).exhaustive()
    expect(match('yes')).toBe(1)
    expect(match('no')).toBe(0)
    type State = { kind: 'ok', value: number } | { kind: 'error', message: string }
    const render = (value: State): string => _match<State, string>(value)
      .with({ kind: 'ok' }, (state) => String(state.value))
      .with({ kind: 'error' }, (state) => state.message)
      .exhaustive()
    expect(render({ kind: 'ok', value: 4 })).toBe('4')
    expect(render({ kind: 'error', message: 'bad' })).toBe('bad')
  })

  it('supports constructors and explicit fallbacks', () => {
    expect(_match<string | number, string>(2).with(String, (x) => x).with(Number, (x) => String(x)).exhaustive()).toBe('2')
    expect(_match<number, string>(2).with(1, () => 'one')._(() => 'other').exhaustive()).toBe('other')
    expect(_match<unknown, string>(null).with({ a: 1 }, () => 'shape')._(() => 'none').exec()).toBe('none')
  })

  it('throws on an unsafe exhaustive call and preserves legacy exec fallback', () => {
    const builder = _match<number, string>(2).with(1, () => 'one')
    expect(builder.exec()).toBeNull()
    expect(() => (builder as unknown as { exhaustive: () => string }).exhaustive()).toThrow('Non-exhaustive match')
  })

  it('uses a fallback with dynamic patterns and values excluded by constructors', () => {
    const render = (pattern: string, value: string): string => _match<string, string>(value)
      .with(pattern, () => 'matched')
      ._(() => 'other')
      .exhaustive()
    expect(render('a', 'a')).toBe('matched')
    expect(render('a', 'b')).toBe('other')
    expect(_match<number, string>(NaN).with(Number, () => 'number')._(() => 'not a number').exhaustive()).toBe('not a number')
    expect(_match<{ value: number }, string>({ value: 2 }).with({ value: Number }, (item) => String(item.value)).exhaustive()).toBe('2')
  })
})

describe('_match predicates and fixed patterns', () => {
  it('_match supports predicate + fixed array matching', () => {
    const r = _match<number, string>(10)
      .with((v: number) => v > 5, () => 'big')
      ._(() => 'small')
      .exec()
    expect(r).toBe('big')
    const arr = _match<number[], string>([1, 2])
      .with([1, 2], () => 'pair')
      ._(() => 'other')
      .exec()
    expect(arr).toBe('pair')
  })
})
