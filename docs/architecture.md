# Architecture & System Design Documentation

**Project:** Verified Alumni Mentorship Matching and Engagement Platform  
**Institution:** University Software Engineering Capstone / Production Platform  
**Version:** 1.0.0  
**Status:** Production-Ready Academic Build  

---

## 1. System Overview

The **Verified Alumni Mentorship Matching and Engagement Platform** is a secure, multi-tier web application designed to connect university students with officially verified alumni mentors. The platform's primary architectural directive is **protecting mentor time and safeguarding alumni privacy** while delivering an explainable, data-driven matching experience.

```mermaid
graph TD
    subgraph Client ["Client Layer (Next.js 14 App Router)"]
        UI[Tailwind CSS + Lucide React UI]
        AuthCtx[Auth Context & Role Guards]
        APIClient[Axios/Fetch REST Client]
        Charts[Recharts Analytics Dashboards]
    end

    subgraph API ["Application Layer (Express + TypeScript)"]
        Router[API Gateway & Router /api/v1]
        AuthMW[JWT Authentication & RBAC Middleware]
        RateMW[Security & Rate Limiting Middleware]
        
        subgraph Controllers ["Controllers & Services"]
            AuthSvc[Auth & Verification Service]
            MatchEngine[Explainable Matching Engine]
            ReqSvc[Request & Capacity Concurrency Manager]
            SessSvc[Session Scheduling & Conflict Detector]
            GoalSvc[Goals & Action Item Service]
            PrivSvc[Privacy DTO Serialization Filter]
            EngageSvc[Engagement & Stale Detector]
        end
    end

    subgraph Persistence ["Persistence Layer (MongoDB + Mongoose)"]
        Users[(Users & Credentials)]
        Alumni[(Alumni Profiles & Schedules)]
        Students[(Student Profiles & Career Goals)]
        Requests[(Mentorship Requests & Timers)]
        Mentorships[(Active Relationships & Sessions)]
        AuditLogs[(Audit Trails & System Settings)]
    end

    UI --> AuthCtx
    AuthCtx --> APIClient
    APIClient -->|HTTPS / Secure Cookies| Router
    Router --> AuthMW
    AuthMW --> Controllers
    Controllers --> PrivSvc
    PrivSvc -->|Sanitized DTOs (Zero Contact Leak)| APIClient
    Controllers --> Persistence
```

---

## 2. Core Architectural Principles

1. **Zero-Contact Privacy Guarantee (FERPA & Institutional Privacy Standards):**
   - Alumni email addresses, phone numbers, and institutional student/employee IDs are strictly classified as confidential.
   - Centralized output serializers (`serializers.ts`) redact contact details across all student-accessible queries, recommendations, requests, and session records.
   - All direct interaction occurs within platform boundaries via in-app messaging and scheduled sessions.

2. **Atomic Capacity & Concurrency Enforcement:**
   - Mentor burnout is prevented by hard constraints on `maxConcurrentMentees`.
   - Mentors accept requests through an atomic MongoDB condition (`$expr: { $lt: ['$currentMenteesCount', '$maxConcurrentMentees'] }`), eliminating race conditions without distributed locking overhead.

3. **Explainable Matching Algorithm:**
   - Matches are computed dynamically with full transparency. Scores range from 0 to 100 with weighted components (Role, Industry, Skills, Career Goals, Availability).
   - Paused, at-capacity, or unverified mentors are eliminated at the filter stage before scoring.

4. **Request Lifecycle & Throttling:**
   - Configurable quotas limit student pending requests (e.g., maximum 3 pending requests per student).
   - Requests automatically expire after a configurable duration (default: 7 days) if not accepted or declined.

---

## 3. Component Architecture

### 3.1 Frontend (`client/`)
Built with **Next.js 14** using the modern **App Router** paradigm:
- **`src/app/`**: Route segments with dedicated role layouts (`(student)`, `(mentor)`, `(officer)`, `(admin)`).
- **`src/context/AuthContext.tsx`**: State management for user credentials, roles, token rehydration, and automatic role-based redirects.
- **`src/lib/api.ts`**: Standardized HTTP client intercepting CSRF/credentials and handling standardized error DTOs.
- **`src/components/layout/Navbar.tsx`**: Responsive navigation bar adapting dynamically to the 5 user roles.
- **`src/components/`**: Modular presentation components styled with **Tailwind CSS**, dynamic charts powered by **Recharts**, and visual iconography via **Lucide React**.

