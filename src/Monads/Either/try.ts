import { left, right } from './index.js'
import type { IEither } from '@funcio/@Types/index.js'

export const asyncTry = async <T = unknown>(fn: () => Promise<T>): Promise<IEither.Either<Error, T>> => {
  try {
    const result: T = await fn()
    return right<Error, T>(result)
  } catch (error) {
    return left<Error, T>(error as Error)
  }
}

export const syncTry = <T>(fn: () => T): IEither.Either<Error, T> => {
  try {
    const result: T = fn()
    if (result instanceof Promise) {
      return left<Error, T>(new Error('Synchronous function should not return a Promise.'))
    }
    return right<Error, T>(result)
  } catch (error) {
    return left<Error, T>(error as Error)
  }
}

export const _try = {
  sync: syncTry,
  async: asyncTry
}
