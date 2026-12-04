/**
 * dsh-review-lenses — Host-side ForgeLens filters for the Session review view.
 *
 * Lenses only filter files and point at lines; they never edit, comment or
 * call a model. The Session review view is the supported surface. The standalone
 * Code Review page does not render third-party lenses (see DSH forge docs).
 */
import { classifyApiBreaking, classifyIac, classifySecrets, classifySql, exportedNames, makeLenses } from './lib/lenses.mjs'

export const name = 'dsh-review-lenses'

export function apply(ctx) {
  const panel = ctx.get?.('forgePanel')
  if (panel === undefined) {
    ctx.logger?.('review-lenses')?.info('ctx.forgePanel is not mounted; enable the forge bundle to use lenses')
    return
  }
  for (const lens of makeLenses()) {
    ctx.effect(() => panel.registerLens(lens), `review-lenses: ${lens.id}`)
  }
}

export { classifyApiBreaking, classifyIac, classifySecrets, classifySql, exportedNames, makeLenses }
