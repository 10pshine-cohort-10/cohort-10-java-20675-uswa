# Contact Manager frontend

React (Vite) app for the Contact Management System.

## Run it

### 1. Start the backend

You need Java 17 and a SQL Server instance with an empty database named `contactdb`.

In a terminal, from the repository root, set the connection details and start the API on `http://localhost:8080`.

Windows (CMD):

```cmd
cd backend
set DB_URL=jdbc:sqlserver://localhost:1433;databaseName=contactdb;encrypt=true;trustServerCertificate=true
set DB_USERNAME=your_sql_user
set DB_PASSWORD=your_sql_password
set JWT_SECRET=a-long-random-string-of-at-least-32-characters
gradlew bootRun
```

macOS or Linux:

```bash
cd backend
export DB_URL="jdbc:sqlserver://localhost:1433;databaseName=contactdb;encrypt=true;trustServerCertificate=true"
export DB_USERNAME=your_sql_user
export DB_PASSWORD=your_sql_password
export JWT_SECRET=a-long-random-string-of-at-least-32-characters
./gradlew bootRun
```

### 2. Start the frontend

```bash
cd frontend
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
- `src/pages` screens (home, login, register, contacts, profile)
