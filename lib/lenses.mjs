/** Merge overlapping 1-based line ranges. */
export function mergeRanges(ranges) {
  const sorted = [...ranges].sort((a, b) => a.startLine - b.startLine || a.endLine - b.endLine)
  const merged = []
  for (const range of sorted) {
    const last = merged.at(-1)
    if (last && range.startLine <= last.endLine + 1) last.endLine = Math.max(last.endLine, range.endLine)
    else merged.push({ ...range })
  }
  return merged
}

function lineNumber(text, index) {
  return text.slice(0, index).split(/\r?\n/).length
}

/** Find destructive SQL and migration hazards. */
export function classifySql(text) {
  const patterns = [
    { re: /\bDROP\s+(?:TABLE|COLUMN|INDEX|CONSTRAINT)\b/gi, reason: 'destructive DDL' },
    { re: /\bTRUNCATE\s+(?:TABLE\s+)?\w+/gi, reason: 'TRUNCATE' },
    { re: /\bDELETE\s+FROM\s+\w+\s*(?:;|$)/gim, reason: 'DELETE without WHERE' },
    { re: /\bALTER\s+TABLE\s+\w+\s+DROP\b/gi, reason: 'ALTER TABLE DROP' },
    { re: /\bCREATE\s+(?:UNIQUE\s+)?INDEX\b(?!\s+CONCURRENTLY)/gi, reason: 'index build may lock writes' },
  ]
  const hits = []
  for (const pattern of patterns) {
    pattern.re.lastIndex = 0
    let match
    while ((match = pattern.re.exec(text)) !== null) {
      const line = lineNumber(text, match.index)
      hits.push({ startLine: line, endLine: line, reason: pattern.reason })
    }
  }
  return mergeRanges(hits)
}

/** Find common credential shapes in added lines. */
export function classifySecrets(text) {
  const patterns = [
    /\bAKIA[0-9A-Z]{16}\b/g,
    /\bgh[pousr]_[A-Za-z0-9]{20,}\b/g,
    /\bsk-[A-Za-z0-9]{20,}\b/g,
    /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g,
    /\b(?:api[_-]?key|secret|token|password)\s*[:=]\s*['"][^'"]{8,}['"]/gi,
  ]
  const hits = []
  for (const re of patterns) {
    re.lastIndex = 0
    let match
    while ((match = re.exec(text)) !== null) {
      const line = lineNumber(text, match.index)
      hits.push({ startLine: line, endLine: line, reason: 'possible secret' })
    }
  }
  return mergeRanges(hits)
}

function lens(id, version, classify) {
  return {
    id,
    version,
    async classify(input, signal) {
      const files = {}
      for (const file of input.files ?? []) {
        if (signal?.aborted) throw new Error('aborted')
        let text
        try {
          text = await input.text('new', file.path, signal)
        } catch {
          continue
        }
        if (text === null || text === undefined) continue
        const ranges = classify(text)
        if (ranges.length === 0) continue
        files[file.path] = { ranges: { old: [], new: ranges } }
      }
      return { files }
    },
  }
}

/** The lenses this package registers. */
export function makeLenses() {
  return [
    lens('sql-migration', '1', classifySql),
    lens('secret-leak', '1', classifySecrets),
  ]
}
