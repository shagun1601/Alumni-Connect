# Verified Alumni Mentorship Matching and Engagement Platform

A production-grade, university-level web platform that connects higher-education students with verified alumni mentors based on career objectives, professional expertise, and structured capacity controls.

Built with **Next.js 14 (App Router)**, **TypeScript (Strict Mode)**, **Tailwind CSS**, **Node.js / Express**, **MongoDB Atlas / Local**, and **Vitest**.

---

## 🌟 Key Highlights & Engineering Features

### 1. Zero Contact Leakage & Privacy First
- **FERPA & Institutional Privacy Standards:** Mentors' email addresses, phone numbers, and institutional student IDs are strictly confidential.
- **Air-Gapped Communication:** Mentors and students interact exclusively through secure in-app messaging, structured session scheduling, and transparent goal tracking.
- **Automated Verification:** Verified by an automated test suite asserting that contact details are absent across all student-facing endpoints.

### 2. Atomic Capacity & Concurrency Protection
- **No Overbooking:** Mentors define their strict capacity (`maxConcurrentMentees`).
- **Atomic Concurrency Control:** Conditional MongoDB atomic updates (`$expr: { $lt: ['$currentMenteesCount', '$maxConcurrentMentees'] }`) eliminate race conditions under concurrent acceptance requests.
- **One-Click Pause:** Mentors can pause incoming requests with one click without losing existing mentees.

### 3. Explainable Matching Engine
- **Transparent Scoring (0–100):** Weighted multi-dimensional scoring across Target Role (25%), Industry Alignment (25%), Skill Intersection (25%), Mentorship Topics (15%), and Availability (10%).
- **Eligibility Pre-Filtering:** Unverified, paused, or full-capacity mentors are safely filtered out before ranking.
- **Human-Readable Explanations:** Every match card highlights why a mentor is recommended.

### 4. End-to-End Mentorship Lifecycle
- **Throttled Request Workflow:** Configurable pending request limits (default: 3) prevent spam. Requests auto-expire after a configurable duration (default: 7 days).
- **Session Scheduling:** Integrated calendar booking with meeting links and overlap prevention.
- **Goal & Action Item Tracking:** Milestone management with completion statuses and action checklists.
- **Continuous Feedback:** 5-star rating and qualitative feedback collected post-mentorship.

### 5. Institutional Governance & Analytics
- **Alumni Relations Queue:** Verification pipeline with institutional ID matching, credential inspection, and audit-logged decisions.
- **Programme & Placement Analytics:** Interactive charts powered by **Recharts** displaying mentor capacity utilization, student engagement distributions, and top in-demand skills.
- **Engagement Health Monitoring:** Automatic detection of inactive relationships (>14 days without sessions) for officer intervention.

---

## 🏗️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript (Strict), Tailwind CSS, Lucide React, Recharts |
| **Backend** | Node.js, Express.js, TypeScript (Strict), RESTful Architecture, Zod Validation, JWT (HTTP-Only Cookies), bcrypt |
| **Database** | MongoDB 8.2 / Atlas, Mongoose ODM, Compound & Unique Indexes |
| **Testing** | Vitest 2.1.8, Supertest 7.0.0, 35 Integration & Concurrency Tests |
| **DevOps** | Native Windows / Linux Daemons, Clean Environment Separation |

---

## 👥 Seeded Demo Accounts

The database includes 61 accounts, including **52 realistic, verified alumni mentors** across 12 industries. Use these pre-configured credentials to evaluate each role:

| Role | Email | Password | Primary Capabilities |
| :--- | :--- | :--- | :--- |
| **Student** | `alex.chen@student.edu` | `Password123!` | Explore matches, request mentors, schedule sessions, track goals. |
| **Alumni Mentor** | `rohan.mehta@alumni.edu` | `Password123!` | Accept/decline requests, manage capacity, conduct sessions, messaging. |
| **Alumni Officer** | `officer@university.edu` | `Password123!` | Review pending alumni verifications, monitor engagement & at-risk pairs. |
| **Placement Officer** | `placement@university.edu` | `Password123!` | View aggregated career outcomes, placement correlations, and trends. |
| **Administrator** | `admin@university.edu` | `Password123!` | User governance, matching weight configurations, system audit logs. |

