# Product Overview

## Mission

L'application suit le parcours de formation des employés de Henkel, depuis leur poste actuel jusqu'aux formations suivies, validées et archivées dans leur passeport.

## Primary Users

| Actor | Main goals |
|------|------------|
| Administrateur | Administrer le référentiel RH, le catalogue, les sessions, les partenaires, les budgets, les documents et les exports |
| Manager | Suivre ses employés, consulter leurs formations et valider les compétences |
| Employé | Consulter son passeport, voir ses formations, s'inscrire à des sessions éligibles, visualiser supports et attestations |

## Core Business Capabilities

- Gérer les employés, leurs rôles et leurs rattachements manager
- Gérer les postes et les mobilités
- Gérer les formations du catalogue
- Lier des formations à des postes quand elles ne sont pas génériques
- Créer et suivre des sessions de formation
- Inscrire des employés à une session
- Valider ou rejeter les inscriptions
- Convertir une inscription validée en formation assignée
- Suivre le statut d'avancement et la validation des compétences
- Produire un passeport consultable par l'employé
- Importer certaines données via Excel
- Exporter un registre officiel de formation en Excel
- Gérer les supports de session et les attestations

## Main Product Surfaces

### Login And Role Selection

- Connexion par e-mail et mot de passe
- Vérification des rôles disponibles
- Choix du rôle actif si l'utilisateur a des sous-comptes

### Dashboard

- `Employés`
- `Formations`
- `Sessions`
- `Postes`
- `Partenaires`
- `Budget`
- `Tableau de bord`

Le manager voit un sous-ensemble du dashboard et travaille surtout sur ses employés, les sessions et la validation.

### Employee Detail

Depuis la fiche employé, on retrouve :

- informations RH
- historique manager
- mobilités
- sessions suivies
- formations assignées
- gestion des attestations
- sous-comptes pour les admins

### Passport

Le passeport est une expérience employee-centric avec plusieurs pages :

- couverture
- identité
- formations obligatoires
- poste actuel
- postes précédents

Les documents sont affichés directement dans les sections de formation.

## Canonical Role Mapping

- `1 = administrateur`
- `2 = employé`
- `3 = manager`

Cette convention est celle qui ressort du login, du middleware et des composants de navigation.

## Typical End-To-End Journeys

### Journey 1: New employee onboarding

1. Un admin crée un employé.
2. Une mobilité assigne un poste.
3. Les formations compatibles peuvent être assignées ou suivies via session.
4. Le passeport se nourrit ensuite de cette mobilité et des formations.

### Journey 2: Training through a session

1. Un admin crée une session pour une formation.
2. Des employés compatibles sont inscrits.
3. L'admin valide ou rejette les inscriptions.
4. Une inscription validée est convertie en `FormationAssignee`.
5. Le statut de la formation progresse jusqu'à `completee`.
6. Le manager valide la compétence.
7. L'employé retrouve la formation et les documents dans son passeport.

### Journey 3: Evidence and auditability

1. Des supports sont rattachés à une session.
2. Des attestations sont rattachées à une formation assignée.
3. Les informations servent au passeport, au bilan annuel et au registre de formation.
