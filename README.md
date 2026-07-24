# Startuplabs scaffold

This repository is a minimal scaffold for your Next.js + Prisma application with NextAuth (credentials provider) and a simple /api/chat/submit stub for multi-model orchestration.

Features included:
- Next.js (App Router) + TypeScript
- Prisma schema + seed script
- NextAuth configured with a Credentials provider using the Prisma user table
- /pages/api/chat/submit API stub demonstrating how to call multi-model logic
- Minimal UI: home + chat page + components

Getting started
1. Copy .env.example to .env and edit DATABASE_URL and NEXTAUTH_SECRET.
2. Install dependencies:
   npm install
3. Generate Prisma client and run migrations:
   npx prisma generate
   npx prisma migrate dev --name init
4. Seed the database (ensure DATABASE_URL points to a dev database):
   npx ts-node --esm prisma/seed.ts
5. Run the dev server:
   npm run dev

Notes for migration
- This scaffold aims to match the standard tables (users, orgs, chats, messages, files) to ease migration from your current codebase.
- I included a credentials-based NextAuth provider for local testing — replace with OAuth/SSO providers as you prefer later.

Regional note: I noted you're based in Pakistan; when you add billing/hosting later, consider region-specific gateways and currency choices.
