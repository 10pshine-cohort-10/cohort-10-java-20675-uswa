# Contact Manager frontend

React (Vite) app for the Contact Management System.

## Run it

1. Start the backend (see the root README) so the API is on `http://localhost:8080`.
2. Install and start the frontend:

```bash
npm install
npm run dev
```

The app opens on `http://localhost:5173`.

To point at a different backend, set `VITE_API_URL` (for example in a `.env` file):

```
VITE_API_URL=http://localhost:8080
```

## Scripts

- `npm run dev` start the dev server
- `npm run build` production build
- `npm run lint` run ESLint

## Structure

- `src/api` fetch wrapper and API calls
- `src/auth` auth context, provider and protected route
- `src/components` shared UI (layout, modal, form field, alert)
- `src/pages` screens (login, register, contacts, profile)
