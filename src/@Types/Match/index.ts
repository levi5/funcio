export namespace PatternMatching {
  export type WildcardArgs<R> = () => R

  export type MatchingFunction<T, R> = (_: T) => R

  export type Pattern<T> =
    (T extends number ? T | NumberConstructor :
      T extends string ? T | StringConstructor :
        T extends boolean ? T | BooleanConstructor :
          T extends symbol ? T | SymbolConstructor :
            T extends Array<infer E> ? T | Array<Pattern<E>> :
              { [k in keyof T]?: Pattern<T[k]> })
    | ((value: T) => boolean)

  export type CustomExtract<T, R> = R extends T
    ? R
    : T extends R ? T : never

  export type InvertedPattern<S> =
    S extends NumberConstructor ? number :
      S extends StringConstructor ? string :
        S extends BooleanConstructor ? boolean :
          S extends SymbolConstructor ? symbol :
            S extends (value: infer V) => boolean ? V :
              S extends Array<infer SS> ? Array<InvertedPattern<SS>> :
                  { [k in keyof S]: InvertedPattern<S[k]> }
}
