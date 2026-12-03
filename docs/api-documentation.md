# RESTful API Specification

**Platform:** Verified Alumni Mentorship Matching and Engagement Platform  
**Base URL:** `http://localhost:5000/api/v1`  
**Authentication Scheme:** Secure HTTP-only JWT Cookie (`token`) or `Authorization: Bearer <token>`  
**Content-Type:** `application/json`  

---

## 1. Standard Response Schemas

### 1.1 Success Response DTO
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully"
}
```

### 1.2 Error Response DTO
```json
{
  "success": false,
  "message": "Human-readable error description",
  "errors": [
    {
      "field": "maxConcurrentMentees",
      "message": "Expected number, received string"
    }
  ]
}
```

---

## 2. Authentication & Verification Endpoints

### 2.1 Register Student
- **Method / Route:** `POST /api/v1/auth/register/student`
- **Access:** Public
- **Request Body:**
```json
{
  "email": "alex.chen@student.edu",
  "password": "Password123!",
  "fullName": "Alex Chen",
  "degree": "B.S. Computer Science",
  "graduationYear": 2026,
  "major": "Computer Science",
  "interests": ["Machine Learning", "Cloud Architecture"]
}
```
- **Response (201 Created):** Sets `token` cookie and returns user profile.

### 2.2 Register Alumni Mentor
- **Method / Route:** `POST /api/v1/auth/register/alumni`
- **Access:** Public
- **Request Body:**
```json
{
  "email": "rohan.mehta@alumni.edu",
  "password": "Password123!",
  "fullName": "Rohan Mehta",
  "graduationYear": 2019,
  "degree": "B.Tech Computer Engineering",
  "institutionalId": "ALUM-2019-8812",
  "currentCompany": "Google Cloud",
  "currentRole": "Staff Software Engineer",
  "industry": "Cloud Computing",
  "yearsOfExperience": 7,
  "expertise": ["Distributed Systems", "Kubernetes", "Go"],
  "mentoringTopics": ["System Design", "Career Growth"],
  "maxConcurrentMentees": 2,
  "verificationDocumentUrl": "https://university.edu/records/ALUM-2019-8812.pdf"
}
```
- **Response (201 Created):** Creates alumni account with `verificationStatus: "PENDING"`.

### 2.3 User Login
- **Method / Route:** `POST /api/v1/auth/login`
- **Access:** Public
- **Request Body:**
```json
{
  "email": "alex.chen@student.edu",
  "password": "Password123!"
}
```
- **Response (200 OK):** Returns authenticated user object and sets HTTP-only cookie.

### 2.4 Get Current User Profile
- **Method / Route:** `GET /api/v1/auth/me`
- **Access:** Authenticated (Any Role)
- **Response (200 OK):** User identity, active role, and associated profile record.

---

## 3. Alumni Profile & Capacity Endpoints

### 3.1 Update Mentor Capacity & Availability
- **Method / Route:** `PUT /api/v1/alumni/capacity`
- **Access:** `ALUMNUS_MENTOR`
- **Request Body:**
```json
{
  "maxConcurrentMentees": 3,
  "mentoringStatus": "AVAILABLE",
  "weeklyAvailabilityHours": 4,
  "availableDays": ["Monday", "Wednesday", "Saturday"]
}
```
- **Response (200 OK):** Updated alumni profile with recalculated available slots.

### 3.2 Toggle Mentoring Status (Pause / Resume)
- **Method / Route:** `PUT /api/v1/alumni/status`
- **Access:** `ALUMNUS_MENTOR`
- **Request Body:**
```json
{
  "status": "PAUSED"
}
```
- **Response (200 OK):** Updates visibility. Paused mentors are excluded from student searches.

---

## 4. Discovery & Explainable Matching

### 4.1 Search Verified Mentors (Public/Student)
- **Method / Route:** `GET /api/v1/alumni`
- **Access:** `STUDENT`, `OFFICER`, `ADMIN`
- **Query Parameters:** `page`, `limit`, `industry`, `expertise`, `search`
- **Privacy Constraint:** Responses strip `email`, `phoneNumber`, and `institutionalId`.
- **Response (200 OK):** Paginated list of verified, active alumni mentors.

### 4.2 Get Explainable Recommended Mentors
- **Method / Route:** `GET /api/v1/matching/recommendations`
- **Access:** `STUDENT`
- **Response (200 OK):**
```json
[
  {
    "mentor": {
      "_id": "6724...",
      "fullName": "Priya Sharma",
      "headline": "Lead Data Scientist at Microsoft",
      "currentCompany": "Microsoft",
      "currentRole": "Lead Data Scientist",
      "industry": "Artificial Intelligence",
      "expertise": ["PyTorch", "NLP", "LLMs"],
      "mentoringTopics": ["Resume Review", "Interview Prep"],
      "availableSlots": 2
    },
    "matchScore": 92,
    "breakdown": {
      "roleScore": 25,
      "industryScore": 25,
      "skillScore": 22,
      "goalScore": 12,
      "availabilityScore": 8
    },
    "explanation": "Priya matches your target role in AI and shares 3 of your desired skills (PyTorch, NLP, LLMs)."
  }
]
```

---

## 5. Mentorship Request Workflow

### 5.1 Submit Mentorship Request
- **Method / Route:** `POST /api/v1/requests`
- **Access:** `STUDENT`
- **Request Body:**
```json
{
  "mentorId": "6724...",
  "statementOfIntent": "I am looking for guidance on scalable distributed systems and backend interview prep.",
  "goals": ["Master system design", "Review engineering portfolio"]
}
```
- **Response (201 Created):** Request logged with status `PENDING` and `expiresAt` set to 7 days from creation.

### 5.2 Mentor Accepts Request (Atomic Capacity Update)
- **Method / Route:** `POST /api/v1/requests/:id/accept`
- **Access:** `ALUMNUS_MENTOR` (Owner)
- **Behavior:**
  1. Validates request belongs to authenticated mentor.
  2. Atomically increments mentor's `currentMenteesCount` if below `maxConcurrentMentees`.
  3. Transitions request status to `ACCEPTED`.
  4. Automatically spawns an active `Mentorship` relationship.
- **Error (409 Conflict):** Returned if mentor capacity is full.

### 5.3 Mentor Declines Request
- **Method / Route:** `POST /api/v1/requests/:id/decline`
- **Access:** `ALUMNUS_MENTOR` (Owner)
- **Request Body:**
```json
{
  "reason": "Currently prioritizing graduate research commitments."
}
```

---

## 6. Mentorship Workspace, Sessions, & Messaging

### 6.1 Get Active Mentorship Workspace
- **Method / Route:** `GET /api/v1/mentorships/:id`
- **Access:** Authorized Student, Mentor, or Officer
- **Response (200 OK):** High-level relationship data, session tallies, and start date.

### 6.2 Schedule a Mentoring Session
- **Method / Route:** `POST /api/v1/mentorships/:id/sessions`
- **Access:** Mentorship Participants
- **Request Body:**
```json
{
  "title": "System Design Architecture Review",
  "scheduledAt": "2026-11-15T18:00:00.000Z",
  "durationMinutes": 45,
  "meetingLink": "https://meet.google.com/xyz-abcd-efg"
}
```
- **Response (201 Created):** Validates calendar overlap before creating session record.

### 6.3 Send In-App Message
- **Method / Route:** `POST /api/v1/mentorships/:id/messages`
- **Access:** Mentorship Participants
- **Request Body:**
```json
{
  "content": "Hi Mentor, I've updated my resume draft according to your notes."
}
```
- **Response (201 Created):** Creates message, triggers in-app notification.

### 6.4 Submit Mentorship Feedback
- **Method / Route:** `POST /api/v1/mentorships/:id/feedback`
- **Access:** Mentorship Participants
- **Request Body:**
```json
{
  "rating": 5,
  "comments": "Exceptional guidance on concurrency control and portfolio positioning!"
}
```

---

## 7. Alumni Relations & Governance Endpoints

### 7.1 Review Pending Verification Queue
- **Method / Route:** `GET /api/v1/verification/queue`
- **Access:** `ALUMNUS_OFFICER`, `ADMIN`
- **Response (200 OK):** List of submitted verification requests with institutional credentials.

### 7.2 Decide on Verification Request
- **Method / Route:** `POST /api/v1/verification/:id/decide`
- **Access:** `ALUMNUS_OFFICER`, `ADMIN`
- **Request Body:**
```json
{
  "decision": "APPROVED",
  "notes": "Verified against University Registrar Database 2019."
}
```
- **Response (200 OK):** Activates alumnus mentor status and logs decision to audit trail.

### 7.3 Programme Analytics
- **Method / Route:** `GET /api/v1/analytics/overview`
- **Access:** `ALUMNUS_OFFICER`, `PLACEMENT_OFFICER`, `ADMIN`
- **Response (200 OK):** Total mentors, active mentorships, completion rates, industry distribution, and satisfaction averages.
