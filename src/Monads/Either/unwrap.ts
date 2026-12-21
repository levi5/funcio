import { IEither } from '@funcio/@Types/index.js'

export function _unwrap<L, R> (wrapper: IEither.Either<L, R>): | L | R

export function _unwrap<L, R> (wrapper: IEither.Either<L, R>): IEither.Either<L, R> | L | R {
  if (wrapper && (wrapper.flag === IEither.EitherType.Flag_Right || wrapper.flag === IEither.EitherType.FLAG_Left)) {
    const value = wrapper.value

    if (value && (value as unknown as IEither.Either<L, R>).flag) return _unwrap(value as unknown as IEither.Either<L, R>)

    return value
  }

  return wrapper
}
