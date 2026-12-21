import { describe, expect, it } from 'vitest'
import { _String } from '@funcio/main.js'

describe('_String.capitalize / uncapitalize', () => {
  it('capitalizes the first character', () => {
    expect(_String.capitalize('hello')).toBe('Hello')
    expect(_String.capitalize('Hello')).toBe('Hello')
  })

  it('uncapitalizes the first character', () => {
    expect(_String.uncapitalize('Hello')).toBe('hello')
    expect(_String.uncapitalize('hello')).toBe('hello')
  })

  it('returns the empty string untouched', () => {
    expect(_String.capitalize('')).toBe('')
    expect(_String.uncapitalize('')).toBe('')
  })
})

describe('_String.truncate', () => {
  it('keeps strings shorter than or equal to max', () => {
    expect(_String.truncate(10, '...', 'hi')).toBe('hi')
    expect(_String.truncate(5, '...', 'hello')).toBe('hello')
  })

  it('truncates leaving room for the suffix', () => {
    expect(_String.truncate(5, '...', 'hello world')).toBe('he...')
  })

  it('never slices below zero when the suffix is longer than max', () => {
    expect(_String.truncate(2, '...', 'hello world')).toBe('...')
  })

  it('accepts an empty suffix', () => {
    expect(_String.truncate(3, '', 'hello')).toBe('hel')
  })
})

describe('_String.slugify', () => {
  it('strips accents, symbols and collapses separators', () => {
    expect(_String.slugify('  Café & Bar 42!! ')).toBe('cafe-bar-42')
  })

  it('drops characters outside the allowed set', () => {
    expect(_String.slugify('a__b')).toBe('ab')
  })

  it('collapses repeated hyphens', () => {
    expect(_String.slugify('a---b')).toBe('a-b')
  })

  it('returns an empty string when nothing survives', () => {
    expect(_String.slugify('!!!')).toBe('')
  })
})

describe('_String case converters', () => {
  it('camel-cases separators, trailing separators and PascalCase', () => {
    expect(_String.toCamelCase('hello-world')).toBe('helloWorld')
    expect(_String.toCamelCase('hello-world-')).toBe('helloWorld')
    expect(_String.toCamelCase('  Hello   World ')).toBe('helloWorld')
    expect(_String.toCamelCase('HelloWorld')).toBe('helloWorld')
  })

  it('snake-cases camelCase, spaces and hyphens', () => {
    expect(_String.toSnakeCase('helloWorld')).toBe('hello_world')
    expect(_String.toSnakeCase('fooBar baz-qux')).toBe('foo_bar_baz_qux')
  })

  it('kebab-cases through the snake-case pipeline', () => {
    expect(_String.toKebabCase('fooBar baz_qux')).toBe('foo-bar-baz-qux')
  })
})

describe('_String.padLeft / padRight', () => {
  it('pads to the requested length', () => {
    expect(_String.padLeft(5, '0', 'ab')).toBe('000ab')
    expect(_String.padRight(5, '0', 'ab')).toBe('ab000')
  })

  it('falls back to a space when the pad char is empty', () => {
    expect(_String.padLeft(4, '', 'ab')).toBe('  ab')
    expect(_String.padRight(4, '', 'ab')).toBe('ab  ')
  })

  it('uses only the first character of a multi-char pad', () => {
    expect(_String.padLeft(5, 'xy', 'ab')).toBe('xxxab')
    expect(_String.padRight(5, 'xy', 'ab')).toBe('abxxx')
  })

  it('returns the string untouched when it already reaches the length', () => {
    expect(_String.padLeft(1, '0', 'abc')).toBe('abc')
    expect(_String.padRight(3, '0', 'abc')).toBe('abc')
  })
})
