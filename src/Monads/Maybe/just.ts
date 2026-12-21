import { type ApResult, _Maybe } from './maybe.js'
import { MaybeType } from '@funcio/@Types/index.js'
import { Nothing } from './nothing.js'
import { WhenBuilder } from './whenBuilder.js'

type UnwrappedMaybe<T> =
  T extends Just<infer Value>
    ? UnwrappedMaybe<Value>
    : T extends Nothing<infer Value>
      ? UnwrappedMaybe<Value>
      : T

export class Just<T> extends _Maybe<T> {
  public tag: MaybeType

  constructor (private readonly value: T) {
    super()

    this.tag = MaybeType.Just
  }

  public isJust (): boolean {
    return true
  }

  public when<U>(predicate: boolean | ((value: T) => boolean)): WhenBuilder<T, U> {
    return new WhenBuilder(this, predicate)
  }

  public get (): T {
    return this.value
  }

  public getOrElse<R>(value: R): T | R {
    if (this.isNothing()) return value
    return this.value
  }

  public map<R>(fn: (value: T) => R): Just<R> | Nothing<R> {
    const value = fn(this.value)

    return _Maybe.fromNullable(value)
      ? Just.of(value)
      : Nothing.of(value)
  }

  public flatMap<R extends _Maybe>(fn: (value: T) => R): R {
    return fn(this.value)
  }

  public chain<R extends _Maybe>(fn: (value: T) => R): R {
    return this.flatMap(fn)
  }

  public ap<A>(other: Just<A> | Nothing<A>): ApResult<T, A> {
    if (other.isNothing()) return Nothing.of(undefined) as ApResult<T, A>
    const fn = this.value as unknown as (value: A) => unknown
    const result = fn((other as Just<A>).get())

    return (_Maybe.fromNullable(result) ? Just.of(result) : Nothing.of(result)) as ApResult<T, A>
  }

  public fold<R>(_onNothing: () => R, onJust: (value: T) => R): R {
    return onJust(this.value)
  }

  public filter (predicate: (value: T) => boolean): Just<T> | Nothing<T> {
    return predicate(this.value) ? this : Nothing.of(this.value)
  }

  public orElse<U>(_other: Just<U> | Nothing<U>): Just<T> {
    return this
  }

  public tap (fn: (value: T) => void): Just<T> {
    fn(this.value)
    return this
  }

  public toNullable (): T {
    return this.value
  }

  public static of<T>(value: T): Just<T> {
    return new Just(value)
  }

  public unwrap (): UnwrappedMaybe<T> {
    const value = this.value

    return value instanceof Just || value instanceof Nothing
      ? value.unwrap() as UnwrappedMaybe<T>
      : this.value as UnwrappedMaybe<T>
  }

  public toString (): string {
    return `Maybe.Just(${this.value})`
  }
}
