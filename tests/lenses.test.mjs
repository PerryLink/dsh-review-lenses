import assert from 'node:assert/strict'
import test from 'node:test'
import { apply, classifyApiBreaking, classifyIac, classifySecrets, classifySql, exportedNames, makeLenses } from '../index.js'

test('classifySql finds destructive statements and merges lines', () => {
  const text = 'SELECT 1;\nDROP TABLE users;\nALTER TABLE t DROP COLUMN c;\nSELECT 2;\n'
  const ranges = classifySql(text)
  assert.deepEqual(ranges, [{ startLine: 2, endLine: 3, reason: 'destructive DDL' }])
})

test('classifySql flags DELETE without WHERE but not with WHERE', () => {
  assert.equal(classifySql('DELETE FROM users;').length, 1)
  assert.equal(classifySql('DELETE FROM users WHERE id = 1;').length, 0)
})

test('classifySecrets finds common token shapes', () => {
  const text = 'const key = "AKIAIOSFODNN7EXAMPLE"\nconst gh = "ghp_abcdefghijklmnopqrstuvwxyz0123456789"\n'
  const ranges = classifySecrets(text)
  assert.deepEqual(ranges, [{ startLine: 1, endLine: 2, reason: 'possible secret' }])
})

test('lens filters files and returns new-side ranges', async () => {
  const lens = makeLenses()[0]
  const result = await lens.classify(
    {
      files: [{ path: 'migrations/001.sql' }, { path: 'README.md' }],
      async text(_side, path) {
        return path.endsWith('.sql') ? 'DROP TABLE users;\n' : '# readme\n'
      },
    },
    new AbortController().signal,
  )
  assert.deepEqual(Object.keys(result.files), ['migrations/001.sql'])
  assert.deepEqual(result.files, {
    'migrations/001.sql': { ranges: { old: [], new: [{ start: 1, end: 1 }] } },
  })
})

test('lens results use the DSH ForgeLineRange start/end fields', async () => {
  const lens = makeLenses()[0]
  const result = await lens.classify(
    {
      files: [{ path: 'migrations/002.sql' }],
      async text() {
        return 'SELECT 1;\nDROP TABLE a;\nALTER TABLE b DROP COLUMN c;\n'
      },
    },
    new AbortController().signal,
  )
  assert.deepEqual(result.files, {
    'migrations/002.sql': { ranges: { old: [], new: [{ start: 2, end: 3 }] } },
  })
})

test('apply registers all lenses when forgePanel exists', () => {
  const registered = []
  const ctx = {
    get(name) {
      return name === 'forgePanel' ? { registerLens(lens) { registered.push(lens); return () => {} } } : undefined
    },
    effect(fn) { fn() },
    logger() { return { info() {} } },
  }
  apply(ctx)
  assert.deepEqual(registered.map((lens) => lens.id), ['sql-migration', 'secret-leak', 'iac-risk', 'api-breaking'])
})

test('apply stays inactive without forgePanel', () => {
  const ctx = { get() { return undefined }, effect() { throw new Error('should not run') }, logger() { return { info() {} } } }
  apply(ctx)
})

test('exportedNames reads declarations and export lists', () => {
  const names = exportedNames('export function a() {}\nexport const b = 1\nexport { c, d as e }\n')
  assert.deepEqual([...names.keys()].sort(), ['a', 'b', 'c', 'e'])
})

test('exportedNames handles single-entry export lists and aliases', () => {
  const names = exportedNames('export { only }\nexport { default as renamed }\n')
  assert.deepEqual([...names.keys()].sort(), ['only', 'renamed'])
  assert.deepEqual(classifyApiBreaking('export { only }\n', ''), [{ startLine: 1, endLine: 1, reason: 'export removed' }])
})

test('apply registers lenses when forgePanel arrives after apply', () => {
  const registered = []
  let lateCallback
  const ctx = {
    get() { return undefined },
    inject(deps, callback) {
      assert.deepEqual(deps, ['forgePanel'])
      lateCallback = callback
    },
    effect(fn) { fn() },
    logger() { return { info() {} } },
  }
  apply(ctx)
  assert.equal(typeof lateCallback, 'function')
  const panel = { registerLens(lens) { registered.push(lens); return () => {} } }
  lateCallback({
    get(name) { return name === 'forgePanel' ? panel : undefined },
    effect(fn) { fn() },
  })
  assert.deepEqual(registered.map((lens) => lens.id), ['sql-migration', 'secret-leak', 'iac-risk', 'api-breaking'])
})

test('classifyApiBreaking reports removed exports only', () => {
  assert.deepEqual(classifyApiBreaking('export function a() {}\nexport const b = 1\n', 'export function a() {}\n'), [
    { startLine: 2, endLine: 2, reason: 'export removed' },
  ])
  assert.deepEqual(classifyApiBreaking('export const a = 1\n', 'export const a = 2\n'), [])
})

test('api-breaking lens keeps a file whose export disappeared', async () => {
  const lens = makeLenses().find((item) => item.id === 'api-breaking')
  const result = await lens.classify(
    {
      files: [{ path: 'src/index.ts' }, { path: 'src/stable.ts' }],
      async text(side, path) {
        if (path.endsWith('stable.ts')) return 'export const stable = 1\n'
        return side === 'old' ? 'export function gone() {}\nexport const kept = 1\n' : 'export const kept = 1\n'
      },
    },
    new AbortController().signal,
  )
  assert.deepEqual(Object.keys(result.files), ['src/index.ts'])
  assert.deepEqual(result.files, {
    'src/index.ts': { ranges: { old: [{ start: 1, end: 1 }], new: [{ start: 1, end: 1 }] } },
  })
})

test('classifyIac finds privileged, latest and world-open declarations', () => {
  const text = [
    'securityContext:',
    '  privileged: true',
    '',
    'image: ghcr.io/acme/app:latest',
    '',
    'cidr_blocks = ["0.0.0.0/0"]',
    '',
    'acl = "public-read"',
  ].join('\n')
  const reasons = classifyIac(text).map((range) => range.reason)
  assert.deepEqual(reasons, ['privileged container', 'mutable latest tag', 'world-open CIDR', 'public bucket ACL'])
})
