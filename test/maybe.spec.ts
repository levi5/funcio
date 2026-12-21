import { expect, describe, it } from "vitest"
import { _Either } from "@funcio/main.js"
import { _Maybe } from "@funcio/Monads/Maybe/index.js"

describe("Maybe Monad", () => {
  it("Should check if the returned value is a 'Just' container", async () => {
    const container = _Maybe.of({ status: true })
    expect(container.isJust()).toBeTruthy()
  })

  it("Should return 'Nothing' when mapping over an undefined value", async () => {
    const container = _Maybe.of<{ status: boolean; error: Error | null }>({ status: true, error: null })
      .map(data => data.error)
      .map(error => error instanceof Error ? error.message : undefined)
      .map(message => message);

    expect(container.isNothing()).toBeTruthy();
  });

  it("Should check if the returned value is a 'Nothing' container", async () => {
    const container = _Maybe.of(null)
    expect(container.isNothing()).toBeTruthy()
  })

  it("Should apply the addTwo function to the value 3 and it will return the final value 5", async () => {
    const addTwo = (value: number,) => value + 2
    const value = _Maybe.of(3).map(addTwo).getOrElse(3)
    expect(value).toBe(5)
  })

  it("Should add two to the value inside a Maybe object and unwrap it", () => {
    const addTwo = (value: number,) => value + 2
    const value = _Maybe.of(_Maybe.of(3).map(addTwo)).unwrap()
    expect(value).toBe(5)
  })

  it("Should return Nothing when the mapped value is null", () => {
    const value = _Maybe.of({ error: null })
      .map(data => data.error)

    expect(value.isNothing()).toBeTruthy()
  })

  it("Should flatMap a Just value", () => {
    const value = _Maybe.of(3)
      .flatMap(value => _Maybe.of(value + 4))
      .getOrElse(0)

    expect(value).toBe(7)
  })

  it("Should not flatMap a Nothing value", () => {
    const value = _Maybe.of(null)
      .flatMap(value => _Maybe.of(value))
      .getOrElse("fallback")

    expect(value).toBe("fallback")
  })

  it("Should use chain as an alias for flatMap", () => {
    const value = _Maybe.of(3)
      .chain(value => _Maybe.of(value * 2))
      .getOrElse(0)

    expect(value).toBe(6)
  })
})

describe("Maybe Fluent Conditional (.when().then().else())", () => {
  it("executes then branch when predicate is true (boolean)", () => {
    const result = _Maybe.of(5)
      .when(true)
      .then(x => x * 2)
      .else(x => x)
      .getOrElse(0)
    expect(result).toBe(10)
  })

  it("executes else branch when predicate is false (boolean)", () => {
    const result = _Maybe.of(5)
      .when(false)
      .then(x => x * 2)
      .else(x => x)
      .getOrElse(0)
    expect(result).toBe(5)
  })

  it("executes then branch when predicate function returns true", () => {
    const result = _Maybe.of(5)
      .when(x => x > 3)
      .then(x => x * 2)
      .else(x => x)
      .getOrElse(0)
    expect(result).toBe(10)
  })

  it("executes else branch when predicate function returns false", () => {
    const result = _Maybe.of(2)
      .when(x => x > 3)
      .then(x => x * 2)
      .else(x => x)
      .getOrElse(0)
    expect(result).toBe(2)
  })

  it("executes else branch for Nothing", () => {
    const result = _Maybe.of(null)
      .when(true)
      .then(x => (x ?? 0) * 2)
      .else(() => 99)
      .getOrElse(0)
    expect(result).toBe(99)
  })

  it("executes else branch for Nothing with predicate function", () => {
    const result = _Maybe.of(null)
      .when(x => x !== null && x > 3)
      .then(x => (x ?? 0) * 2)
      .else(() => 99)
      .getOrElse(0)
    expect(result).toBe(99)
  })

  it("supports toMaybe() for re-wrapping to Maybe", () => {
    const maybe = _Maybe.of(5)
      .when(true)
      .then(x => x * 2)
      .else(x => x)
      .toMaybe()
    expect(maybe.isJust()).toBe(true)
    expect(maybe.getOrElse(0)).toBe(10)
  })

  it("toMaybe() returns Nothing when else returns null/undefined", () => {
    const maybe = _Maybe.of(5)
      .when(false)
      .then(x => x * 2)
      .else(() => null)
      .toMaybe()
    expect(maybe.isNothing()).toBe(true)
  })

  it("works with array filter use case", () => {
    const files = [{ path: 'a.ts' }, { path: 'b.ts' }]
    const scope = 'file'

    const result = _Maybe.of(files)
      .when(scope === 'file')
      .then(f => f.filter(file => file.path.endsWith('.ts')))
      .else(f => f)
      .getOrElse([])

    expect(result).toHaveLength(2)
  })

  it("works with array filter use case - else branch", () => {
    const files = [{ path: 'a.ts' }, { path: 'b.ts' }]
    const scope: string = 'folder'

    const result = _Maybe.of(files)
      .when(scope === 'file')
      .then(f => f.filter(file => file.path.endsWith('.ts')))
      .else(f => f)
      .getOrElse([])

    expect(result).toHaveLength(2)
  })

  it("supports map chaining after when", () => {
    const result = _Maybe.of(5)
      .when(true)
      .then(x => x * 2)
      .else(x => x)
      .map(x => x + 1)
      .getOrElse(0)
    expect(result).toBe(11)
  })

  it("supports flatMap chaining after when", () => {
    const result = _Maybe.of(5)
      .when(true)
      .then(x => x * 2)
      .else(x => x)
      .flatMap(x => _Maybe.of(x + 1))
      .getOrElse(0)
    expect(result).toBe(11)
  })

  it("supports chain alias after when", () => {
    const result = _Maybe.of(5)
      .when(true)
      .then(x => x * 2)
      .else(x => x)
      .chain(x => _Maybe.of(x + 1))
      .getOrElse(0)
    expect(result).toBe(11)
  })

  it("toMaybe() avoids double wrapping when then/else return Maybe", () => {
    const maybe = _Maybe.of(5)
      .when(true)
      .then(x => _Maybe.of(x * 2))
      .else(x => _Maybe.of(x))
      .toMaybe()
    expect(maybe.isJust()).toBe(true)
    expect(maybe.getOrElse(0)).toBe(10)
  })
})

