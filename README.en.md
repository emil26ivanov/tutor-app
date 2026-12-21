# TutorApp

[Français](README.md) · **English**

This is a fictional tutoring app. It connects students with tutors for a subject. Students book sessions, tutors manage their time slots and accept or decline requests, and an admin manages the subjects.

## Design

Before coding the client side, I used Claude to design the website in Figma: the colors, fonts, components and every page (desktop and mobile). The style is based on [shadcn/ui](https://ui.shadcn.com) and the [Vercel design guidelines](https://vercel.com/design/guidelines).

**Figma file:** https://www.figma.com/design/cLIhkGN9MeHGiyqfeBsiWf/tutor-app-by-Emil-Ivanov?node-id=3-3&t=91d7zM1wTRXrNMtb-1

## Stack

- **client/**: Vue 3, Vite, vue-router, axios
- **server/**: Express, PostgreSQL (pg), JWT, bcrypt

## Run it

1. Create the database, then run `server/db/schema.sql` and `server/db/seed.sql`.
2. Create `server/.env` with `PORT`, `DATABASE_URL` and `JWT_SECRET`.
3. Start the server:

```bash
cd server && npm install && npm run dev
```

4. Start the client:

```bash
cd client && npm install && npm run dev
```

5. Open http://localhost:5173

### Reset the data

`seed.sql` does not empty the tables, so to start over run this first, then `seed.sql` again:

```sql
TRUNCATE bookings, availabilities, tutor_subjects, subjects, users RESTART IDENTITY CASCADE;
```

## Demo accounts

`admin@example.com` (admin), `john.pork@example.com` (tutor), `lucas.gagnon@example.com` (student). The password is in the comment at the top of `server/db/seed.sql`.

Or you can create your own account.

## Use of AI

I used Claude during this project. Everything is declared in [DECLARATION.md](DECLARATION.md) (French) and [DECLARATION.en.md](DECLARATION.en.md) (English).
