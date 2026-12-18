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

/** Exported symbol names with the 1-based line they appear on. */
export function exportedNames(text) {
  const found = new Map()
  const patterns = [
    /\bexport\s+(?:async\s+)?(?:function|class|const|let|var|interface|type|enum)\s+([A-Za-z_$][\w$]*)/g,
    /\bexport\s*\{([^}]+)\}/g,
  ]
  for (const re of patterns) {
    re.lastIndex = 0
    let match
    while ((match = re.exec(text)) !== null) {
      if (match[0].includes('{')) {
        for (const part of match[1].split(',')) {
          const name = part.trim().split(/\s+as\s+/).at(-1)?.trim()
          if (name) found.set(name, lineNumber(text, match.index))
        }
      } else {
        found.set(match[1], lineNumber(text, match.index))
      }
    }
  }
  return found
}

/**
 * Find exports that existed on the old side and disappeared on the new side.
 * A rename is reported as a removal plus an addition, which is the conservative
 * reading for a review lens.
 */
export function classifyApiBreaking(oldText, newText) {
  const before = exportedNames(oldText)
  const after = exportedNames(newText)
  const removed = [...before.entries()].filter(([name]) => !after.has(name))
  return removed.map(([, line]) => ({ startLine: line, endLine: line, reason: 'export removed' }))
}

/** Find high-risk infrastructure declarations. */
export function classifyIac(text) {
  const patterns = [
    { re: /\bprivileged\s*[:=]\s*true\b/gi, reason: 'privileged container' },
    { re: /\ballowPrivilegeEscalation\s*:\s*true\b/gi, reason: 'privilege escalation allowed' },
    { re: /\bhostNetwork\s*:\s*true\b/gi, reason: 'host network' },
    { re: /\bhostPath\s*:/gi, reason: 'host path mount' },
    { re: /\brunAsUser\s*:\s*0\b/gi, reason: 'runs as root' },
    { re: /\bimage\s*:\s*[^\s#]+:latest\b/gi, reason: 'mutable latest tag' },
    { re: /["']?0\.0\.0\.0\/0["']?/g, reason: 'world-open CIDR' },
    { re: /\bacl\s*=\s*["']public-read(?:-write)?["']/gi, reason: 'public bucket ACL' },
    { re: /\bforce_destroy\s*=\s*true\b/gi, reason: 'destroys data on delete' },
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
        files[file.path] = { ranges: { old: [], new: hostRanges(ranges) } }
      }
      return { files }
    },
  }
}

/**
 * The classifier helpers use internal `{ startLine, endLine }` fields; the
 * ForgeLens host contract expects `ForgeLineRange` objects `{ start, end }`.
 */
function hostRanges(ranges) {
  return ranges.map(({ startLine, endLine }) => ({ start: startLine, end: endLine }))
}

/** The lenses this package registers. */
export function makeLenses() {
  return [
    lens('sql-migration', '2', classifySql),
    lens('secret-leak', '2', classifySecrets),
    lens('iac-risk', '2', classifyIac),
    {
      id: 'api-breaking',
      version: '2',
      async classify(input, signal) {
        const files = {}
        for (const file of input.files ?? []) {
          if (signal?.aborted) throw new Error('aborted')
          let oldText
          let newText
          try {
            oldText = await input.text('old', file.path, signal)
            newText = await input.text('new', file.path, signal)
          } catch {
            continue
          }
          if (oldText === null || oldText === undefined || newText === null || newText === undefined) continue
          const removed = classifyApiBreaking(oldText, newText)
          if (removed.length === 0) continue
          files[file.path] = { ranges: { old: hostRanges(removed), new: [{ start: 1, end: 1 }] } }
        }
        return { files }
      },
    },
  ]
}
