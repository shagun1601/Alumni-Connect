# Project Report: Verified Alumni Mentorship Matching and Engagement Platform (AlumniConnect)

**Repository:** [https://github.com/shagun1601/Alumni-Connect.git](https://github.com/shagun1601/Alumni-Connect.git)  
**Live Frontend (Vercel):** [https://alumni-connect-alpha-five.vercel.app](https://alumni-connect-alpha-five.vercel.app)  
**Live Backend API (Render):** [https://alumni-connect-sgl7.onrender.com](https://alumni-connect-sgl7.onrender.com) (`GET /health`, `/api/v1/*`)  
**Cloud Database:** MongoDB Atlas (`alumni_mentorship`)  

---

## 1. Executive Summary

**AlumniConnect** is a full-stack, role-governed university mentorship platform designed to connect students with institutionally verified alumni mentors based on career goals, technical skills, target industry, desired role, and availability.

Unlike ad-hoc directories or informal social networking outreach that overwhelm alumni and expose personal contact details, AlumniConnect enforces two foundational engineering invariants across every API and UI layer:
1. **Mentor Time Protection:** Strict concurrent mentee caps enforced via atomic MongoDB conditional updates, student pending-request throttling, automatic request expiry, one-click pause/resume controls, and effortless request declining.
2. **Alumni Privacy Guarantee (Zero Contact Leakage):** Centralized DTO serialization ensures alumni email addresses, phone numbers, and institutional identifiers are never returned in any student-facing API response.

The platform is deployed live with a **Next.js 14 App Router** frontend on **Vercel**, a **Node.js + Express + TypeScript** REST API on **Render**, and a persistent **MongoDB Atlas** cloud database seeded with **61 user records** (including **52 verified alumni mentors** across diverse industries).

---

## 2. Problem Statement & Objectives

### 2.1 Challenges in Traditional Alumni Mentoring
- **Unstructured Outreach:** Students cold-message alumni on LinkedIn or email, leading to uneven distribution and mentor burnout.
- **Lack of Verification:** Students cannot verify whether a mentor genuinely graduated from the institution or holds relevant industry experience.
- **No Capacity Controls:** Popular alumni become overloaded and disengage from the programme.
- **Zero Institutional Visibility:** Alumni relations and placement teams lack structured data on active mentorships, session completion, goal progress, and inactive pairings.

### 2.2 Core Objectives
- Verify alumni identity through an officer-reviewed approval workflow backed by an audit trail.
- Provide explainable, multi-factor mentor recommendations with transparent score breakdowns.
- Protect mentor bandwidth using atomic concurrency limits, request throttling, and auto-expiry.
- Support structured mentoring workflows inside the platform: session scheduling, career goals, action items, in-app messaging, and bidirectional feedback.
- Give Alumni Relations Officers, Placement Officers, and Administrators role-scoped analytics and governance controls.

---

## 3. System Architecture & Cloud Deployment

```mermaid
flowchart LR
    User[Browser / Client] -->|HTTPS| Vercel["Vercel<br/>Next.js 14 App Router + Tailwind + Recharts"]
    Vercel -->|REST /api/v1<br/>JWT Bearer + Secure SameSite=None Cookie| Render["Render<br/>Node.js + Express + TypeScript API"]
    Render -->|Mongoose ODM| Atlas["MongoDB Atlas<br/>alumni_mentorship (14 Collections)"]
```

### 3.1 Production Deployment Configuration
- **Frontend (`client/`):** Hosted on **Vercel** (`https://alumni-connect-alpha-five.vercel.app`), built with Next.js 14 (`NEXT_PUBLIC_API_URL=https://alumni-connect-sgl7.onrender.com/api/v1`).
- **Backend (`server/`):** Hosted on **Render** (`https://alumni-connect-sgl7.onrender.com`), running compiled TypeScript (`node dist/server.js`) in `NODE_ENV=production` with `trust proxy` enabled, Helmet security headers, strict CORS (`CLIENT_URL=https://alumni-connect-alpha-five.vercel.app`), and rate limiting.
- **Database:** Hosted on **MongoDB Atlas** (`alumni_mentorship` isolated database), with Mongoose `autoIndex: true` compound and unique indexes.

---

## 4. Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript (Strict), Tailwind CSS, Lucide React, Recharts, React Hook Form, Zod |
| **Backend** | Node.js, Express.js, TypeScript (Strict), REST API (`/api/v1`), Zod request validation, JWT (`httpOnly` cookies + Bearer fallback), `bcryptjs`, Helmet, `express-rate-limit` |
| **Database** | MongoDB Atlas / MongoDB 8.2, Mongoose ODM (`14` collections) |
| **Testing** | Vitest `2.1.8`, Supertest `7.0.0`, V8 Coverage |
| **Hosting & VCS** | GitHub (`shagun1601/Alumni-Connect`), Vercel, Render, MongoDB Atlas |

---

## 5. User Roles & Separation of Duties (RBAC)

Server-side middleware (`authenticate` + `requireRoles` in `server/src/middleware/auth.ts`) enforces strict least-privilege separation across **5 distinct roles**:

| Role | Primary Responsibilities | Key Restrictions |
| :--- | :--- | :--- |
| **`STUDENT`** | Build career profile, view explainable matches, send throttled requests, schedule sessions, track goals/action items, message active mentors, submit feedback | Cannot access alumni email/phone/institutional ID, other students' profiles, verification queues, or admin controls |
| **`ALUMNI_MENTOR`** | Submit alumni verification, configure max concurrent mentees & availability windows, pause/resume availability, accept/decline requests, log sessions & notes, message mentees | Only appears in discovery once verified; cannot self-verify or assign privileged roles |
| **`ALUMNI_OFFICER`** | Review alumni verification requests with audit-logged approve/reject decisions, monitor mentor capacity utilization and engagement decay, view & export programme analytics | Cannot modify system matching weights, promote users to Admin, or access system security logs |
| **`PLACEMENT_OFFICER`** | Read-only access to programme-level participation statistics, career outcomes, and CSV analytics exports | Cannot approve verifications, edit user profiles, view private messages, or view alumni personal contact info |
| **`ADMIN`** | Manage user roles and account status, configure matching weights/request limits/expiry/inactivity thresholds, inspect audit logs, trigger maintenance jobs | Full governance role; separated from regular public registration |

---

## 6. Database Design (14 Collections)

Persistence is modeled across 13 Mongoose files producing **14 MongoDB collections**:
1. `users` — Core identity, hashed password (`bcryptjs`), role, account status
2. `studentprofiles` — Degree, department, academic year, skills, target industries, roles, career goals
3. `alumnusprofiles` — Graduation year, company, role, industry, skills, mentoring topics, `maxConcurrentMentees`, `currentMenteesCount`, `availabilityWindows`, `mentoringStatus`, `verificationStatus`
4. `verificationrequests` — Institutional verification submissions, reviewer, decision timestamp, and notes
5. `mentorshiprequests` — Student-to-mentor requests with `objective`, `targetTopics`, `status`, `declineReason`, and `expiresAt`
6. `mentorships` — Active/completed mentoring relationships, `lastActivityAt`, `engagementHealth`
7. `sessions` — Scheduled sessions, timestamps, duration, meeting link, status, participant notes
8. `goals` — Career goals tied to a mentorship
9. `actionitems` — Granular tasks linked to goals (`Goal.ts`)
10. `feedbacks` — Bidirectional ratings and comments
11. `messages` — In-platform messages scoped strictly to authorized mentorship participants
12. `notifications` — In-app alerts (request status, session reminders, engagement check-ins)
13. `systemsettings` — Dynamic configuration (`MATCHING_WEIGHTS`, `MAX_STUDENT_PENDING_REQUESTS`, `REQUEST_EXPIRY_DAYS`, `ENGAGEMENT_INACTIVITY_DAYS`)
14. `auditlogs` — Immutable audit entries for registrations, logins, verification decisions, role updates, and setting changes

---

## 7. Core Engineering Implementations

### 7.1 Zero Contact Leakage (`server/src/utils/serializers.ts`)
All mentor profiles returned to students pass through `serializeMentorProfile`, which maps documents into `PublicMentorDTO`—explicitly omitting `email`, `phoneNumber`, and `institutionalId`. Verified across 6 automated tests in `server/tests/privacy.test.ts`.

### 7.2 Atomic Capacity Enforcement (`server/src/services/request.service.ts`)
To prevent race conditions when multiple requests are accepted concurrently for a mentor's final slot, acceptance uses an atomic MongoDB conditional update:
```ts
const updatedAlumnus = await AlumnusProfileModel.findOneAndUpdate(
  {
    userId: mentorId,
    $expr: { $lt: ['$currentMenteesCount', '$maxConcurrentMentees'] },
  },
  { $inc: { currentMenteesCount: 1 } },
  { new: true }
);
```
If no document matches, the service throws HTTP `409 Conflict`, preventing overbooking. Validated under simultaneous `Promise.all` requests in `server/tests/capacity-concurrency.test.ts`.

### 7.3 Explainable Matching Engine (`server/src/services/matching.service.ts`)
1. **Eligibility Pre-Filter Gate:** Excludes mentors who are unverified, `PAUSED`, or at capacity (`currentMenteesCount >= maxConcurrentMentees`).
2. **Weighted Scoring (0–100, clamped `25–99`):**
   - Career Goals & Topics: **30%** (`0.30`)
   - Skills & Expertise: **25%** (`0.25`)
   - Industry Alignment: **20%** (`0.20`)
   - Target Role Alignment: **15%** (`0.15`)
   - Availability Windows: **10%** (`0.10`)
3. **Human-Readable Explanation:** Outputs the exact breakdown, matched skills/topics, and a natural-language explanation string.

### 7.4 Lifecycle Automation & Engagement Health
- **Request Expiry (`RequestService.processExpiredRequests`):** Automatically transitions overdue `PENDING` requests past `expiresAt` to `EXPIRED`.
- **Engagement Decay (`EngagementService.runEngagementAudit`):** Classifies active mentorships as `HEALTHY`, `NEEDS_ATTENTION`, or `INACTIVE` based on `lastActivityAt` vs configurable inactivity thresholds, issuing check-in notifications.

---

## 8. Testing & Verification Results

### 8.1 Automated Backend Test Suite (`npm --prefix server test`)
**7 Test Files · 35 / 35 Tests Passing (100% Pass Rate)**

| Suite | Tests | Verified Guarantees |
| :--- | :---: | :--- |
| `auth.test.ts` | 6 | Registration, duplicate email rejection, login, invalid credentials, `401` & `403` guards |
| `verification.test.ts` | 5 | Officer queue access, student forbidden, unverified mentor hidden from search, approval flow |
| `matching.test.ts` | 5 | Descending rank order, paused/full mentor exclusion, transparent score breakdown |
| `requests.test.ts` | 6 | Request creation, duplicate prevention, unauthorized acceptance denial, expiry, acceptance |
| `capacity-concurrency.test.ts` | 1 | 5 concurrent accepts on capacity `1` → exactly 1 succeeds (`200`), 4 fail (`409`) |
| `privacy.test.ts` | 6 | Confirms `email`, `phoneNumber`, `institutionalId` absent across all student endpoints |
| `sessions-goals-feedback.test.ts` | 6 | Session scheduling, conflict detection, goals/action items, duplicate feedback block, chat |

### 8.2 Live Production Verification
- **Frontend (`https://alumni-connect-alpha-five.vercel.app`):** Verified `200 OK` on `/` and `/login`, with production API URL baked in and demo credentials removed.
- **CORS & Auth (`https://alumni-connect-sgl7.onrender.com`):** Verified `204` preflight and `200 OK` login/recommendations with `Access-Control-Allow-Origin: https://alumni-connect-alpha-five.vercel.app` and `Secure; SameSite=None` HTTP-only cookies.

---

## 9. EduRev Alignment & Future Roadmap

The project maps directly to **EduRev P11 – Alumni Mentorship and Career Network (Track J, Path J2)**. Future production enhancements identified against the full EduRev Common Engineering Standard (CES) include:
- Containerization (`Dockerfile` + `docker-compose.yml`) and GitHub Actions CI/CD pipeline
- Redis + BullMQ workers for distributed rate limiting and scheduled jobs
- Socket.IO real-time messaging and Google/Outlook Calendar OAuth sync
- Machine-readable OpenAPI 3.1 specification (`/api-docs`), Pino structured logging, and Playwright E2E tests
- Multi-tenant `institutionId` partitioning across collections

---

## 10. Quick Reference Links

- **GitHub Repository:** [https://github.com/shagun1601/Alumni-Connect.git](https://github.com/shagun1601/Alumni-Connect.git)
- **Live Web App:** [https://alumni-connect-alpha-five.vercel.app](https://alumni-connect-alpha-five.vercel.app)
- **Live API Health Endpoint:** [https://alumni-connect-sgl7.onrender.com/health](https://alumni-connect-sgl7.onrender.com/health)
