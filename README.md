# Contact Management System

A web application where people register, log in and keep a private address book. Each contact has a name, a title, and up to 10 labeled email addresses and up to 10 labeled phone numbers.

The backend is a Spring Boot REST API with JWT authentication and a SQL Server database. The frontend is a React single-page app.

## Features

- Register with an email address, a phone number, or both, then log in with either one
- Change your password from the profile screen
- Contacts: create, view, update and delete
- Paginated contact list (10 per page, sorted by last name) with search by first or last name
- Each contact has up to 10 labeled emails (work, personal, other) and up to 10 labeled phone numbers (work, home, personal, mobile, other)
- Every contact belongs to one user; nobody else can see or change it
- Global error handling with one error format, and application logging with SLF4J and Logback

## Tech stack

| Area | Technology |
|---|---|
| Backend | Java 17, Spring Boot, Spring Security, Spring Data JPA and Hibernate |
| Database | SQL Server |
| Auth | JWT (JJWT), BCrypt password hashing |
| Logging | SLF4J with Logback (console and rolling file in `backend/logs/`) |
| Backend tests | JUnit 5, Mockito, MockMvc, H2 (in-memory, tests only) |
| Coverage | JaCoCo |
| Frontend | React 19, React Router, Vite, ESLint |
| Code quality | SonarQube |
| Version control | Git, feature branches and pull requests |

## Project structure

```
.
├── backend/                         Spring Boot API (Gradle)
│   └── src/main/java/com/tenpearls/contactmanagement/
│       ├── auth/                    register and login
│       ├── user/                    profile and change password
│       ├── contact/                 contacts CRUD, search and pagination
│       ├── security/                JWT service, request filter, security config
│       ├── config/                  CORS
│       └── common/                  exceptions, ApiResponse, shared helpers
├── frontend/                        React app (Vite)
│   └── src/{api,auth,components,pages}
├── sonar-project.properties         SonarQube settings
└── README.md
```

Each feature package (`auth`, `user`, `contact`) has its own `controller`, `service`, `dto` and, where it needs data, `repository` and `entity` packages.

## Getting started

### Prerequisites

- Java 17
- Node.js 20.19 or newer in the 20.x line, 22.13 or newer in the 22.x line, or 24 and newer (Node 21, 22.0 to 22.12 and 23 are not supported by the frontend tools)
- SQL Server, with an **empty database named `contactdb`** (the tables are created automatically on first start)

### 1. Start the backend

The app reads its settings from environment variables, so no secrets are stored in the repository.

| Variable | Meaning |
|---|---|
| `DB_URL` | JDBC URL, for example `jdbc:sqlserver://localhost:1433;databaseName=contactdb;encrypt=true;trustServerCertificate=true` |
| `DB_USERNAME` | SQL Server login |
| `DB_PASSWORD` | SQL Server password |
| `JWT_SECRET` | A random string of at least 32 characters used to sign tokens. Generate your own (see below) |

Windows (CMD):

```cmd
cd backend
set DB_URL=jdbc:sqlserver://localhost:1433;databaseName=contactdb;encrypt=true;trustServerCertificate=true
set DB_USERNAME=your_sql_user
set DB_PASSWORD=your_sql_password
set JWT_SECRET=replace_me
gradlew bootRun
```

macOS or Linux:

```bash
cd backend
export DB_URL="jdbc:sqlserver://localhost:1433;databaseName=contactdb;encrypt=true;trustServerCertificate=true"
export DB_USERNAME=your_sql_user
export DB_PASSWORD=your_sql_password
export JWT_SECRET=replace_me
./gradlew bootRun
```

`replace_me` is only a placeholder: it is too short, so the app refuses to start with it. Replace it with your own secret of at least 32 characters, made with a password generator or with `openssl rand -base64 48`. Never reuse a secret that is written in this README, and never commit yours.

The API runs on `http://localhost:8080`.

### 2. Start the frontend

The backend keeps its terminal busy, so open a **new terminal in the repository root** (leave the backend running in the first one) and run:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. To use a different API address, set `VITE_API_URL` (see `frontend/README.md`).

## API overview

All endpoints are under `/api`. Everything except `/api/auth/**` needs the header `Authorization: Bearer <token>`.

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create an account with an email and/or phone; returns a token |
| POST | `/api/auth/login` | Log in with `identifier` (email or phone) and `password`; returns a token |
| GET | `/api/users/me` | The logged-in user's profile |
| PUT | `/api/users/me/password` | Change password (`currentPassword`, `newPassword`) |
| GET | `/api/contacts?page=0&size=10&search=ali` | Paginated list, optional search by first or last name |
| GET | `/api/contacts/{id}` | One contact |
| POST | `/api/contacts` | Create a contact |
| PUT | `/api/contacts/{id}` | Update a contact (its emails and phones are replaced) |
| DELETE | `/api/contacts/{id}` | Delete a contact |

Every response, including errors, uses the same envelope:

```json
{ "success": true, "message": "Success", "data": { }, "timestamp": "2026-12-30T10:00:00Z" }
```

Validation errors return status 400 with `"data": { "fieldName": "message" }`. A contact that belongs to someone else returns 404.

## Tests and coverage

The backend tests use an in-memory H2 database, so SQL Server is not needed to run them.

```bash
cd backend
./gradlew test        # on Windows: gradlew test
```

This runs the unit tests (services, with Mockito), the repository tests, and the API tests (controllers, validation, security and error handling, with MockMvc). It also writes the JaCoCo coverage report:

- HTML for reading: `backend/build/reports/jacoco/test/html/index.html`
- XML for SonarQube: `backend/build/reports/jacoco/test/jacocoTestReport.xml`

Frontend checks:

```bash
cd frontend
npm run lint
npm run build
```

## Code quality with SonarQube

The repository root has a `sonar-project.properties` file that analyses the Java backend and the React frontend together.

1. Start a SonarQube server, for example with Docker:
   ```bash
   docker run -d --name sonarqube -p 9000:9000 sonarqube:community
   ```
   Open `http://localhost:9000`, log in with `admin` / `admin` and set a new password.
2. Create a project with the key `contact-management` and generate a token (My Account, Security).
3. Run the backend tests so the coverage report exists:
   ```bash
   cd backend
   ./gradlew test
   cd ..
   ```
4. Install the [SonarScanner CLI](https://docs.sonarsource.com/sonarqube-server/latest/analyzing-source-code/scanners/sonarscanner/) and run it from the repository root:
   ```bash
   sonar-scanner -Dsonar.token=YOUR_TOKEN
   ```
5. Open the project dashboard at `http://localhost:9000/dashboard?id=contact-management`.

Java and JavaScript are analysed with SonarQube's default "Sonar way" rules. The project-specific settings are in `sonar-project.properties`:

- generated and build output is excluded
- entry point, DTOs, entities, configuration and the frontend are left out of the coverage figure (the frontend has no unit tests yet)
- the React prop-types rule (`javascript:S6774`) is switched off because the project does not use PropTypes

Never commit a token. Pass it on the command line as shown above.

## Git workflow

- `main` always holds reviewed code; nobody commits to it directly
- Each feature is built on its own branch and merged through a pull request
- Pull requests are reviewed by the mentor, and CodeRabbit adds an automated review

## Known limitations and ideas for later

- Login attempts are not rate limited
- Registering does not verify that the email address or phone number belongs to the user
- A token stays valid until it expires (1 hour), even after a password change
- Two simultaneous edits to the same contact are not guarded against (no optimistic locking)
- Contact export and import (the optional feature) is not implemented
- The frontend has no automated tests yet
