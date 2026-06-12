# Online Quiz Platform Backend

## Project Overview

Online Quiz Platform built using:

* Node.js
* Express.js
* TypeScript
* MySQL
* TypeORM
* JWT Authentication

This backend provides core quiz platform functionality for users and administrators.

### Current Capabilities

* User registration and login
* Email verification with resend support
* JWT access and refresh token handling
* Profile management and avatar upload
* Password reset flow
* Quiz creation, update, delete, publish/unpublish
* Public quiz listing and quiz detail retrieval

---

## Current Development Status

### Phase 1 - Project Stabilization

Status: ✅ Completed

Implemented:

* TypeScript setup with `nodenext`
* ESM module support (`type: module`)
* Express application and middleware structure
* Environment validation for required variables
* MySQL connection and TypeORM data source guard
* Health and status endpoints

---

### Phase 2 - Authentication & Profile Management

Status: ✅ Completed

Implemented:

* User signup and login
* Email verification flow
* Resend verification endpoint
* Refresh token issue and rotation
* Logout and token revocation
* Profile endpoints: current user, update profile, password change
* Avatar upload via Multer
* Password reset request and reset endpoints

---

### Phase 3 - Quiz Management APIs

Status: 🚧 In Progress

Implemented:

* Quiz entity model
* Quiz repository CRUD operations
* Quiz service for create, get, update, delete, and publish
* Quiz controller and API routes
* Public listing of published quizzes

Pending:

* Question management APIs
* Quiz attempt and scoring engine
* Leaderboard and analytics endpoints
* Admin dashboard and advanced role checks

---

## API Endpoints

### Auth

* `POST /api/auth/register`
* `POST /api/auth/login`
* `GET /api/auth/verify-email?token=...`
* `POST /api/auth/refresh-token`
* `POST /api/auth/logout`
* `POST /api/auth/resend-verification`
* `POST /api/auth/forgot-password`
* `POST /api/auth/reset-password`
* `GET /api/auth/me`

### Profile

* `GET /api/profile/me`
* `PUT /api/profile`
* `PUT /api/profile/password`
* `POST /api/profile/avatar`

### Quiz

* `GET /api/quizzes`
* `GET /api/quizzes/:id`
* `POST /api/quizzes`
* `PUT /api/quizzes/:id`
* `DELETE /api/quizzes/:id`
* `PATCH /api/quizzes/:id/publish`

---

## Tech Stack

### Backend

* Node.js
* Express.js
* TypeScript
* TypeORM
* MySQL

### Security

* bcrypt for password hashing
* JWT for authentication
* SHA-256 hashed password reset tokens

### File Uploads

* Multer for avatar uploads

---

## Folder Structure

```text
src
│
├── config
├── constants
│   └── enums
├── controllers
├── database
│   ├── migrations
│   └── seeds
├── entities
├── errors
├── interfaces
├── middlewares
├── repositories
├── routes
├── services
├── types
├── utils
├── validators
│
├── app.ts
└── server.ts
```

---

## Notes

* Quiz creation supports entity-level CRUD, but separate question management is still pending.
* Avatar uploads are served from `/uploads/avatars`.
* Email delivery logs reset and verification links when SMTP is not configured.

---

## Getting Started

1. Copy `.env.example` to `.env`
2. Set required vars: `JWT_SECRET`, `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `APP_URL`
3. Configure SMTP if email sending is required
4. Install dependencies:

```bash
npm install
```

5. Run migrations:

```bash
npm run migration:run
```

6. Start the server:

```bash
npm run dev
```

---

## Database Tables (Planned)

### users

Stores user information.

### quizzes

Stores quiz metadata.

### questions

Stores quiz questions.

### question_options

Stores answer options.

### quiz_attempts

Stores quiz submissions.

### attempt_answers

Stores selected answers and review snapshots.

---

## Review Mistakes Design

To preserve historical attempts:

Attempt answers store:

```text
questionTextSnapshot
selectedOptionIds
correctOptionIds
isCorrect
```

This ensures users can review old quiz attempts even after questions are edited.

---

## Leaderboard Logic

Sort Order:

1. Highest Score
2. Lowest Time Taken
3. Earliest Submission

---

## Future Milestones

### Backend

* Create QuizAttempt Entity
* Create AttemptAnswer Entity
* Generate Migration
* Run Migration
* Repositories
* Services
* Controllers
* Authentication Module
* Quiz Module
* Attempt Module
* Leaderboard Module

### Frontend

* React Setup
* Authentication Screens
* Quiz Screens
* Dashboard
* Admin Panel
* Leaderboard
* User Profile

---

## Notes

* Tables will be created using TypeORM migrations.
* synchronize=true will never be used.
* Schema changes must go through migrations.
* Database tables are created once and version controlled.
