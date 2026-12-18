# CAMESA Academic Resource Hub

A web app for the CAMESA medical student association. Senior students' tutorials
(PDFs, notes, case simulations) live in one place, sorted by
Programme > Year > Semester > Subject > Topic, so they can be reused and improved
year after year instead of rebuilt from scratch.

- **Students** browse, search, preview and download.
- **Seniors** submit new or improved tutorials for review.
- **VP Academics (admin)** approves, uploads, replaces versions and deletes.

## Stack

React 19 · TypeScript · Tailwind CSS v4 · Vite · React Router v7 · lucide-react.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
```

The app runs on mock data out of the box (`src/data/mock.ts`). To try the admin
area, open `/admin/login` and sign in with any email and password (the mock
accepts anything).

## How it fits together

Every screen fetches through one data layer, `src/lib/api.ts`. Swap those bodies
for `fetch` calls to connect the Node.js + Neon backend; the UI does not change.

See **HANDOVER.md** for design tokens, the full component and type reference, the
route map, and the backend API contract.
