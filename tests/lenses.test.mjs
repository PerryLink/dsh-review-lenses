import assert from 'node:assert/strict'
import test from 'node:test'
import { apply, classifySecrets, classifySql, makeLenses } from '../index.js'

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
})

test('apply registers both lenses when forgePanel exists', () => {
  const registered = []
  const ctx = {
    get(name) {
      return name === 'forgePanel' ? { registerLens(lens) { registered.push(lens); return () => {} } } : undefined
    },
    effect(fn) { fn() },
    logger() { return { info() {} } },
  }
  apply(ctx)
  assert.deepEqual(registered.map((lens) => lens.id), ['sql-migration', 'secret-leak'])
})

test('apply stays inactive without forgePanel', () => {
  const ctx = { get() { return undefined }, effect() { throw new Error('should not run') }, logger() { return { info() {} } } }
  apply(ctx)
})