### 3.2 Backend (`server/`)
Built with **Node.js**, **Express.js**, and **TypeScript** under strict compilation:
- **`src/routes/`**: Route definitions mapping REST verbs to controller actions.
- **`src/controllers/`**: Input validation via **Zod**, request parsing, and HTTP status orchestration.
- **`src/services/`**: Pure business logic isolation (matching math, request state machine, scheduling conflict detection).
- **`src/middleware/`**: JWT cookie extraction (`authenticate`), role-based access control (`authorize`), and centralized error handling (`errorHandler`).
- **`src/utils/serializers.ts`**: Strict data transfer object (DTO) transformation layer guaranteeing zero contact leakage.

### 3.3 Database (`data/`)
Persistence powered by **MongoDB** with **Mongoose** Object Document Modeling:
- Compound and unique indexes on high-frequency query paths:
  - `User.email` (unique index)
  - `AlumnusProfile.userId` (unique index)
  - `AlumnusProfile.verificationStatus` + `mentoringStatus` (compound index for search)
  - `MentorshipRequest.studentId` + `mentorId` + `status` (compound index for pending uniqueness)
  - `Session.mentorId` + `scheduledAt` (compound index for conflict detection)

---

## 4. Entity-Relationship Model

```mermaid
erDiagram
    USER ||--o| STUDENT_PROFILE : "has"
    USER ||--o| ALUMNUS_PROFILE : "has"
    USER ||--o{ AUDIT_LOG : "triggers"
    USER ||--o{ NOTIFICATION : "receives"
    
    ALUMNUS_PROFILE ||--o| VERIFICATION_REQUEST : "requests"
    
    STUDENT_PROFILE ||--o{ MENTORSHIP_REQUEST : "initiates"
    ALUMNUS_PROFILE ||--o{ MENTORSHIP_REQUEST : "receives"
    
    MENTORSHIP_REQUEST ||--o| MENTORSHIP : "transitions to"
    
    MENTORSHIP ||--o{ SESSION : "schedules"
    MENTORSHIP ||--o{ GOAL : "tracks"
    MENTORSHIP ||--o{ MESSAGE : "contains"
    MENTORSHIP ||--o{ FEEDBACK : "records"
    
    GOAL ||--o{ ACTION_ITEM : "contains"
```

---

## 5. Explainable Matching Algorithm

The matching engine scores student-mentor pairs out of 100 possible points:

$$\text{Total Score} = W_{\text{role}} \cdot S_{\text{role}} + W_{\text{ind}} \cdot S_{\text{ind}} + W_{\text{skill}} \cdot S_{\text{skill}} + W_{\text{goal}} \cdot S_{\text{goal}} + W_{\text{avail}} \cdot S_{\text{avail}}$$

Where:
- **Role Alignment (25 pts):** Tokenized intersection of the student's target role (e.g., "Full-Stack Engineer") with the mentor's title, expertise, and headline.
- **Industry Alignment (25 pts):** Match between student's desired industry and mentor's current industry.
- **Skills Intersection (25 pts):** Jaccard/overlap coefficient between student's desired skills and mentor's verified skill tags.
- **Career Interests & Topics (15 pts):** Matching of specific discussion topics (e.g., "Resume Review", "Graduate School", "Interview Prep").
- **Availability Alignment (10 pts):** Overlap in preferred meeting days/hours.

**Safety Filter Gate:** Mentors who are not `VERIFIED`, whose status is `PAUSED`, or who have reached `currentMenteesCount >= maxConcurrentMentees` are pruned immediately prior to scoring.

---

## 6. Concurrency Control: Capacity Race Condition Protection

To prevent concurrent acceptances from overloading an alumnus mentor:

```typescript
// Atomic MongoDB operation prevents TOCTOU race conditions
const updatedAlumnus = await AlumnusProfileModel.findOneAndUpdate(
  {
    userId: mentorId,
    $expr: { $lt: ['$currentMenteesCount', '$maxConcurrentMentees'] }
  },
  {
    $inc: { currentMenteesCount: 1 }
  },
  { new: true }
);

if (!updatedAlumnus) {
  throw new AppError(409, 'Mentor has reached maximum mentee capacity');
}
```

This atomic condition guarantees that even under simultaneous HTTP requests, the mentor's active mentee count never exceeds their configured threshold.
