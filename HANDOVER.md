# CAMESA Academic Resource Hub — Frontend Handover

Build target for Claude Code. This document describes the React frontend in this
repo and the backend contract it expects, so a Node.js + Neon (Postgres) API can
be built to match.

The frontend is React 19 + TypeScript + Tailwind CSS v4, built with Vite. All
data goes through a single data layer (`src/lib/api.ts`), currently backed by
mock data. Swapping the mock bodies for `fetch` calls connects the real backend
without touching any screen.

---

## 1. Roles and rules

- **Student**: browse, search, preview and download any file. No upload rights.
- **Senior**: everything a student can do, plus submit a new file or an improved
  version of an existing one. Submissions go into a review queue.
- **Admin (VP Academics)**: the only role that can approve or reject submissions,
  upload files directly, replace a file with a new version, or delete a file. The
  admin role passes to each new VP, so it is tied to the account, not the person.

Versioning is central: a file has a current version and a full version history.
An approved "improved version" becomes the new current version and keeps the old
ones in history.

---

## 2. Design tokens (Tailwind v4 `@theme`)

These live in `src/index.css`. Tailwind generates utilities from them
(`bg-primary`, `text-ink-2`, `rounded-card`, `shadow-card`, `font-sans`).

```css
@import "tailwindcss";

@theme {
  /* neutrals */
  --color-canvas: #eef1f6;        /* app background */
  --color-surface: #ffffff;       /* cards */
  --color-surface-2: #f4f6fa;     /* subtle fills, inputs */
  --color-border: #e3e8f0;
  --color-ink: #0f1b2d;           /* primary text */
  --color-ink-2: #46536a;         /* secondary text */
  --color-ink-3: #6b7689;         /* muted labels (passes 4.5:1 on white) */

  /* brand */
  --color-primary: #2563eb;
  --color-primary-strong: #1d4ed8;
  --color-primary-soft: #e8f0fe;
  --color-accent: #6d5ef0;        /* violet, used for the submit prompt */
  --color-accent-soft: #eceafe;

  /* status */
  --color-success: #16a34a;
  --color-success-soft: #dcfce7;
  --color-warning: #d97706;       /* pending submissions */
  --color-warning-soft: #fbebd2;
  --color-danger: #dc2626;        /* delete, reject, errors */
  --color-danger-soft: #fde4e4;
  --color-star: #fbbf24;

  /* file types */
  --color-pdf: #dc2626;      --color-pdf-soft: #fde4e4;
  --color-note: #2563eb;     --color-note-soft: #e8f0fe;
  --color-sim: #6d5ef0;      --color-sim-soft: #eceafe;

  /* subject tile palettes (bg / fg) */
  --color-tile-blue: #e3edff;    --color-tile-blue-fg: #2563eb;
  --color-tile-teal: #d6f5ef;    --color-tile-teal-fg: #0d9488;
  --color-tile-pink: #fce4ef;    --color-tile-pink-fg: #db2777;
  --color-tile-violet: #eceafe;  --color-tile-violet-fg: #6d5ef0;
  --color-tile-amber: #fdebcb;   --color-tile-amber-fg: #b45309;
  --color-tile-green: #dcf5e3;   --color-tile-green-fg: #16a34a;

  /* radius */
  --radius-sm: 10px;
  --radius-md: 12px;       /* buttons, inputs */
  --radius-card: 16px;     /* cards, tiles, rows */
  --radius-xl: 20px;

  /* shadows */
  --shadow-xs: 0 1px 2px rgba(15, 27, 45, 0.05);
  --shadow-card: 0 2px 8px rgba(15, 27, 45, 0.05);
  --shadow-md: 0 6px 18px rgba(15, 27, 45, 0.07);
  --shadow-lg: 0 16px 40px rgba(15, 27, 45, 0.12);

  /* type */
  --font-sans: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}
```

**Type scale** (set per element with Tailwind size utilities): display 30 / h1 24 /
h2 20 / h3 17 / body 15-16 / small 13 / caption 12 / overline 11 (uppercase,
bold). Weights used: 400, 500, 600, 700.

**Spacing**: 4px base. Common steps 4, 8, 12, 16, 20, 24, 32. Screen padding 20,
card padding 16.

