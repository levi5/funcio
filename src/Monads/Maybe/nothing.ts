import { type ApResult, _Maybe } from './maybe.js'
import { MaybeType } from '@funcio/@Types/index.js'
import { ExtractValueError } from '@funcio/helpers/index.js'
import { Just } from './just.js'
import { WhenBuilder } from './whenBuilder.js'

type UnwrappedMaybe<T> =
  T extends Just<infer Value>
    ? UnwrappedMaybe<Value>
    : T extends Nothing<infer Value>
      ? UnwrappedMaybe<Value>
      : T

export class Nothing<T> extends _Maybe<T> {
  public tag: MaybeType

  constructor (private readonly value: T) {
    super()

    this.tag = MaybeType.Nothing
  }

  public isNothing (): boolean {
    return true
  }

  public when<U>(predicate: boolean | ((value: T) => boolean)): WhenBuilder<T, U> {
    return new WhenBuilder(this, predicate)
  }

  public get (): Error {
    return new ExtractValueError("Can't extract the value of a Nothing.")
  }

  public getOrElse<U>(value: U): U {
    return value
  }

  public map<R>(_fn: (value: T) => R): Nothing<T> {
    return this
  }

  public flatMap<R extends _Maybe>(_fn: (value: T) => R): Nothing<T> {
    return this
  }

  public chain<R extends _Maybe>(_fn: (value: T) => R): Nothing<T> {
    return this
  }

  public ap<A>(_other: Just<A> | Nothing<A>): ApResult<T, A> {
    return this as unknown as ApResult<T, A>
  }

  public fold<R>(onNothing: () => R, _onJust: (value: T) => R): R {
    return onNothing()
  }

  public filter (_predicate: (value: T) => boolean): Nothing<T> {
    return this
  }

  public orElse<U>(other: Just<U> | Nothing<U>): Just<T | U> | Nothing<T | U> {
    return other
  }

  public tap (_fn: (value: T) => void): Nothing<T> {
    return this
  }

  public toNullable (): null | undefined {
    return this.value as null | undefined
  }

  public static of<T>(value: T): Nothing<T> {
    return new Nothing(value)
  }

  public unwrap (): UnwrappedMaybe<T> {
    const value = this.value

    return value instanceof Just || value instanceof Nothing
      ? value.unwrap() as UnwrappedMaybe<T>
      : this.value as UnwrappedMaybe<T>
  }

  public toString (): string {
    return 'Maybe.Nothing'
  }
}
