import type { FN } from '@funcio/@Types/common.js'

export const _compose = (...fns: FN[]): ((input: unknown) => unknown) => {
  return (input: unknown) => fns.reduceRight((acc, fn) => Reflect.apply(fn, undefined, [acc]) as unknown, input)
}

export const _pipeFn = (...fns: FN[]): ((input: unknown) => unknown) => {
  return (input: unknown) => fns.reduce((acc, fn) => Reflect.apply(fn, undefined, [acc]) as unknown, input)
}
