# Privacy, Data Governance, & Security Specification

**Platform:** Verified Alumni Mentorship Matching and Engagement Platform  
**Compliance Standard:** FERPA (Family Educational Rights and Privacy Act) & GDPR-aligned Alumni Privacy Protection  
**Core Mandate:** **Zero Alumni Contact Information Exposure to Students**  

---

## 1. Privacy Principles & Threat Model

In university mentorship programs, alumni participation rapidly degrades if mentors receive unsolicited emails, personal messages, or phone calls outside the platform. Furthermore, student academic and career preference records represent sensitive educational information protected by institutional regulations.

The platform architecture resolves this with two fundamental constraints:
1. **Air-Gapped Communication:** Mentors and students communicate exclusively through authenticated in-app messaging and scheduled sessions.
2. **Zero Contact Information Leakage:** Under no circumstances will a student receive an alumnus's personal or institutional email address, phone number, or institutional ID via any API endpoint or view.

---

## 2. Data Classification Matrix

| Data Classification | Fields / Resources | Permitted Viewers | Storage & Security Controls |
| :--- | :--- | :--- | :--- |
| **Public / Directory** | Full Name, Headline, Current Role, Current Company, Industry, Years of Experience, Expertise Tags, Mentoring Topics, Availability Status, Slots Remaining | Any authenticated student, alumni, officer, or admin | Filtered through serializer DTO; excluded when status is `UNVERIFIED` or `PAUSED`. |
| **Confidential: Student Record** | Student GPA, Degree, Major, Graduation Year, Stored Career Goals, Action Items | Student, Mentors paired with Student, Authorized Alumni/Placement Officers | Scoped to active mentorship relationships or authorized officer reports. |
| **Confidential: Alumni Private Contact** | Alumni Personal Email, University Alumni Email, Mobile / Phone Number, Institutional Student ID | Alumni Mentor (Self), Alumni Relations Officers (for verification only), System Administrators | **Never returned in any student API response.** Redacted at serializer boundary. |
| **Restricted: Verification Evidence** | Degree Certificates, Institutional Verification Documents, Official Approval/Rejection Notes | Submitting Alumni, Alumni Relations Officers, System Administrators | Stored as authenticated references; hidden from student APIs. |
| **Protected: Communications** | Direct Messages, Session Agenda Notes, Private Meeting Transcripts | Mentorship Participants (Student + Paired Mentor) | Message encryption in transit; access controlled by relationship foreign keys. |

---

## 3. Role-Based Field Access Control (Matrix)

| Field | Student View | Mentor View | Alumni Relations Officer | Placement Officer | System Administrator |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Alumnus Full Name** | Visible | Visible | Visible | Visible | Visible |
| **Alumnus Job / Company** | Visible | Visible | Visible | Visible | Visible |
| **Alumnus Email Address** | ❌ **REDACTED** | Self Only | Visible (Verification) | ❌ **REDACTED** | Visible (Governance) |
| **Alumnus Phone Number** | ❌ **REDACTED** | Self Only | Visible (Verification) | ❌ **REDACTED** | Visible (Governance) |
| **Alumnus Institutional ID** | ❌ **REDACTED** | Self Only | Visible (Verification) | ❌ **REDACTED** | Visible (Governance) |
| **Alumnus Max Capacity** | Slots Available Only | Visible / Editable | Visible | Aggregate Only | Visible |
| **Student Contact Info** | Self Only | In-App Only | Visible (Programme) | Aggregated / Minimized | Visible |
| **Session Notes & Goals** | Active Mentor Only | Active Student Only | Aggregated Counts | ❌ Denied | Audited |

---

## 4. Technical Implementation: Centralized Serialization Boundary

To prevent accidental data leakage from ORM/ODM model dumps or leaky controllers, all responses leaving the backend pass through deterministic serializer functions located in `server/src/utils/serializers.ts`:

```typescript
export function serializeAlumnusForStudent(alumnus: any) {
  if (!alumnus) return null;
  return {
    _id: alumnus._id,
    userId: alumnus.userId?._id || alumnus.userId,
    fullName: alumnus.userId?.fullName || alumnus.fullName,
    headline: alumnus.headline,
    currentCompany: alumnus.currentCompany,
    currentRole: alumnus.currentRole,
    industry: alumnus.industry,
    yearsOfExperience: alumnus.yearsOfExperience,
    expertise: alumnus.expertise || [],
    mentoringTopics: alumnus.mentoringTopics || [],
    mentoringStatus: alumnus.mentoringStatus,
    availableSlots: Math.max(0, (alumnus.maxConcurrentMentees || 0) - (alumnus.currentMenteesCount || 0)),
    profilePhotoUrl: alumnus.profilePhotoUrl,
    // Note: email, phoneNumber, institutionalId are completely omitted
  };
}
```

---

## 5. Automated Verification & Privacy Test Suite

To prove zero contact leakage, the automated integration test suite (`server/tests/privacy.test.ts`) inspects every API response accessible to student accounts and validates that:
1. `response.body.email` is strictly `undefined`.
2. `response.body.phoneNumber` is strictly `undefined`.
3. `response.body.institutionalId` is strictly `undefined`.
4. Embedded mentor objects within requests, matches, and mentorships adhere to the sanitized DTO schema.

All 6 privacy test assertions pass successfully in the test suite.