*Quick login buttons are also available directly on the homepage for fast testing.*

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18.0.0 or later)
- MongoDB (v6.0 or later, local instance or MongoDB Atlas URI)

### 1. Clone & Configure Environment Variables
```bash
# Backend Environment
cp server/.env.example server/.env
# Verify PORT=5000 and MONGODB_URI=mongodb://127.0.0.1:27017/alumni_mentorship

# Frontend Environment
cp client/.env.example client/.env.local
# Verify NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

### 2. Install Dependencies
```bash
npm --prefix server install
npm --prefix client install
```

### 3. Seed the Database
Populates system settings, test users, and **52 verified alumni mentors**:
```bash
npm --prefix server run seed
```

### 4. Run the Servers

**Start MongoDB (Local):**
```bash
mongod --dbpath ./data/db --port 27017
```

**Start Backend API (Port 5000):**
```bash
npm --prefix server run dev
# Or production build:
npm --prefix server run build && npm --prefix server start
```

**Start Next.js Frontend (Port 3000):**
```bash
npm --prefix client run dev
# Or production build:
npm --prefix client run build && npm --prefix client start
```

Open your browser to [http://localhost:3000](http://localhost:3000).

---

## 🧪 Automated Testing

The backend includes a comprehensive suite of 35 automated tests covering authentication, verification, matching, request lifecycles, capacity concurrency under high load, privacy assertions, and session management.

Run tests:
```bash
npm --prefix server test
```

Generate coverage report:
```bash
npm --prefix server run test:coverage
```

### Test Suite Summary:
```text
✓ tests/auth.test.ts (6 tests)
✓ tests/verification.test.ts (5 tests)
✓ tests/matching.test.ts (5 tests)
✓ tests/requests.test.ts (6 tests)
✓ tests/capacity-concurrency.test.ts (1 test)
✓ tests/privacy.test.ts (6 tests)
✓ tests/sessions-goals-feedback.test.ts (6 tests)

Test Files  7 passed (7)
     Tests  35 passed (35)
  Duration  ~5.2s
```

---

## 📁 Repository Directory Structure

```text
Project_exemption/
├── client/                     # Next.js 14 App Router Frontend
│   ├── src/
│   │   ├── app/                # Route segments (student, mentor, officer, admin)
│   │   ├── components/         # Presentation components & responsive navbar
│   │   ├── context/            # Authentication & RBAC state management
│   │   ├── lib/                # API client with credentials & cookie support
│   │   └── types/              # Client-side domain interfaces
│   ├── package.json
│   └── tsconfig.json
├── server/                     # Express.js REST API Backend
│   ├── src/
│   │   ├── config/             # Environment & database configuration
│   │   ├── controllers/        # REST request controllers
│   │   ├── middleware/         # Auth, RBAC, error handling, rate limiting
│   │   ├── models/             # Mongoose schemas with compound indexes
│   │   ├── routes/             # Versioned REST endpoints (/api/v1)
│   │   ├── seed/               # High-fidelity 52+ alumni synthetic seeder
│   │   ├── services/           # Matching, Request, Capacity, and Privacy services
│   │   └── utils/              # Privacy DTO serializers & token helpers
│   ├── tests/                  # 7 Vitest test suites (35 tests)
│   ├── package.json
│   ├── tsconfig.json
│   └── vitest.config.ts
├── docs/                       # Academic & Technical Documentation
│   ├── architecture.md         # System design, component diagrams, & algorithms
│   ├── api-documentation.md    # REST API endpoints & DTO specifications
│   ├── privacy.md              # FERPA compliance & zero-contact security proofs
│   └── testing.md              # Quality assurance matrix & concurrency proofs
├── README.md                   # Project overview & execution guide
└── package.json                # Root package workspace scripts
```

---

## 📜 Academic Verification & Compliance

This project satisfies all requirements for a university-level capstone software engineering project:
- **Full-Stack Integration:** Real database persistence, transactional workflows, no static mock data.
- **Architectural Rigor:** Clean separation of concerns between Controllers, Services, Models, and Serializers.
- **Security & Privacy:** Enforced RBAC at the API layer, HTTP-only secure cookies, and strict DTO redaction.
- **Concurrency & Robustness:** Guaranteed protection against mentor overbooking under high-concurrency conditions.
