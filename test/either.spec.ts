import { expect, describe, it } from "vitest"
import { _Either } from "@funcio/main.js"
import { _unwrap, left, right } from "@funcio/Monads/Either/index.js"
import type { IEither } from "@funcio/@Types/index.js"

const fakeData = () => ({
  status: "success"
})

const makeSut = () => {
  const sut = (condition: boolean, value: object): IEither.Either<null, object> => {
    if (condition) return right(value)
    return left(null)
  }
  return {
    sut,
  }
}

describe("Either monad", () => {
  it("Should return a 'Right' type in case of success", () => {
    const { sut } = makeSut()
    const box = sut(true, fakeData())
    expect(box.isRight()).toBeTruthy()
  })

  it("Should return the value corresponding to the success case.", () => {
    const { sut } = makeSut()
    const box = sut(true, fakeData())
    expect(box.value).toStrictEqual(fakeData())
  })

  it("Should return a 'Left' type in case of error", () => {
    const { sut } = makeSut()
    const box = sut(false, fakeData())
    expect(box.isLeft()).toBeTruthy()
  })

  it("Should return the value corresponding to the error case.", () => {
    const { sut } = makeSut()
    const box = sut(false, fakeData())
    expect(box.value).toBe(null)
  })

  it("Should unwrap the value and return the correct data when input is true", () => {
    const { sut } = makeSut()

    const wrapper = right<null, object>(sut(true, fakeData()))
    const value = _unwrap<null, object>(wrapper)
    expect(value).toStrictEqual(fakeData())
  })

  it("Should map the value inside a Right", () => {
    const value = right<string, number>(2)
      .map(value => value * 3)
      .getOrElse(0)

    expect(value).toBe(6)
  })

  it("Should not map the value inside a Left", () => {
    const value = left<string, number>("Invalid value")
      .map(value => value * 3)
      .getOrElse(0)

    expect(value).toBe(0)
  })

  it("Should map the error inside a Left", () => {
    const value = left<string, number>("Invalid value")
      .mapLeft(error => `Error: ${error}`)

    expect(value.value).toBe("Error: Invalid value")
  })

  it("Should flatMap the value inside a Right", () => {
    const value = right<string, number>(2)
      .flatMap(value => right<string, number>(value * 4))
      .getOrElse(0)

    expect(value).toBe(8)
  })

  it("Should not flatMap the value inside a Left", () => {
    const value = left<string, number>("Invalid value")
      .flatMap(value => right<string, number>(value * 4))
      .getOrElse(0)

    expect(value).toBe(0)
  })
})

describe('P0: Either extensions', () => {
  it('bimap maps Right side', () => {
    const r = _Either.right<string, number>(10).bimap((e) => `E:${e}`, (v) => v * 2)
    expect(r.getOrElse(0)).toBe(20)
  })

  it('bimap maps Left side', () => {
    const l = _Either.left<string, number>('oops').bimap((e) => `E:${e}`, (v) => v * 2)
    expect(l.match({ left: (e) => e, right: (v) => String(v) })).toBe('E:oops')
  })

  it('fold handles both sides', () => {
    expect(_Either.right<string, number>(5).fold(() => 'L', (v) => `R${v}`)).toBe('R5')
    expect(_Either.left<string, number>('x').fold(() => 'L', (v) => `R${v}`)).toBe('L')
  })

  it('orElse recovers from Left', () => {
    const r = _Either.left<string, number>('bad').orElse(() => _Either.right<string, number>(42))
    expect(r.getOrElse(0)).toBe(42)
  })

  it('getOrThrow returns Right and throws Left', () => {
    expect(_Either.right<string, number>(7).getOrThrow()).toBe(7)
    expect(() => _Either.left<string, number>('boom').getOrThrow()).toThrow()
  })

  it('tap runs side effect on Right only', () => {
    let seen = 0
    _Either.right<string, number>(3).tap((v) => { seen = v })
    expect(seen).toBe(3)
    _Either.left<string, number>('e').tap(() => { seen = 99 })
    expect(seen).toBe(3)
  })

  it('fromNullable wraps null/undefined as Left', () => {
    expect(_Either.fromNullable(null, 'empty').isLeft()).toBe(true)
    expect(_Either.fromNullable(5, 'empty').getOrElse(0)).toBe(5)
  })

  it('sequence short-circuits on first Left', () => {
    const ok = _Either.sequence([_Either.right<string, number>(1), _Either.right<string, number>(2)])
    expect(ok.getOrElse([])).toEqual([1, 2])
    const ko = _Either.sequence([_Either.right<string, number>(1), _Either.left<string, number>('bad')])
    expect(ko.isLeft()).toBe(true)
  })

  it('combine merges two Eithers', () => {
    const r = _Either.combine(_Either.right<string, number>(2), _Either.right<string, number>(3), (a, b) => a + b)
    expect(r.getOrElse(0)).toBe(5)
  })
})
