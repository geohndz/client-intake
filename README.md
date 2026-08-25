# Geo Hernandez Client Portal

Client intake questionnaire and lightweight CRM for Geo Hernandez studio work. Clients fill out a branded questionnaire; a single admin reviews submissions, files, and follow-ups.

Live: [client-intake-three-livid.vercel.app](https://client-intake-three-livid.vercel.app)

## Stack

- Next.js 16 (App Router)
- BrandKit design system (tokens, Helvena, UI primitives)
- Neon Postgres + Drizzle ORM
- Auth.js (single-admin credentials)
- Vercel Blob (private uploads)
- Resend (transactional email)

## Getting started

```bash
npm install
cp .env.example .env.local
# fill in DATABASE_URL, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD_HASH,
# RESEND_*, BLOB_READ_WRITE_TOKEN, NEXT_PUBLIC_APP_URL
npm run auth:hash -- "your-password"   # paste hash into ADMIN_PASSWORD_HASH
npm run db:push
npm run dev
```

- Questionnaire: [http://localhost:3000](http://localhost:3000)
- Admin: [http://localhost:3000/admin](http://localhost:3000/admin)

## Design reference

UI tokens live in `src/styles/brandkit-tokens.css`. Logo: `public/logo.svg`.
