# CantoX Super Admin

The admin dashboard for CantoX. Admins sign in with Google and manage the wedding templates in the couples' template library: name, slug, description, banners, Free/Premium and whether the template is active.

Styling (colours, fonts) is customised by couples on the website, so the admin doesn't edit it. `customizationSchema` is passed through untouched.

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

The backend's admin frontend URL must be `http://localhost:5174` in development, so Google sign-in returns to `/auth/callback` here.

## What's in it

- **Sign in**: "Continue with Google" (full-page redirect to the backend), `/auth/callback` confirms the cookies, session checked on reload, one shared refresh on 401, signed out when refresh fails. Tokens are httpOnly cookies, never in JS.
- **Dashboard**: template counts (total, active, inactive, premium) and recently updated templates.
- **Templates** (`/templates`): table with search, Active/Inactive tabs and a tier filter. Row actions: edit, make free/premium, activate/deactivate. Quick actions ask for an audit reason in a dialog with a prefilled default.
- **Template form** (`/templates/new`, `/templates/:id/edit`): details (name, auto-generated slug, description), desktop and mobile banners (upload to `/upload` or paste a URL), Premium and Active switches, and a required reason. Edits send only the changed fields. Unsaved-changes warning.
- **Settings**: sign out, API base, backend health check.
- **Feedback**: react-hot-toast for every save, status change and error.

## Backend API

All under `/api/v1`. Responses are wrapped as `{ data, message? }` (unwrapped in `src/api/client.ts`). Errors as `{ error: { code, message } }`; validation errors send `message` as an array.

| Method & path | Body | Used for |
| --- | --- | --- |
| `GET /admin/auth/google` | | Sign in (full-page navigation, 302 to Google) |
| `GET /admin/auth/google/callback` | | Backend sets the admin cookies, 302 to `/auth/callback`. 403 if the email is not allowlisted |
| `POST /admin/auth/refresh` | | Rotates cookies; 401 when signed out. Also confirms the session (there is no admin `/me`) |
| `POST /admin/auth/logout` | | Sign out |
| `GET /admin/templates` | | Templates list and dashboard (inactive included; filtered on the client) |
| `GET /admin/templates/:id` | | Edit form |
| `POST /admin/templates` | `{ name, slug, description, desktopBanner, mobileBanner, isPremium, reason }` | Create. Followed by `PATCH { active: false, reason }` if the admin switched Active off |
| `PATCH /admin/templates/:id` | changed fields, optional `active`, and `reason` | Edit, make free/premium, activate |
| `DELETE /admin/templates/:id` | `{ reason }` | Deactivate (soft delete). There is no permanent delete |
| `POST /upload` | multipart `file`, `folder` | Banner uploads → `{ url }` |
| `GET /health` | | Wakes the backend on the login page; Settings health check |

## Structure

```text
src/
  api/            axios client (cookie auth + refresh), services: auth, templates, upload
  components/
    common/       image field, status/tier chips, reason dialog
    layout/       sidebar, header, protected route
  lib/            formatting, return path after sign-in
  pages/          Login, AuthCallback, Overview, Templates, TemplateForm, Settings
  redux/          store, auth slice, templatesApi (RTK Query)
  types/          backend-shaped Template types
```
