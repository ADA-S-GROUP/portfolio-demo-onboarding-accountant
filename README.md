# Démo — portail d'onboarding client pour un cabinet comptable

Démo de présentation (rien n'est sauvegardé) d'un portail d'onboarding construit sur le flux réel d'un cabinet d'expertise comptable : prospect → questionnaires → pièces d'identité → lettre de mission signée → rendez-vous → accès Pennylane / impots.gouv.

Le cabinet, les clients et les données sont fictifs.

## Lancer

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # règles métier et dérivation de l'état
npm run build      # produit dist/, déployable sur n'importe quel hébergeur statique
```

## Utiliser la démo

Trois vues, au choix dans l'en-tête :

| Vue | Touche | Contenu |
| --- | --- | --- |
| Client | `1` | Le parcours d'onboarding vu par le client (7 étapes) |
| Équipe | `2` | Tableau de bord : KPIs de croissance + « À traiter » |
| Coulisses | `3` | La base de données derrière : tables, colonnes, lignes, SQL, règles d'accès. Elle grandit à chaque étape |

Navigation : `←` `→` pour changer d'étape (on peut revenir en arrière, tout se « défait »), `N` pour afficher les notes du présentateur, « Recommencer » pour tout remettre à zéro (double clic de confirmation).

**Rien n'est persisté** : un rechargement remet la démo à zéro. Tout (lignes de base, KPIs, tâches, événements) est *calculé* à partir de l'étape courante et des valeurs saisies (`src/demo/derive.ts`), ce qui garantit que revenir en arrière est cohérent.

## Structure

- `src/demo/` — règles métier (`rules.ts` : honoraires, niveau de risque, créneaux), étapes et notes (`steps.ts`), état (`state.ts`), dérivation (`derive.ts`), tests.
- `src/data/schema.ts` — le schéma de base, **source unique** : il alimente la vue Coulisses (SQL généré) et pourra servir de base aux vraies migrations.
- `src/data/seed.ts` — cabinet et clients fictifs.
- `src/views/` — `ClientView`, `TeamView`, `BackstageView`.

## Si le projet devient réel

Décisions d'architecture envisagées (non implémentées dans la démo) :

- **Un dépôt, deux déploiements, un seul backend** : un sous-domaine pour les clients, un pour l'équipe. La vraie sécurité est côté serveur (règles d'accès au niveau de la base, Postgres RLS), pas dans la séparation des domaines. Cookies de session propres à chaque hôte, jamais sur le domaine parent. Lien magique pour les clients, authentification renforcée pour l'équipe.
- **Données** : Postgres hébergé en région européenne (ex. Supabase Paris/Francfort, Neon) ou auto-hébergé. Une région UE ne garantit pas la souveraineté : l'hébergeur reste une société américaine.
- **Pièces d'identité** : jamais dans la base. Dossier par client dans le SharePoint du cabinet, ou stockage chiffré européen avec liens signés à durée courte.
- **Front** : statique, il ne contient aucune donnée personnelle ; son lieu d'hébergement compte peu. Ce qui compte, c'est où vivent les données et le code serveur.
