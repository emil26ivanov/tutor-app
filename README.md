# TutorApp

**Français** · [English](README.en.md)

Une application de tutorat fictive. Elle met en contact des élèves et des tuteurs pour une matière. Les élèves réservent des séances, les tuteurs gèrent leurs créneaux et acceptent ou refusent les demandes, et un admin gère les matières.

## Design

Avant de coder le client, j'ai utilisé Claude pour concevoir le site dans Figma : les couleurs, les polices, les composants et toutes les pages (ordinateur et mobile). Le style est basé sur [shadcn/ui](https://ui.shadcn.com) et les [guidelines de design de Vercel](https://vercel.com/design/guidelines).

**Fichier Figma :** https://www.figma.com/design/cLIhkGN9MeHGiyqfeBsiWf/tutor-app-by-Emil-Ivanov?node-id=3-3&t=91d7zM1wTRXrNMtb-1

## Technologies

- **client/** : Vue 3, Vite, vue-router, axios
- **server/** : Express, PostgreSQL (pg), JWT, bcrypt

## Lancer le projet

1. Créer la base de données, puis exécuter `server/db/schema.sql` et `server/db/seed.sql`.
2. Créer `server/.env` avec `PORT`, `DATABASE_URL` et `JWT_SECRET`.
3. Démarrer le serveur :

```bash
cd server && npm install && npm run dev
```

4. Démarrer le client :

```bash
cd client && npm install && npm run dev
```

5. Ouvrir http://localhost:5173

### Remettre les données à zéro

`seed.sql` ne vide pas les tables. Pour recommencer, exécuter d'abord cette commande, puis `seed.sql` à nouveau :

```sql
TRUNCATE bookings, availabilities, tutor_subjects, subjects, users RESTART IDENTITY CASCADE;
```

## Comptes de démonstration

`admin@example.com` (admin), `john.pork@example.com` (tuteur), `lucas.gagnon@example.com` (élève). Le mot de passe est dans le commentaire au début de `server/db/seed.sql`.

On peut aussi créer son propre compte.

## Utilisation de l'IA

J'ai utilisé Claude pendant ce projet. Tout est déclaré dans [DECLARATION.md](DECLARATION.md) (français) et [DECLARATION.en.md](DECLARATION.en.md) (anglais).