**File-type mapping** (`FileType` -> badge/icon):
`pdf` = red, `notes` = blue, `case_sim` = violet.

---

## 3. Folder structure

```
camesa-hub/
  index.html
  vite.config.ts            # React + Tailwind v4 plugins, "@/" -> src alias
  tsconfig.json
  package.json
  src/
    main.tsx                # entry: BrowserRouter + <App/>
    App.tsx                 # routes + layouts + admin guard
    index.css               # @theme tokens, base, skeleton keyframes
    types/index.ts          # all domain types
    data/mock.ts            # mock catalogue, files, submissions, users
    lib/
      api.ts                # DATA LAYER — every screen calls this
      auth.ts               # token helpers for the admin area
      format.ts             # formatDate, formatRelative, formatBytes, labels
      catalogIcons.tsx      # programme/subject slug -> lucide icon
    hooks/
      useAsync.ts           # { data, loading, error, reload }
    components/
      ui/                   # primitives: Button, Card, Badge, Chip, Field, Avatar, IconButton
      layout/AppLayout.tsx  # sidebar (desktop) + bottom nav (mobile) + header
      Breadcrumbs.tsx
      SearchBar.tsx
      FilterPanel.tsx
      FileRow.tsx
      NavRow.tsx
      ProgrammeTile.tsx
      SubmissionCard.tsx
      UploadForm.tsx
      FileTypeIcon.tsx
      states/States.tsx     # LoadingList, SkeletonRow, EmptyState, ErrorState
    pages/
      HomePage.tsx
      BrowsePage.tsx
      SubjectPage.tsx
      TopicPage.tsx
      FileViewPage.tsx
      SearchPage.tsx
      SubmitPage.tsx
      admin/LoginPage.tsx
      admin/DashboardPage.tsx
```

Run it with `npm install` then `npm run dev`. `npm run build` type-checks and
builds.

---

## 4. Components and props

### UI primitives (`src/components/ui`)

| Component | Props | Notes |
|---|---|---|
| `Button` | `variant?: "primary"\|"secondary"\|"ghost"\|"success"\|"danger"`, `size?: "md"\|"sm"`, `block?`, plus native button attrs | `buttonClasses(variant, {size, block, className})` is exported so a `<Link>` can share the styling. |
| `IconButton` | `label: string` (required, for a11y), `tone?: "default"\|"danger"`, `children` | Icon-only; `label` becomes `aria-label`. |
| `Card` | `elevation?: "shadow"\|"flat"`, plus div attrs | |
| `Badge` | `tone: "pdf"\|"note"\|"sim"\|"version"\|"pending"\|"approved"`, `children` | `FileTypeBadge({type})` picks the right tone/label. |
| `Chip` | `active?: boolean`, plus button attrs | Filter and tab pill. |
| `Field` | `label`, `htmlFor?`, `help?`, `children` | Label + control + help wrapper. |
| `Input` / `Select` / `Textarea` | native attrs | Shared control styling with focus ring. |
| `Avatar` | `name: string`, `className?` | Initials avatar. |

### Composite components

| Component | Props |
|---|---|
| `Breadcrumbs` | `items: { label: string; to?: string }[]` — last item is current. |
| `SearchBar` | `defaultValue?`, `placeholder?`, `autoFocus?`, `onSearch: (q: string) => void`, `className?` |
| `FilterPanel` | `filters: SearchFilters`, `onChange: (f) => void`, `programmes: Programme[]`, `subjects: Subject[]`, `years?: number[]` |
| `FileRow` | `file: ResourceFile`, `to?: string`, `meta?: ReactNode`, `trailing?: ReactNode` |
| `NavRow` | `to`, `color: TileColor`, `icon`, `title`, `subtitle` — drill-down row. |
| `ProgrammeTile` | `to`, `color: TileColor`, `icon`, `title`, `subtitle` |
| `SubmissionCard` | `submission: Submission`, `onApprove: (id) => void`, `onReject: (id) => void`, `busy?` |
| `UploadForm` | `defaultTopicId?`, `defaultReplacesFileId?` — the submit flow, shows a success state on completion. |
| `FileTypeIcon` | `type: FileType`, `size?: number` |
| `LoadingList` | `rows?: number` |
| `EmptyState` | `icon?`, `title`, `description`, `action?` |
| `ErrorState` | `title?`, `description?`, `code?`, `onRetry?` |

