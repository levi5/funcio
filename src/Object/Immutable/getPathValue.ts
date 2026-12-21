import { _curry } from '@funcio/function/Curry/curry.js'
import { _match } from '@funcio/function/Match/match.js'
import { $copy } from './copy.js'
import type { OBJ } from '@funcio/Object/common.js'

const processKey = _curry(<O extends OBJ, K extends keyof OBJ>(keysToFollow: Array<string | number | symbol>, obj: O, key: K): unknown => {
  return keysToFollow.length > 1
    ? getPathValue(keysToFollow.slice(1), obj[key])
    : $copy(obj[key])
})

const checkAndProcessKey = <O extends OBJ>(keysToFollow: Array<string | number | symbol>, obj: O, currentKey: string | number | symbol): unknown => {
  if (obj && typeof obj === 'object') {
    const keyExists = currentKey in obj || (typeof currentKey === 'symbol' && Object.getOwnPropertySymbols(obj).includes(currentKey))
    return keyExists ? processKey(keysToFollow)(obj)(currentKey) : undefined
  }
  return undefined
}

export const getPathValue = (keysToFollow: Array<string | number | symbol>, obj: unknown): unknown => {
  if (obj === null || typeof obj !== 'object') return undefined
  const currentKey = keysToFollow[0]
  const keyType = typeof currentKey

  return _match(keyType)
    .with('symbol', () => checkAndProcessKey(keysToFollow, obj as OBJ, currentKey))
    .with('number', () => checkAndProcessKey(keysToFollow, obj as OBJ, currentKey))
    .with('string', () => checkAndProcessKey(keysToFollow, obj as OBJ, currentKey))
    ._(() => undefined)
    .exec()
}
