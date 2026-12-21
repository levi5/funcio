import { describe, expect, expectTypeOf, it } from 'vitest'
import { _Validation, type Infer } from '@funcio/main.js'

const v = _Validation

describe('_Validation extensions', () => {
  it('validates booleans without coercion', () => {
    expect(v.boolean().parse(false)).toBe(false)
    for (const value of [0, 'true', null, undefined]) expect(v.boolean().safeParse(value).isLeft()).toBe(true)
  })

  it('distinguishes optional and nullable, with composable wrappers', () => {
    const optional = v.string().optional()
    expect(optional.parse(undefined)).toBeUndefined()
    expect(optional.safeParse(null).isLeft()).toBe(true)
    const nullable = v.string().nullable()
    expect(nullable.parse(null)).toBeNull()
    expect(nullable.safeParse(undefined).isLeft()).toBe(true)
    expect(nullable.optional().parse(undefined)).toBeUndefined()
    expect(nullable.optional().parse(null)).toBeNull()
    expectTypeOf(optional.parse('x')).toEqualTypeOf<string | undefined>()
  })

  it('uses defaults only for undefined and validates them', () => {
    const schema = v.number().positive().default(10)
    expect(schema.parse(undefined)).toBe(10)
    expect(schema.parse(2)).toBe(2)
    expect(schema.safeParse(null).isLeft()).toBe(true)
    expect(v.number().positive().default(-1).safeParse(undefined).isLeft()).toBe(true)
    const optionalDefault = v.string().optional().default('guest')
    expect(optionalDefault.parse(undefined)).toBe('guest')
    expectTypeOf(optionalDefault.parse(undefined)).toEqualTypeOf<string>()
  })

  it('validates enums and infers literal values', () => {
    const schema = v.enum(['admin', 'user'])
    expect(schema.parse('admin')).toBe('admin')
    expect(schema.safeParse('other').isLeft()).toBe(true)
    expectTypeOf<Infer<typeof schema>>().toEqualTypeOf<'admin' | 'user'>()
  })

  it('tries union alternatives and accumulates failures', () => {
    const schema = v.union([v.string().min(2), v.number().positive()])
    expect(schema.parse('ok')).toBe('ok')
    expect(schema.parse(3)).toBe(3)
    expectTypeOf(schema.parse(3)).toEqualTypeOf<string | number>()
    expect(schema.safeParse(false).value).toHaveLength(2)
  })

  it('refines parsed values and preserves nested error paths', () => {
    let calls = 0
    const even = v.number().refine((n) => { calls++; return n % 2 === 0 }, 'Must be even')
    expect(even.safeParse('bad').isLeft()).toBe(true)
    expect(calls).toBe(0)
    const schema = v.object({ items: v.array(v.object({ count: even })) })
    expect(schema.safeParse({ items: [{ count: 3 }] }).value).toEqual([{ path: 'items.[0].count', message: 'Must be even' }])
    expect(() => schema.parse({ items: [{ count: 3 }] })).toThrow('Must be even')
    expect(even.parse(4)).toBe(4)
  })

  it('supports optional object fields, defaults and object-level refinement', () => {
    const schema = v.object({ name: v.string().optional(), active: v.boolean().default(true) })
    const input: Infer<typeof schema> = { active: true }
    expect(schema.parse({})).toEqual({ name: undefined, active: true })
    expect(schema.parse(input).active).toBe(true)
    const pair = v.object({ min: v.number(), max: v.number() }).refine((p) => p.min <= p.max, 'Invalid bounds')
    expect(pair.safeParse({ min: 3, max: 1 }).isLeft()).toBe(true)
  })
})

describe('P2: _Validation accumulates errors', () => {
  it('string/number schemas', () => {
    expect(_Validation.string().min(3).safeParse('hi').isLeft()).toBe(true)
    expect(_Validation.string().email().safeParse('a@b.co').isRight()).toBe(true)
    expect(_Validation.number().positive().safeParse(-1).isLeft()).toBe(true)
  })

  it('object schema reports all bad fields', () => {
    const schema = _Validation.object({ name: _Validation.string().min(2), age: _Validation.number().positive() })
    const res = schema.safeParse({ name: 'x', age: -1 })
    expect(res.isLeft()).toBe(true)
    if (res.isLeft()) expect((res.value as unknown[]).length).toBe(2)
    expect(schema.safeParse({ name: 'Ana', age: 30 }).isRight()).toBe(true)
  })
})

