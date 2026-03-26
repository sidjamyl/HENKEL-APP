# Brand Adaptation Playbook

Ce document decrit les changements realises pour transformer `YASSIR-APP-PUBLISH`
en `HENKEL-APP`. Il sert aussi de guide reutilisable pour une future adaptation
vers une autre entreprise.

## Cible du clone

- Source de depart : `C:\Users\ASUS\CODE\yassir-app\YASSIR-APP-PUBLISH`
- Copie independante : `C:\Users\ASUS\CODE\HENKEL-APP`
- Depot GitHub cible : `https://github.com/sidjamyl/HENKEL-APP`

## Changement de marque applique a Henkel

### 1. Branding central

Fichier :

- `lib/branding.ts`

Elements modifies :

- nom de l'entreprise ;
- nom court ;
- chemin du logo ;
- textes lies au passeport ;
- e-mails d'exemple ;
- palette principale ;
- couleur Excel pour les exports.

Palette retenue pour Henkel :

- primaire : `#ec1b23`
- primaire foncee : `#b51218`
- secondaire : `#ffffff`
- surface : `#fff5f5`
- bordure : `#f4c8ca`
- texte : `#2b2b2b`

### 2. Theme global

Fichier :

- `app/globals.css`

Travail fait :

- remplacement des variables CSS de marque ;
- harmonisation des couleurs du layout, de la sidebar et des graphiques ;
- suppression des commentaires ou labels encore lies a l'ancienne marque.

### 3. Assets

Dossier :

- `public`

Travail fait :

- conservation d'un logo Henkel avec un nom simple : `public/henkel-logo.svg` ;
- suppression des anciens logos Yassir et GIG de la copie finale.

### 4. Seed et comptes par defaut

Fichier :

- `prisma/seed.js`

Travail fait :

- remplacement du branding dans les messages ;
- comptes par defaut en `@henkel-app.local` ;
- mots de passe de demo mis a jour ;
- intitulés par defaut adaptes a Henkel.

### 5. Documentation

Fichiers :

- `README.md`
- `docs/agent-context/README.md`
- `docs/agent-context/product-overview.md`
- `docs/guides/henkel-training-user-guide.tex`
- `docs/guides/henkel-training-user-guide.pdf`

Travail fait :

- suppression des references a l'ancienne entreprise ;
- creation d'un guide utilisateur Henkel ;
- generation du PDF final.

Commande utilisee :

```bash
pdflatex -interaction=nonstopmode -halt-on-error -output-directory docs/guides docs/guides/henkel-training-user-guide.tex
```

### 6. Prisma et outillage local

Points importants :

- le projet depend de Prisma `6.10.1` via `package-lock.json` ;
- dans une copie neuve, il faut installer les dependances avant d'executer `npx prisma ...` ;
- sinon `npx` peut telecharger Prisma 7 et casser les commandes sur un schema ancien.

Commande a lancer en premier :

```bash
npm ci
```

Puis :

```bash
npx prisma generate
```

### 7. Variables d'environnement locales

Fichier local :

- `.env`

Travail fait pour Henkel :

- adaptation du nom local de base de donnees ;
- verification des valeurs locales liees au branding.

Regle importante :

- ne jamais pousser `.env` sur GitHub ;
- garder `.env` ignore par Git.

### 8. Nettoyage post-copie

Travail fait :

- copie sans `.git`, `node_modules`, `.next` ni artefacts lourds ;
- regeneration du client Prisma dans le nouveau chemin ;
- correction des rares textes encore mojibake.

## Fichiers a revisiter pour une prochaine entreprise

- `lib/branding.ts`
- `app/globals.css`
- `prisma/seed.js`
- `prisma/pre-migration.js`
- `README.md`
- `docs/agent-context/README.md`
- `docs/agent-context/product-overview.md`
- `docs/guides/*.tex`
- `public/*logo*`

## Checklist rapide pour un futur rebranding

1. Copier le projet source vers un nouveau dossier independant.
2. Exclure `.git`, `node_modules`, `.next` et les fichiers generes.
3. Ajouter ou renommer le nouveau logo dans `public`.
4. Mettre a jour `lib/branding.ts`.
5. Mettre a jour `app/globals.css`.
6. Adapter `prisma/seed.js`.
7. Adapter `prisma/pre-migration.js` si le nom de l'app apparait encore.
8. Installer les dependances avec `npm ci`.
9. Regenerer Prisma avec `npx prisma generate`.
10. Rechercher les anciennes marques avec `rg`.
11. Mettre a jour la documentation minimale.
12. Generer le guide PDF.
13. Verifier avec `node --check prisma/seed.js`.
14. Verifier avec `npx tsc --noEmit`.
15. Initialiser Git et pousser vers le depot cible.

## Commandes utiles

Recherche globale :

```bash
rg -n "NomAncienneMarque|ANCIENNE_MARQUE|ancien-domaine|AncienLogo" .
```

Installation dependances :

```bash
npm ci
```

Prisma :

```bash
npx prisma generate
```

Verification TypeScript :

```bash
npx tsc --noEmit
```

Verification du seed :

```bash
node --check prisma/seed.js
```

Initialisation Git :

```bash
git init
git branch -M main
git remote add origin https://github.com/<owner>/<repo>.git
git add .
git commit -m "Initial brand adaptation"
git push -u origin main
```

## Prompt reutilisable pour un futur agent

```text
Prends ce projet comme base et adapte-le a la societe <NOM_ENTREPRISE>.
Cree une copie independante du repo.
Voici les couleurs : <HEX1>, <HEX2>, ...
Voici le logo : <fichier ou chemin>.
Mets a jour le branding, le seed, la documentation, le guide utilisateur PDF
et documente tous les changements dans BRAND_ADAPTATION_PLAYBOOK.md.
Installe ensuite les dependances locales, regenere Prisma, verifie TypeScript,
initialise Git et pousse sur <URL_GITHUB>.
```

## Notes Henkel

- couleur principale : `#ec1b23`
- couleur secondaire : `#ffffff`
- logo utilise : `public/henkel-logo.svg`
- depot cible : `https://github.com/sidjamyl/HENKEL-APP`
