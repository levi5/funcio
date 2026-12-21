# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

While the library is in `0.x`, minor versions may contain breaking changes.

## [Unreleased]

### Fixed

- **ESM consumers now get the ESM build.** `package.json` had no `exports` field, so Node
  ignored `pkg.module` and `import { _Maybe } from 'funcio'` resolved to the CommonJS output,
  with `import Funcio from 'funcio'` requiring a `.default` access in some bundlers. The
  package now declares `exports` with per-condition types (`lib/esm/main.d.ts` for `import`,
  `lib/main.d.ts` for `require`).
- **ESM type declarations resolve under `moduleResolution: node16`/`nodenext`.** `tsc-alias`
  rewrote aliased specifiers inside inferred `import("...")` types without a file extension
  (`./Object/Chainify`, `./Array/syncMethods`, `./@Types/Curry`, …), which failed to resolve
  from ESM. Both builds now run `tsc-alias --resolve-full-paths`.
- **Broken source maps are no longer published.** `files: ["lib/**/*"]` shipped ~70 `.js.map`
  files whose `sources` pointed at `src/`, which is not part of the tarball (`files` takes
  precedence over `.npmignore`, so the existing `/lib/*.map` rule never applied). Maps are now
  excluded from the package; the tarball went from 184 files to a 46.3 kB payload with none.
- `ExtractValueError` sets `name` to `'ExtractValueError'` (it reported `'Error'`, so catching
  by name never worked) and builds its message through `super()`. The message text is unchanged.

### Added

- `maybe.ap(other)` on `Just` and `Nothing`: applicative application of a function held in a
  `Maybe` to a value held in another one. `Nothing` on either side short-circuits, and a
  function returning `null`/`undefined` yields `Nothing`, exactly like `map`.
- `_Task.all(tasks, concurrency?)`: same semantics as `parallel` for a fixed tuple of tasks,
  typing each position independently instead of requiring one shared value type.
- `_Array.head`, `_Array.last` and `_Array.compact`. `head`/`last` return `undefined` for an
  empty array; `compact` drops only `null`/`undefined` and narrows the element type.
- `_memoize` results expose `.size` and `.clear()`, both non-enumerable. The cache remains
  unbounded by design and the key strategy is unchanged.
- `sideEffects: false` so bundlers can tree-shake the package.
- `engines.node: ">=22"`, matching the versions covered by CI.
- Package metadata: `repository`, `homepage`, `bugs`, `funding` and `keywords`.
- `publint` and `@arethetypeswrong/cli` run as part of `npm run test:package`, in CI, in the
  Pages deploy validation and before `npm publish`.
- npm provenance on publish (`npm publish --provenance`), using the `id-token` permission the
  workflow already requested.
- Coverage thresholds in `vitest.config.mjs`, so coverage can rise but not regress.
- Dedicated specs for `_String`, `_Number`, `identity` and `ExtractValueError`, covering edge
  cases that were untested (empty pad characters, suffix longer than `max` in `truncate`,
  negative precision in `roundTo`, inverted bounds in `randomInt`, …). Coverage: lines
  89.34% → 91.47%, branches 76.4% → 79.58%, functions 83.97% → 87.08%.

### Changed

- `Nothing.getOrElse` is typed `<U>(value: U): U` instead of shadowing the class `T`, which
  hid mismatches between the fallback type and the Maybe's type parameter. Runtime behaviour
  is unchanged.
- Comments were removed from the library sources, tests and scripts. The documentation site
  sliced those sources by text anchors, several of which pointed at comments, so the affected
  excerpt markers in `web/src/content/implementations.ts` now anchor on code.
- Test files are organised by module. `newFeatures.spec.ts`, `functionalImprovements.spec.ts`
  and `lintCleanup.spec.ts` named suites after when they were written; their suites moved to
  `either`, `maybe`, `array`, `task`, `validation`, `pipe`, `match`, `object/objectUtils` and
  the new `curry`, `fnUtils`, `string`, `number`, `helpers` and `compat` specs. `compat.spec.ts`
  keeps the cross-cutting regression guards, and the two `_String`/`_Number` smoke assertions
  were dropped as duplicates of the dedicated specs.
- Workflow messages and test names are in English.

### Removed

- `.npmignore`, which was dead configuration: `files` in `package.json` takes precedence.
- A stale `yarn.lock` that made package-manager detection pick yarn (`publint` tried to run
  `yarn pack` and crashed with `spawn yarn ENOENT`). `package-lock.json` is the single lockfile.

## [0.2.0]

See the git history for releases up to `0.2.0`.
