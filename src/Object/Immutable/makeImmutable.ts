import { $copy } from './copy.js'
import { $isObject } from '@funcio/Object/common.js'

export const deepFreeze = <T extends object, K extends keyof T>(object: T): T => {
  if ($isObject(object) && !Object.isFrozen(object)) {
    const keys: K[] = Object.keys(object) as K[]
    keys.forEach((key: K) => {
      deepFreeze(object[key] as T)
    })
    Object.freeze(object)
  }
  return object
}

const makeImmutable = <T extends object>(object: T): T => {
  const objectClone = $copy(object)
  return deepFreeze(objectClone)
}

export default makeImmutable