describe('extended validation', () => {
  it('transforms only valid values and reports transformation errors', () => {
    const schema = _Validation.string().min(2).transform((value) => value.length)
    expectTypeOf<Infer<typeof schema>>().toEqualTypeOf<number>()
    expect(schema.parse('abc')).toBe(3)
    expect(schema.safeParse('a').isLeft()).toBe(true)
    expect(_Validation.string().transform(() => { throw new Error('bad transform') }).safeParse('a').value).toEqual([{ path: '', message: 'bad transform' }])
  })

  it('coerces explicitly without changing normal validators', () => {
    expect(_Validation.number().safeParse('42').isLeft()).toBe(true)
    expect(_Validation.coerce.number().parse('42')).toBe(42)
    expect(_Validation.coerce.number().safeParse('no').isLeft()).toBe(true)
    expect(_Validation.coerce.number().safeParse(Symbol('x')).isLeft()).toBe(true)
    expect(_Validation.coerce.string().parse(42)).toBe('42')
    expect(_Validation.coerce.boolean().parse('false')).toBe(true)
    expect(_Validation.coerce.date().parse('2024-01-01').getUTCFullYear()).toBe(2024)
    expect(_Validation.coerce.date().safeParse('invalid').isLeft()).toBe(true)
  })

  it('validates literals, tuples, records and dates', () => {
    expect(_Validation.literal('ok').safeParse('bad').isLeft()).toBe(true)
    const tuple = _Validation.tuple([_Validation.literal('ok'), _Validation.number()])
    expectTypeOf<Infer<typeof tuple>>().toEqualTypeOf<['ok', number]>()
    expect(tuple.parse(['ok', 2])).toEqual(['ok', 2])
    expect(tuple.safeParse(['ok']).isLeft()).toBe(true)
    expect(tuple.safeParse(['bad', 'x']).value).toEqual([
      { path: '[0]', message: 'Expected literal ok' }, { path: '[1]', message: 'Expected number' }
    ])
    expect(_Validation.record(_Validation.number()).parse({ a: 1 })).toEqual({ a: 1 })
    expect(_Validation.record(_Validation.number()).safeParse({ a: 'x' }).value).toEqual([{ path: 'a', message: 'Expected number' }])
    expect(_Validation.date().safeParse(new Date(NaN)).isLeft()).toBe(true)
    const input = new Date(0)
    expect(_Validation.date().parse(input)).not.toBe(input)
  })

  it('keeps stripping as default and allows explicit strict/passthrough policies', () => {
    const schema = _Validation.object({ name: _Validation.string() })
    const input = { name: 'Ana', extra: 1 }
    expect(schema.parse(input)).toEqual({ name: 'Ana' })
    expect(schema.strict().safeParse(input).value).toEqual([{ path: 'extra', message: 'Unknown key' }])
    expect(schema.passthrough().parse(input)).toEqual(input)
    expect(schema.strict().strip().parse(input)).toEqual({ name: 'Ana' })
    expect(input.extra).toBe(1)
    expect(schema.parse(input)).toEqual({ name: 'Ana' })
  })

  it('does not let record or passthrough keys change output prototypes', () => {
    const input = JSON.parse('{"__proto__": 1}')
    const record = _Validation.record(_Validation.number()).parse(input)
    const passthrough = _Validation.object({}).passthrough().parse(input)
    for (const output of [record, passthrough]) {
      expect(Object.getPrototypeOf(output)).toBe(Object.prototype)
      expect(Object.getOwnPropertyDescriptor(output, '__proto__')).toBeDefined()
    }
  })

  it('validates asynchronous refinements and transformations through nested schemas', async () => {
    const name = _Validation.string().refineAsync(async (value) => value !== 'taken', 'Already taken')
      .transformAsync(async (value) => value.toUpperCase())
    const schema = _Validation.object({ users: _Validation.array(_Validation.object({ name })) })
    expect(await schema.parseAsync({ users: [{ name: 'ana' }] })).toEqual({ users: [{ name: 'ANA' }] })
    expect((await schema.safeParseAsync({ users: [{ name: 'taken' }, { name: 1 }] })).value).toEqual([
      { path: 'users.[0].name', message: 'Already taken' },
      { path: 'users.[1].name', message: 'Expected string' }
    ])
    expect(() => name.parse('ana')).toThrow('Async schema')
    await expect(schema.parseAsync({ users: [{ name: 'taken' }] })).rejects.toThrow('Already taken')
  })

  it('propagates async behavior through wrappers, unions, tuples and records', async () => {
    const asyncNumber = _Validation.number().transformAsync(async (x) => x * 2)
    expect(await asyncNumber.optional().parseAsync(undefined)).toBeUndefined()
    expect(await asyncNumber.nullable().parseAsync(null)).toBeNull()
    expect(await asyncNumber.optional().default(3).parseAsync(undefined)).toBe(6)
    expect(await asyncNumber.refine((x) => x > 0).transform(String).parseAsync(2)).toBe('4')
    expect(await _Validation.union([asyncNumber, _Validation.string()]).parseAsync(3)).toBe(6)
    expect(await _Validation.tuple([asyncNumber]).parseAsync([3])).toEqual([6])
    expect(await _Validation.record(asyncNumber).parseAsync({ x: 3 })).toEqual({ x: 6 })
    expect((await asyncNumber.transformAsync(async () => { throw new Error('async failure') }).safeParseAsync(1)).isLeft()).toBe(true)
  })

  it('accumulates async union issues and preserves unknown-key policies', async () => {
    const schema = _Validation.object({ name: _Validation.string().transformAsync(async (x) => x.toUpperCase()) })
    expect((await schema.strict().safeParseAsync({ name: 'ana', extra: 1 })).value).toEqual([{ path: 'extra', message: 'Unknown key' }])
    expect(await schema.passthrough().parseAsync({ name: 'ana', extra: 1 })).toEqual({ name: 'ANA', extra: 1 })
    expect((await _Validation.union([_Validation.number(), _Validation.string().refineAsync(async () => false, 'No')]).safeParseAsync(false)).value).toHaveLength(2)
    expect((await _Validation.string().refineAsync(async () => { throw new Error('network') }).safeParseAsync('ana')).value).toEqual([{ path: '', message: 'network' }])
  })
})
