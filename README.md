# HENKEL-APP

Clone metier de l'application de passeport de formations, rebrandee pour Henkel.

## Points d'entree utiles

- `lib/branding.ts`
- `app/globals.css`
- `prisma/seed.js`
- `docs/guides/henkel-training-user-guide.tex`
- `BRAND_ADAPTATION_PLAYBOOK.md`

## Demarrage

```bash
npm ci
npx prisma generate
npm run dev
```

Le clone utilise Prisma 6.10.1 via les dependances locales du projet. Installer les packages avant d'executer `npx prisma ...` evite qu'une version plus recente de Prisma soit telechargee automatiquement.

## Documentation d'adaptation

Le fichier `BRAND_ADAPTATION_PLAYBOOK.md` documente le rebranding Henkel et sert de base pour une future adaptation vers une autre entreprise.