describe('P0: Maybe extensions', () => {
  it('fold handles Just/Nothing', () => {
    expect(_Maybe.of(5).fold(() => 'none', (v) => `just${v}`)).toBe('just5')
    expect(_Maybe.of(null).fold(() => 'none', () => 'just')).toBe('none')
  })

  it('filter keeps or drops Just', () => {
    expect(_Maybe.of(10).filter((v) => v > 5).isJust()).toBe(true)
    expect(_Maybe.of(2).filter((v) => v > 5).isNothing()).toBe(true)
  })

  it('orElse falls back on Nothing', () => {
    expect(_Maybe.of(null).orElse(_Maybe.of(9)).getOrElse(0)).toBe(9)
    expect(_Maybe.of(1).orElse(_Maybe.of(9)).getOrElse(0)).toBe(1)
  })

  it('tap preserves value', () => {
    let seen = 0
    const r = _Maybe.of(4).tap((v) => { seen = v }).getOrElse(0)
    expect(r).toBe(4)
    expect(seen).toBe(4)
  })
})

describe('Maybe / Either interoperability', () => {
  it('converts both branches without changing historical nullable handling', () => {
    expect(_Maybe.of(0).toEither('empty').getOrThrow()).toBe(0)
    expect(_Maybe.of(null).toEither('empty').value).toBe('empty')
    expect(_Either.toMaybe(_Either.right<string, number>(3)).getOrElse(0)).toBe(3)
    expect(_Either.toMaybe(_Either.left<string, number>('bad')).isNothing()).toBe(true)

    expect(_Either.toMaybe(_Either.right(null)).isJust()).toBe(true)
    expect(_Maybe.fromNullable(0)).toBe(true)
  })

  it('sequences empty/nonempty lists and short-circuits traversal', () => {
    expect(_Maybe.sequence<number>([]).getOrElse([])).toEqual([])
    expect(_Maybe.sequence([_Maybe.of(1), _Maybe.of(2)]).getOrElse([])).toEqual([1, 2])
    expect(_Maybe.sequence([_Maybe.of(1), _Maybe.nothing<number>(0)]).isNothing()).toBe(true)
    const seen: number[] = []
    const result = _Maybe.traverse([1, 2, 3], (value) => {
      seen.push(value)
      return value === 2 ? _Maybe.nothing<number>(0) : _Maybe.just(value * 2)
    })
    expect(result.isNothing()).toBe(true)
    expect(seen).toEqual([1, 2])
    expect(_Maybe.traverse([1, 2], (x) => _Maybe.just(x * 2)).getOrElse([])).toEqual([2, 4])
  })
})

describe('Maybe.ap', () => {
  it('applies a wrapped function to a wrapped value', () => {
    const double = _Maybe.of((n: number) => n * 2)
    expect(double.ap(_Maybe.of(21)).getOrElse(0)).toBe(42)
  })

  it('stays Nothing when the argument is absent', () => {
    const double = _Maybe.of((n: number) => n * 2)
    const absentNumber = _Maybe.nothing<number>(undefined as unknown as number)
    expect(double.ap(absentNumber).isNothing()).toBe(true)
  })

  it('stays Nothing when the function is absent', () => {
    const absent = _Maybe.nothing<(n: number) => number>(undefined as unknown as (n: number) => number)
    expect(absent.ap(_Maybe.of(21)).isNothing()).toBe(true)
  })

  it('follows map semantics when the function returns null', () => {
    const toNull = _Maybe.of((_n: number) => null)
    expect(toNull.ap(_Maybe.of(1)).isNothing()).toBe(true)
  })

  it('supports curried application across several arguments', () => {
    const add = _Maybe.of((a: number) => (b: number) => a + b)
    const partial = add.ap(_Maybe.of(2))
    expect(partial.ap(_Maybe.of(3)).getOrElse(0)).toBe(5)
  })
})
