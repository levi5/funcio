import { filterAsync, forEachAsync, mapAsync } from './asyncMethods.js'
import {
  chunk,
  compact,
  drop,
  flat,
  flatMap,
  groupBy,
  head,
  last,
  partition,
  range,
  sortBy,
  take,
  uniq,
  uniqBy,
  zip,
  zipWith
} from './syncMethods.js'
import { lazy } from './lazy.js'

const reduceAsync = async <T, R>(array: T[], fn: (acc: R, value: T) => Promise<R> | R, initial: R): Promise<R> => {
  let acc = initial
  for (const item of array) acc = await fn(acc, item)
  return acc
}

export const _Array = {
  lazy,
  forEachAsync,
  mapAsync,
  filterAsync,
  reduceAsync,
  chunk,
  head,
  last,
  compact,
  uniq,
  uniqBy,
  groupBy,
  partition,
  zip,
  zipWith,
  range,
  sortBy,
  take,
  drop,
  flat,
  flatMap
}
