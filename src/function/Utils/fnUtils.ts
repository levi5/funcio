export const _tap = <T>(fn: (value: T) => void): ((value: T) => T) => {
  return (value: T) => {
    fn(value)
    return value
  }
}

export const _once = <P extends unknown[], R>(fn: (...args: P) => R): ((...args: P) => R) => {
  let called = false
  let result: R
  return (...args: P): R => {
    if (!called) {
      called = true
      result = fn(...args)
    }
    return result
  }
}

export interface Memoized<P extends unknown[], R> {
  (...args: P): R
  readonly size: number
  clear: () => void
}

export const _memoize = <P extends unknown[], R>(
  fn: (...args: P) => R,
  resolver?: (...args: P) => string
): Memoized<P, R> => {
  const cache = new Map<string, R>()
  const memoized = (...args: P): R => {
    const key = resolver ? resolver(...args) : JSON.stringify(args)
    if (cache.has(key)) return cache.get(key) as R
    const result = fn(...args)
    cache.set(key, result)
    return result
  }
  return Object.defineProperties(memoized, {
    size: { get: () => cache.size, enumerable: false },
    clear: { value: () => { cache.clear() }, enumerable: false }
  }) as Memoized<P, R>
}

export const _flip = <A, B, R>(fn: (a: A, b: B) => R): ((b: B, a: A) => R) => {
  return (b: B, a: A) => fn(a, b)
}