Every screen renders one of `LoadingList`, `ErrorState`, `EmptyState` or content
based on `useAsync`. Keep that pattern when wiring real data.

---

## 5. Routes

| Path | Screen | Guard |
|---|---|---|
| `/` | `HomePage` — search, programme tiles, recently added | public |
| `/browse` | `BrowsePage` — subject list for a semester, breadcrumbs | public |
| `/subjects/:subjectId` | `SubjectPage` — topic list for a subject | public |
| `/topics/:topicId` | `TopicPage` — file list for a topic, type filter | public |
| `/files/:fileId` | `FileViewPage` — preview, details, versions, download | public |
| `/search` | `SearchPage` — results with programme/year/subject/type filters | public |
| `/submit` | `SubmitPage` — senior submission form | public (gate to seniors in prod) |
| `/admin/login` | `LoginPage` | public |
| `/admin` | `DashboardPage` — pending queue, upload, replace, delete | admin only (`RequireAdmin`) |
| `*` | `NotFound` | public |

Routing is in `src/App.tsx`. Student routes share `AppLayout` (sidebar on
desktop, bottom tab bar on mobile). Admin routes use a bare layout. The
`/browse` and `/submit` screens currently use a fixed demo semester id; in
production the browse path should carry programme/year/semester ids, for example
`/programmes/:p/years/:y/semesters/:s/subjects`.

---

## 6. TypeScript types

Full definitions in `src/types/index.ts`. Core entities:

```ts
type UserRole = "student" | "senior" | "admin";
interface User { id; name; email; role: UserRole; term?: string }

type TileColor = "blue" | "teal" | "pink" | "violet" | "amber" | "green";

interface Programme { id; name; slug; years: number; fileCount: number; color: TileColor }
interface Year { id; programmeId; number: number }
interface Semester { id; yearId; number: 1 | 2 }
interface Subject { id; semesterId; name; slug; topicCount; fileCount; color: TileColor }
interface Topic { id; subjectId; name; slug; fileCount; updatedAt: string }

type FileType = "pdf" | "notes" | "case_sim";
interface FileLocation { programme: string; year: number; semester: number; subject: string; topic: string }

interface FileVersion {
  id; version: number; uploaderId; uploaderName;
  createdAt: string; note?: string; sizeBytes: number; url: string;
}

interface ResourceFile {
  id; topicId; title; type: FileType;
  currentVersion: number; versions: FileVersion[];
  uploaderName; createdAt; updatedAt;
  pages?: number; sizeBytes: number; location: FileLocation;
}

type SubmissionStatus = "pending" | "approved" | "rejected";
interface Submission {
  id; title; type: FileType;
  submittedById; submittedByName; topicId; location: FileLocation;
  note?: string; replacesFileId?: string | null;
  fromVersion?: number; toVersion?: number;
  status: SubmissionStatus; createdAt: string;
}

interface SubmissionInput { title; type: FileType; topicId; note?: string; replacesFileId?: string | null; uploadId: string }
interface SearchFilters { programmeId?: string; year?: number; subjectId?: string; type?: FileType }
interface Paginated<T> { items: T[]; total: number; page: number; pageSize: number }
```

Suggested Postgres tables: `users`, `programmes`, `years`, `semesters`,
`subjects`, `topics`, `files`, `file_versions`, `submissions`. `files.current_version_id`
points at a row in `file_versions`. `submissions.replaces_file_id` is nullable.
Dates are ISO strings over the wire. `FileLocation` is a denormalised join the
API fills in for list and search rows, so the client never has to resolve the
hierarchy to render a row.

---

## 7. API endpoints

Base path `/api` (set `VITE_API_BASE` to override). All responses JSON. The
function names below are the methods in `src/lib/api.ts`, so each one maps to one
screen call.

### Catalogue (public)

