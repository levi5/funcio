import { IEither, type Match } from '@funcio/@Types/index.js'

const Right = <L, R>(value: R): IEither.TRight<L, R> => {
  return {
    flag: IEither.EitherType.Flag_Right,
    value,

    isLeft (): boolean {
      return false
    },

    isRight (): boolean {
      return true
    },
    match<T>(handlers: Match<L, R, T>): T {
      return handlers.right(this.value)
    },
    map<NR> (fn: (value: R) => NR): IEither.TRight<L, NR> {
      return Right<L, NR>(fn(this.value))
    },
    mapLeft<NL> (_fn: (value: L) => NL): IEither.TRight<NL, R> {
      return Right<NL, R>(this.value)
    },
    flatMap<NR> (fn: (value: R) => IEither.Either<L, NR>): IEither.Either<L, NR> {
      return fn(this.value)
    },
    getOrElse<DefaultValue> (_defaultValue: DefaultValue): R | DefaultValue {
      return this.value
    },
    bimap<NL, NR> (_mapLeftFn: (value: L) => NL, mapRightFn: (value: R) => NR): IEither.TRight<NL, NR> {
      return Right<NL, NR>(mapRightFn(this.value))
    },
    fold<T> (_onLeft: (value: L) => T, onRight: (value: R) => T): T {
      return onRight(this.value)
    },
    orElse<NL> (_fn: (value: L) => IEither.Either<NL, R>): IEither.Either<NL, R> {
      return Right<NL, R>(this.value)
    },
    tap (fn: (value: R) => void): IEither.TRight<L, R> {
      fn(this.value)
      return Right<L, R>(this.value)
    },
    getOrThrow (): R {
      return this.value
    }
  }
}

export const right = <L, R>(value: R): IEither.TRight<L, R> => {
  return Right<L, R>(value)
}
