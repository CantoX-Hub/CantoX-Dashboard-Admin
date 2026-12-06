# CantoX Super Admin

The admin dashboard for CantoX. Admins sign in with email and password and manage the wedding templates in the couples' template library: name, slug, description, banners, Free/Premium, library order and status (draft → active → retired).

Couples pick colours and fonts on the website. Which ones they may change is the template's `customizationSchema`, and the admin sets it automatically: a template whose slug matches one of the website's designs (`gold-black`, `ivory-green`, `gold-black-cream`, `burgundy-navy-blue`) gets that design's schema from `src/lib/designSchemas.ts`. A slug with no design shows a warning, since couples won't see it in the library.

React 19 · Vite · TypeScript · MUI · Tailwind v4 · Redux Toolkit (RTK Query) · axios · react-hot-toast

## Run it

```bash
npm install
cp .env.example .env.local   # optional, the defaults work
npm run dev                  # http://localhost:5174
```

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | empty | Backend origin. Empty uses `/api/v1` through the Vite dev proxy (keeps the auth cookies first-party) |
| `BACKEND_URL` | `https://cantox-backend.onrender.com` | Dev proxy target |

Admin accounts are created on the backend; there is no sign-up in the dashboard.

## What's in it

- **Sign in**: email and password form with validation and show/hide password. The session is restored on reload with `GET /admin/auth/me`; a 401 triggers one shared refresh, then signs the admin out if that fails. Suspended accounts see the backend's message. Tokens are httpOnly cookies, never in JS.
- **Dashboard**: template counts (total, active, inactive, premium) and recently updated templates.
- **Templates** (`/templates`): table with search, Draft/Active/Retired tabs and a tier filter, in library order. Row actions: edit, make free/premium, activate (drafts), retire (can't be undone). Quick actions ask for an audit reason in a dialog with a prefilled default.
- **Template form** (`/templates/new`, `/templates/:id/edit`): details (name, auto-generated slug, description), desktop and mobile banners (upload to `/admin/upload` or paste a URL), Premium switch, library order, status with Activate/Retire (or "Add to the library now" when creating), and a required reason. Shows which website design the slug uses. Edits send only the changed fields, plus the design's schema when the saved one doesn't match it. Unsaved-changes warning.
- **Settings**: sign out, API base, backend health check.
- **Feedback**: react-hot-toast for every save, status change and error.

## Backend API

All under `/api/v1`. Responses are wrapped as `{ data, message? }` (unwrapped in `src/api/client.ts`). Errors as `{ error: { code, message } }`; validation errors send `message` as an array.

| Method & path | Body | Used for |
| --- | --- | --- |
| `POST /admin/auth/login` | `{ email, password }` | Sign in. Sets the cookies, returns `{ message, admin }`. 401 wrong credentials, 403 suspended |
| `GET /admin/auth/me` | | Restore the session on load; profile in the header and Settings |
| `POST /admin/auth/refresh` | | Rotates cookies after a 401 (one shared call) |
| `POST /admin/auth/logout` | | Sign out |
| `GET /admin/templates` | | Templates list and dashboard (draft, active and retired; filtered on the client) |
| `GET /admin/templates/:id` | | Edit form |
| `POST /admin/templates` | `{ name, slug, description, desktopBanner, mobileBanner, isPremium, customizationSchema?, reason }` (schema when the slug has a design) | Create (as a draft). Followed by `activate` when "Add to the library now" is on |
| `PATCH /admin/templates/:id` | changed fields (incl. `sortOrder`), `customizationSchema` when it differs from the design, and `reason` | Edit, make free/premium |
| `POST /admin/templates/:id/activate` | `{ reason }` | Draft → active. 400 if already active or retired |
| `POST /admin/templates/:id/retire` | `{ reason }` | Retire (hidden for good; existing sites keep working) |
| `POST /admin/upload` | multipart `file`, optional `folder` (default `templates`) | Banner uploads → `{ url }`. 400 if no file |
| `GET /health` | | Wakes the backend on the login page; Settings health check |

## Structure

```text
src/
  api/            axios client (cookie auth + refresh), services: auth, templates, upload
  components/
    common/       image field, status/tier chips, reason dialog
    layout/       sidebar, header, protected route
  lib/            formatting, asset helpers, website design schemas
  pages/          Login, Overview, Templates, TemplateForm, Settings
  redux/          store, auth slice, templatesApi (RTK Query)
  types/          backend-shaped Template types
```