| Method | Path | Request | Response | Used by |
|---|---|---|---|---|
| GET | `/programmes` | — | `Programme[]` | Home, Search filters |
| GET | `/semesters/:semesterId/subjects` | — | `Subject[]` | Browse |
| GET | `/subjects/:subjectId` | — | `Subject` | Subject page |
| GET | `/subjects/:subjectId/topics` | — | `Topic[]` | Subject page |
| GET | `/topics/:topicId` | — | `Topic` | Topic page |
| GET | `/topics/:topicId/files` | — | `ResourceFile[]` | Topic page |
| GET | `/files/:fileId` | — | `ResourceFile` | File view |
| GET | `/files/recent?limit=` | — | `ResourceFile[]` | Home |
| GET | `/files/:fileId/download` | — | `{ url: string }` or 302 to a signed URL | File view |

### Search (public)

| Method | Path | Query | Response |
|---|---|---|---|
| GET | `/search` | `q, programmeId?, year?, subjectId?, type?, page?, pageSize?` | `Paginated<{ file: ResourceFile }>` |

### Submissions (senior)

| Method | Path | Request | Response |
|---|---|---|---|
| POST | `/uploads` | multipart `file` | `{ uploadId: string }` |
| POST | `/submissions` | `SubmissionInput` | `Submission` (status `pending`) |

Two-step upload: POST the file to `/uploads`, then POST the submission metadata
with the returned `uploadId`. This keeps metadata JSON and lets the upload be
resumable or virus-scanned independently.

### Auth + admin (admin only; send the token as `Authorization: Bearer`)

| Method | Path | Request | Response |
|---|---|---|---|
| POST | `/auth/login` | `{ email, password }` | `{ token: string, user: User }` |
| GET | `/admin/stats` | — | `{ pending: number, files: number, addedThisTerm: number }` |
| GET | `/admin/submissions?status=pending` | — | `Submission[]` |
| POST | `/admin/submissions/:id/approve` | — | `{ ok: true, fileId: string }` |
| POST | `/admin/submissions/:id/reject` | `{ reason?: string }` | `{ ok: true }` |
| POST | `/admin/files` | `{ uploadId, title, type, topicId }` | `ResourceFile` |
| POST | `/admin/files/:id/versions` | `{ uploadId, note? }` | `ResourceFile` (new current version) |
| DELETE | `/admin/files/:id` | — | `{ ok: true }` |

Approving a submission with `replacesFileId` set should create a new
`file_version` on that file and bump `current_version`. Approving one without it
should create a new `file`. Both actions move the submission to `approved`.

---

## 8. Behaviour notes

- **Data layer swap**: replace each body in `src/lib/api.ts` with a `request()`
  call (the helper and `ApiError` are already there). Do not change the exported
  signatures; the screens depend on them. Delete `src/data/mock.ts` once done.
- **Loading / empty / error**: driven by the `useAsync` hook. A screen is never
  blank: it shows a skeleton, an error with retry, an empty state, or content.
  The Topic and Subject empty states deep-link to Submit.
- **Reduced motion**: the skeleton shimmer is turned off under
  `prefers-reduced-motion`; the resting state is a static grey block, so nothing
  is hidden when motion is off.
- **Accessibility**: real `<button>`, `<a>`, `<input>` + `<label>` throughout;
  icon-only buttons require a `label`; a global `:focus-visible` outline is in
  `index.css`; breadcrumbs, search and nav use the right landmarks and
  `aria-current`. Muted text (`--color-ink-3`) was set to pass 4.5:1 contrast on
  white.
- **Responsive**: mobile-first. `AppLayout` shows a bottom tab bar under `md`
  and a left sidebar at `md` and up; the header shows the search field on desktop
  and brand + search icon on mobile. Content is capped at a readable width.
- **Admin auth**: `src/lib/auth.ts` stores a token in `localStorage` and
  `RequireAdmin` redirects to `/admin/login`. This is a starter gate; move to an
  httpOnly cookie plus a server session for production, and check the role
  server-side on every `/admin/*` route.
- **Submit "new version of"**: when a senior picks an existing file, the
  submission carries `replacesFileId` and the admin queue shows a `v2 -> v3`
  badge. When they don't, it is a brand new tutorial.
- **Delete is confirmed client-side** and should be a soft delete server-side so
  version history is recoverable.
- **Icons** come from `lucide-react`. Programme and subject icons are mapped by
  slug in `src/lib/catalogIcons.tsx`; add new subjects there.
```
