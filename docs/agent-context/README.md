# Agent Context

Ce dossier sert de point d'entrée pour les agents qui doivent comprendre rapidement HENKEL-APP sans relire tout le code.

## Reading Order

1. `../../UBIQUITOUS_LANGUAGE.md`
2. `product-overview.md`
3. `domain-model.md`
4. `technical-architecture.md`
5. `database-model.md`
6. `api-map.md`
7. `ui-map.md`
8. `deployment-and-change-guide.md`
9. `known-quirks-and-risks.md`

## What The App Does

- HENKEL-APP est une application de gestion des passeports de compétences et de formation.
- Le dashboard sert aux administrateurs et managers.
- Le passeport sert aux employés pour consulter leur parcours, leurs formations, leurs supports et leurs attestations.
- Le cœur métier relie employés, postes, mobilités, formations, sessions, inscriptions, validations et exports RH.

## Current Stack

- Next.js 15 App Router
- React 18
- Tailwind CSS + composants UI type shadcn/Radix
- NextAuth avec session JWT
- Prisma sur MySQL
- ExcelJS pour certains exports
- Playwright présent dans le repo pour l'e2e

## High-Signal Constraints

- Le déploiement de prod passe par `deploy.sh`.
- Le script lance un backup, un `pre-migration.js`, puis `prisma db push --accept-data-loss`.
- En pratique, les changements de schéma doivent être additifs autant que possible.
- Le client Prisma généré est versionné dans `prisma/generated/client`.
- La plupart des pages frontend s'appuient sur `lib/api-utils.ts` comme contrat de fetch.
- Les documents de formation sont stockés en base de données, pas dans un object storage externe.

## Main Directories

| Path | Responsibility |
|------|----------------|
| `app/dashboard` | Backoffice admin/manager |
| `app/passeport` | Passeport employé |
| `app/api` | API routes App Router |
| `lib` | Prisma, auth, types, fetch utils, helpers métier |
| `components/ui` | UI primitives réutilisables |
| `components/training-documents` | UI de supports et attestations |
| `prisma` | Schema, client généré, seed, pre-migration |
| `templates` | Templates de fichiers Excel |
| `docs` | Documentation fonctionnelle complémentaire |

## Recommended Entry Points In Code

- `lib/types.ts`
- `lib/api-utils.ts`
- `lib/authOptions.ts`
- `middleware.ts`
- `prisma/schema.prisma`
- `app/dashboard/layout.tsx`
- `app/passeport/PasseportLayout.tsx`

## Why This Folder Exists

Le repo contient beaucoup de logique métier implicite et quelques héritages historiques. Cette documentation aide à distinguer :

- ce qui est canonique ;
- ce qui est observé dans le code actuel ;
- ce qui mérite une vérification avant modification.
