/**
 * dsh-review-lenses — Host-side ForgeLens filters for the Session review view.
 *
 * Lenses only filter files and point at lines; they never edit, comment or
 * call a model. The Session review view is the supported surface. The standalone
 * Code Review page does not render third-party lenses (see DSH forge docs).
 */
import { classifyApiBreaking, classifyIac, classifySecrets, classifySql, exportedNames, makeLenses } from './lib/lenses.mjs'

export const name = 'dsh-review-lenses'

function logInfo(ctx, message) {
  const logger = typeof ctx.logger === 'function' ? ctx.logger('review-lenses') : ctx.logger
  logger?.info?.(message)
}

function registerLenses(scope, panel) {
  for (const lens of makeLenses()) {
    scope.effect(() => panel.registerLens(lens), `review-lenses: ${lens.id}`)
  }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  const panel = ctx.get?.('forgePanel')
  if (panel !== undefined) {
    registerLenses(ctx, panel)
    return
  }
  // forgePanel may mount after this plugin (no hard dependency in the
  // manifest). Wait for the service instead of giving up at apply time.
  if (typeof ctx.inject === 'function') {
    ctx.inject(['forgePanel'], (scope) => {
      if (scope?.fiber?.isDisposed || scope?.fiber?.signal?.aborted) return
      const late = scope.get?.('forgePanel') ?? scope.forgePanel
      if (late !== undefined) registerLenses(scope, late)
    })
    return
  }
  logInfo(ctx, 'ctx.forgePanel is not mounted; enable the forge bundle to use lenses')
}

export { classifyApiBreaking, classifyIac, classifySecrets, classifySql, exportedNames, makeLenses }
