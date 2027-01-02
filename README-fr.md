# dsh-review-lenses

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | **Français** | [Deutsch](README-de.md) | [Русский](README-ru.md)

**Quatre filtres `ForgeLens` en mémoire côté hôte pour la vue de revue de session DeepSeek Harness : met en évidence les migrations SQL destructives, les secrets exposés, les risques IaC et les API exportées supprimées.**

> Compatibilité : DSH `>=0.4.0-rc.1 <0.5.0-0` (nécessite `@deepseek-ai/dsh-experimental-forge-bundle`) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zéro dépendance d'exécution

## Démarrage rapide

Vérifiez que `@deepseek-ai/dsh-experimental-forge-bundle` est activé dans votre profil, puis installez le plugin :

```bash
dsh plugin --profile web add dsh-review-lenses
```

Ouvrez la vue de revue de session dans DeepSeek Harness et sélectionnez `sql-migration`, `secret-leak`, `iac-risk` ou `api-breaking`.

## Capacités clés

- **`sql-migration`** : Signale les DDL destructeurs, `TRUNCATE`, `DELETE` sans `WHERE` et index non concurrents.
- **`secret-leak`** : Repère les lignes ajoutées contenant des jetons AWS, GitHub, OpenAI, Slack ou des littéraux `api_key`.
- **`iac-risk`** : Met en évidence `privileged`, `hostNetwork`, `hostPath`, `:latest`, `0.0.0.0/0`, ACL publiques et `force_destroy`.
- **`api-breaking`** : Compare l'ancien et le nouveau code pour signaler les symboles exportés supprimés.
- **Filtrage en mémoire sans coût** : Zéro E/S disque, zéro réseau et zéro appel de modèle.

## Commandes et outils

Aucun outil Agent ni panneau personnalisé n'est enregistré ; les quatre filtres apparaissent dans la vue native de revue de session :

| ID de filtre | Portée | Risque ciblé |
| --- | --- | --- |
| `sql-migration` | Nouveau côté | DDL destructeurs, `TRUNCATE`, `DELETE` non filtrés, index non concurrents |
| `secret-leak` | Lignes ajoutées | Jetons AWS/GitHub/OpenAI/Slack et littéraux `api_key` |
| `iac-risk` | Nouveau côté | Conteneurs privilégiés, `hostNetwork`/`hostPath`, `:latest`, `0.0.0.0/0`, ACL publiques |
| `api-breaking` | Avant vs après | Symboles exportés supprimés |

## Configuration

Aucune clé de configuration n'est requise ; `cordis.patch.yml` (Cordis ID : `perrylink-review-lenses`) enregistre les quatre filtres dès que `ctx.forgePanel` est prêt. Voir [docs/configuration.md](docs/configuration.md).

## Limites de sécurité et restrictions

- Filtre consultatif : ne bloque pas les commits et ne modifie aucun fichier.
- Actif uniquement dans la vue de revue liée à la session (pas sur la page autonome Code Review).
- Repose sur des heuristiques légères de regex et de symboles ; ne remplace pas un scanner dédié.

## Développement et licence

```bash
pnpm run check
```

Publié sous licence [Apache-2.0](LICENSE).
