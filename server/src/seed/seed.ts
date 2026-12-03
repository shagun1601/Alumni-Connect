import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/database';
import { UserModel } from '../models/User';
import { StudentProfileModel } from '../models/StudentProfile';
import { AlumnusProfileModel } from '../models/AlumnusProfile';
import { VerificationRequestModel } from '../models/VerificationRequest';
import { MentorshipRequestModel } from '../models/MentorshipRequest';
import { MentorshipModel } from '../models/Mentorship';
import { SessionModel } from '../models/Session';
import { GoalModel, ActionItemModel } from '../models/Goal';
import { FeedbackModel } from '../models/Feedback';
import { MessageModel } from '../models/Message';
import { NotificationModel } from '../models/Notification';
import { SystemSettingModel } from '../models/SystemSetting';
import { AuditLogModel } from '../models/AuditLog';
import {
  UserRole,
  AccountStatus,
  VerificationStatus,
  MentoringStatus,
  RequestStatus,
  SessionStatus,
  EngagementHealth,
  GoalStatus,
  ActionItemStatus,
} from '../types';

async function seed() {
  console.log('=== Starting Database Seed Script ===');
  await connectDatabase();

  console.log('[Seed] Clearing existing collections for idempotent seed...');
  await Promise.all([
    UserModel.deleteMany({}),
    StudentProfileModel.deleteMany({}),
    AlumnusProfileModel.deleteMany({}),
    VerificationRequestModel.deleteMany({}),
    MentorshipRequestModel.deleteMany({}),
    MentorshipModel.deleteMany({}),
    SessionModel.deleteMany({}),
    GoalModel.deleteMany({}),
    ActionItemModel.deleteMany({}),
    FeedbackModel.deleteMany({}),
    MessageModel.deleteMany({}),
    NotificationModel.deleteMany({}),
    SystemSettingModel.deleteMany({}),
    AuditLogModel.deleteMany({}),
  ]);

  const defaultPassword = 'Password123!';
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(defaultPassword, salt);

  // 1. Seed System Settings
  console.log('[Seed] Seeding System Settings...');
  await SystemSettingModel.create([
    {
      key: 'MATCHING_WEIGHTS',
      value: {
        careerGoalsWeight: 0.30,
        skillsWeight: 0.25,
        industryWeight: 0.20,
        targetRoleWeight: 0.15,
        availabilityWeight: 0.10,
      },
      description: 'Weights used by the multi-factor explainable matching engine.',
    },
    {
      key: 'MAX_STUDENT_PENDING_REQUESTS',
      value: 3,
      description: 'Maximum concurrent pending mentorship requests permitted per student.',
    },
    {
      key: 'REQUEST_EXPIRY_DAYS',
      value: 7,
      description: 'Number of days before an unanswered mentorship request expires.',
    },
    {
      key: 'ENGAGEMENT_INACTIVITY_DAYS',
      value: 14,
      description: 'Days of inactivity before an active mentorship is flagged as NEEDS_ATTENTION.',
    },
  ]);

  // 2. Seed Administrative & Institutional Users
  console.log('[Seed] Seeding Staff & Officer Accounts...');
  const [adminUser, alumniOfficerUser, placementOfficerUser] = await UserModel.create([
    {
      email: 'admin@university.edu',
      passwordHash,
      role: UserRole.ADMIN,
      fullName: 'Dr. Arthur Vance (System Administrator)',
      phoneNumber: '+1-555-0100',
      status: AccountStatus.ACTIVE,
    },
    {
      email: 'officer@university.edu',
      passwordHash,
      role: UserRole.ALUMNI_OFFICER,
      fullName: 'Sarah Jenkins (Alumni Relations Director)',
      phoneNumber: '+1-555-0101',
      status: AccountStatus.ACTIVE,
    },
    {
      email: 'placement@university.edu',
      passwordHash,
      role: UserRole.PLACEMENT_OFFICER,
      fullName: 'Michael Torres (Career Services Placement Officer)',
      phoneNumber: '+1-555-0102',
      status: AccountStatus.ACTIVE,
    },
  ]);

  // 3. Seed Students
  console.log('[Seed] Seeding Students with Detailed Profiles...');
  const studentData = [
    {
      email: 'alex.chen@student.edu',
      fullName: 'Alex Chen',
      degree: 'B.S. Computer Science',
      department: 'Computer Science & Engineering',
      academicYear: 'Senior (4th Year)',
      currentSemester: 7,
      skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker'],
      areasOfInterest: ['Full-Stack Development', 'Distributed Systems', 'Cloud Native'],
      targetIndustries: ['Software Technology', 'Cloud Computing', 'FinTech'],
      targetJobRoles: ['Full-Stack Software Engineer', 'Backend Engineer'],
      careerGoals: ['Land a software engineering role at a tier-1 tech firm', 'Master microservices architecture'],
      preferredMentoringTopics: ['Resume & Portfolio Review', 'System Design Preparation', 'Interview Strategy'],
      preferredMentoringFormat: 'REMOTE' as const,
    },
    {
      email: 'priya.sharma@student.edu',
      fullName: 'Priya Sharma',
      degree: 'B.Tech Data Science & AI',
      department: 'Computer Science & Engineering',
      academicYear: 'Junior (3rd Year)',
      currentSemester: 5,
      skills: ['Python', 'PyTorch', 'SQL', 'Data Analytics', 'Pandas'],
      areasOfInterest: ['Machine Learning', 'Natural Language Processing', 'Data Engineering'],
      targetIndustries: ['Artificial Intelligence', 'Healthcare Technology', 'Finance'],
      targetJobRoles: ['Data Scientist', 'Machine Learning Engineer'],
      careerGoals: ['Transition from coursework to production ML deployment', 'Publish research or build LLM agent apps'],
      preferredMentoringTopics: ['Machine Learning Career Paths', 'Graduate School Advice', 'Technical Coding Interviews'],
      preferredMentoringFormat: 'REMOTE' as const,
    },
    {
      email: 'marcus.johnson@student.edu',
      fullName: 'Marcus Johnson',
      degree: 'B.S. Software Engineering',
      department: 'Information Technology',
      academicYear: 'Sophomore (2nd Year)',
      currentSemester: 3,
      skills: ['Java', 'Spring Boot', 'Git', 'Linux', 'AWS Basics'],
      areasOfInterest: ['Cloud Computing', 'DevOps', 'Site Reliability Engineering'],
      targetIndustries: ['Enterprise Software', 'E-commerce'],
      targetJobRoles: ['Cloud Engineer', 'DevOps Engineer'],
      careerGoals: ['Obtain AWS Solutions Architect certification', 'Secure a competitive summer software internship'],
      preferredMentoringTopics: ['Internship Search Strategies', 'Cloud Best Practices', 'Open Source Contribution'],
      preferredMentoringFormat: 'HYBRID' as const,
    },
    {
      email: 'elena.rostova@student.edu',
      fullName: 'Elena Rostova',
      degree: 'B.S. Information Systems & Management',
      department: 'Management Information Systems',
      academicYear: 'Senior (4th Year)',
      currentSemester: 8,
      skills: ['Product Strategy', 'Agile/Scrum', 'Figma', 'SQL', 'Data Storytelling'],
      areasOfInterest: ['Product Management', 'Tech Consulting', 'FinTech'],
      targetIndustries: ['Financial Technology', 'Management Consulting'],
      targetJobRoles: ['Associate Product Manager', 'Technology Analyst'],
      careerGoals: ['Break into Associate Product Manager (APM) rotational programs', 'Lead digital transformation products'],
      preferredMentoringTopics: ['Product Case Interviews', 'Cross-Functional Leadership', 'Transitioning from Tech to PM'],
      preferredMentoringFormat: 'REMOTE' as const,
    },
    {
      email: 'david.kim@student.edu',
      fullName: 'David Kim',
      degree: 'B.S. Cybersecurity Engineering',
      department: 'Computer Science & Engineering',
      academicYear: 'Junior (3rd Year)',
      currentSemester: 6,
      skills: ['Network Security', 'Python', 'Wireshark', 'SOC Operations', 'Penetration Testing'],
      areasOfInterest: ['Information Security', 'Application Security', 'Zero Trust Architecture'],
      targetIndustries: ['Cybersecurity', 'Defense & Aerospace', 'Banking'],
      targetJobRoles: ['Security Engineer', 'AppSec Analyst'],
      careerGoals: ['Gain hands-on SOC experience and attain CompTIA Security+ / OSCP certification'],
      preferredMentoringTopics: ['Security Certifications', 'Hands-on CTF Strategies', 'Industry Compliance Standards'],
      preferredMentoringFormat: 'REMOTE' as const,
    },
  ];

  const createdStudents = [];
  for (const s of studentData) {
    const user = await UserModel.create({
      email: s.email,
      passwordHash,
      role: UserRole.STUDENT,
      fullName: s.fullName,
      phoneNumber: '+1-555-02' + Math.floor(10 + Math.random() * 80),
      status: AccountStatus.ACTIVE,
      isVerifiedAlumni: false,
    });

    const profile = await StudentProfileModel.create({
      userId: user._id,
      degree: s.degree,
      department: s.department,
      academicYear: s.academicYear,
      currentSemester: s.currentSemester,
      skills: s.skills,
      areasOfInterest: s.areasOfInterest,
      targetIndustries: s.targetIndustries,
      targetJobRoles: s.targetJobRoles,
      careerGoals: s.careerGoals,
      preferredMentoringTopics: s.preferredMentoringTopics,
      preferredMentoringFormat: s.preferredMentoringFormat,
      isProfileComplete: true,
    });

    createdStudents.push({ user, profile });
  }

  // 4. Seed 52 Synthetic Alumni Mentors
  console.log('[Seed] Seeding 52 Synthetic Alumni Profiles with diverse industries and expertise...');

  const mentorSeeds = [
    {
      name: 'Rohan Mehta',
      email: 'rohan.mehta@alumni.edu',
      role: 'Staff Software Engineer',
      company: 'Google',
      industry: 'Software Technology',
      years: 10,
      degree: 'B.Tech Computer Science',
      department: 'Computer Science & Engineering',
      gradYear: 2016,
      skills: ['Go', 'Kubernetes', 'Distributed Systems', 'TypeScript', 'System Design'],
      expertiseTags: ['Cloud Architecture', 'High Scale Systems', 'API Design'],
      mentoringTopics: ['System Design Preparation', 'FAANG Engineering Interviews', 'Backend Architecture'],
      interests: ['Distributed Systems', 'Full-Stack Development'],
      capacity: 3,
      status: MentoringStatus.AVAILABLE,
    },
    {
      name: 'Amina El-Sayed',
      email: 'amina.elsayed@alumni.edu',
      role: 'Senior Machine Learning Scientist',
      company: 'Microsoft Research',
      industry: 'Artificial Intelligence',
      years: 8,
      degree: 'M.S. Data Science',
      department: 'Computer Science & Engineering',
      gradYear: 2018,
      skills: ['Python', 'PyTorch', 'HuggingFace', 'Transformers', 'NLP'],
      expertiseTags: ['Large Language Models', 'Generative AI', 'Model Optimization'],
      mentoringTopics: ['Machine Learning Career Paths', 'Graduate School Advice', 'Research Publications'],
      interests: ['Machine Learning', 'Data Engineering'],
      capacity: 2,
      status: MentoringStatus.AVAILABLE,
    },
    {
      name: 'Carlos Mendez',
      email: 'carlos.mendez@alumni.edu',
      role: 'Principal Cloud Architect',
      company: 'Amazon Web Services',
      industry: 'Cloud Computing',
      years: 12,
      degree: 'B.S. Information Technology',
      department: 'Information Technology',
      gradYear: 2014,
      skills: ['AWS', 'Terraform', 'Docker', 'Kubernetes', 'Python', 'DevOps'],
      expertiseTags: ['Serverless', 'Infrastructure as Code', 'Site Reliability'],
      mentoringTopics: ['Cloud Best Practices', 'DevOps & SRE Career Roadmaps', 'Enterprise Cloud Migration'],
      interests: ['Cloud Computing', 'DevOps'],
      capacity: 3,
      status: MentoringStatus.AVAILABLE,
    },
    {
      name: 'Jessica Taylor',
      email: 'jessica.taylor@alumni.edu',
      role: 'Group Product Manager',
      company: 'Stripe',
      industry: 'Financial Technology',
      years: 9,
      degree: 'B.S. Management Information Systems',
      department: 'Management Information Systems',
      gradYear: 2017,
      skills: ['Product Strategy', 'FinTech', 'API Design', 'Roadmapping', 'Agile'],
      expertiseTags: ['Payments Infrastructure', 'Developer Tools', 'Product Leadership'],
      mentoringTopics: ['Transitioning from Tech to PM', 'Product Case Interviews', 'FinTech Ecosystem'],
      interests: ['Product Management', 'FinTech'],
      capacity: 3,
      status: MentoringStatus.AVAILABLE,
    },
    {
      name: 'Dr. Vikram Patel',
      email: 'vikram.patel@alumni.edu',
      role: 'Chief Information Security Officer',
      company: 'Sentinel Cyber Systems',
      industry: 'Cybersecurity',
      years: 16,
      degree: 'Ph.D. Computer Engineering',
      department: 'Computer Science & Engineering',
      gradYear: 2010,
      skills: ['Threat Modeling', 'AppSec', 'Zero Trust', 'Incident Response', 'Network Security'],
      expertiseTags: ['SOC Management', 'Enterprise Security', 'Penetration Testing'],
      mentoringTopics: ['Security Certifications', 'Building a Career in AppSec', 'Executive Cybersecurity Leadership'],
      interests: ['Information Security', 'Application Security'],
      capacity: 2,
      status: MentoringStatus.AVAILABLE,
    },
    {
      name: 'Rachel Sterling',
      email: 'rachel.sterling@alumni.edu',
      role: 'Lead Frontend Architect',
      company: 'Netflix',
      industry: 'Software Technology',
      years: 7,
      degree: 'B.S. Computer Science',
      department: 'Computer Science & Engineering',
      gradYear: 2019,
      skills: ['React', 'TypeScript', 'Next.js', 'Web Performance', 'GraphQL'],
      expertiseTags: ['Design Systems', 'Client Performance', 'Modern UI Architecture'],
      mentoringTopics: ['Frontend Mastery', 'UI/UX Engineering Best Practices', 'Portfolio & Code Reviews'],
      interests: ['Full-Stack Development', 'UI/UX Design'],
      capacity: 4,
      status: MentoringStatus.AVAILABLE,
    },
    {
      name: 'Derrick Vance',
      email: 'derrick.vance@alumni.edu',
      role: 'VP of Engineering',
      company: 'Databricks',
      industry: 'Enterprise Software',
      years: 15,
      degree: 'B.S. Computer Science',
      department: 'Computer Science & Engineering',
      gradYear: 2011,
      skills: ['Distributed Systems', 'Scala', 'Apache Spark', 'Management', 'Mentorship'],
      expertiseTags: ['Engineering Management', 'Executive Leadership', 'Data Infrastructure'],
      mentoringTopics: ['Engineering Leadership', 'Scaling Engineering Teams', 'Career Progression'],
      interests: ['Distributed Systems', 'Data Engineering'],
      capacity: 2,
      status: MentoringStatus.FULL, // Seeded near/at capacity for test scenarios
    },
    {
      name: 'Ananya Mukherjee',
      email: 'ananya.m@alumni.edu',
      role: 'Staff Data Engineer',
      company: 'Uber',
      industry: 'Software Technology',
      years: 8,
      degree: 'B.Tech Computer Science',
      department: 'Computer Science & Engineering',
      gradYear: 2018,
      skills: ['Apache Kafka', 'Snowflake', 'Python', 'Airflow', 'SQL'],
      expertiseTags: ['Real-time Streaming', 'Data Warehousing', 'ETL Pipelines'],
      mentoringTopics: ['Data Engineering Transitions', 'System Scaling', 'Interview Preparation'],
      interests: ['Data Engineering', 'Machine Learning'],
      capacity: 3,
      status: MentoringStatus.AVAILABLE,
    },
    {
      name: 'Kenji Sato',
      email: 'kenji.sato@alumni.edu',
      role: 'Principal Site Reliability Engineer',
      company: 'Apple',
      industry: 'Software Technology',
      years: 11,
      degree: 'B.S. Electrical & Computer Engineering',
      department: 'Electrical & Computer Engineering',
      gradYear: 2015,
      skills: ['Kubernetes', 'Linux Kernel', 'Observability', 'Prometheus', 'Python'],
      expertiseTags: ['Reliability Engineering', 'Chaos Engineering', 'Infrastructure Monitoring'],
      mentoringTopics: ['SRE Interview Prep', 'Linux System Internals', 'On-Call & Resilience Culture'],
      interests: ['DevOps', 'Cloud Computing'],
      capacity: 2,
      status: MentoringStatus.PAUSED, // Seeded paused mentor
    },
    {
      name: 'Fatima Al-Mansoor',
      email: 'fatima.m@alumni.edu',
      role: 'Senior Bio-Informatics Engineer',
      company: 'Illumina',
      industry: 'Healthcare Technology',
      years: 6,
      degree: 'M.S. Bioinformatics',
      department: 'Computer Science & Engineering',
      gradYear: 2020,
      skills: ['Python', 'Genomics', 'R', 'BioCompute', 'Nextflow'],
      expertiseTags: ['Computational Biology', 'Genetic Sequencing', 'Clinical Data'],
      mentoringTopics: ['Bioinformatics Careers', 'Healthcare Tech Opportunities', 'Interdisciplinary Research'],
      interests: ['Healthcare Technology', 'Machine Learning'],
      capacity: 3,
      status: MentoringStatus.AVAILABLE,
    },
  ];

  // Generate 42 more diverse synthetic alumni to guarantee 50+ total
  const firstNames = ['Lucas', 'Maya', 'Liam', 'Chloe', 'Daniel', 'Sophia', 'James', 'Grace', 'Ethan', 'Zoe', 'Oliver', 'Harper', 'Benjamin', 'Mia', 'Henry', 'Evelyn', 'Alexander', 'Abigail', 'Sebastian', 'Emily', 'Jack', 'Ella', 'Owen', 'Avery', 'Samuel', 'Scarlett', 'Matthew', 'Victoria', 'Joseph', 'Madison', 'David', 'Luna', 'John', 'Grace', 'Wyatt', 'Penelope', 'Carter', 'Layla', 'Julian', 'Riley', 'Luke', 'Nora'];
  const lastNames = ['Novak', 'Gupta', 'Silva', 'Lindqvist', 'O’Connor', 'Zhang', 'Dubois', 'Kowalski', 'Tanaka', 'Morales', 'Schmidt', 'Hansen', 'Rossi', 'Santos', 'Yamamoto', 'Ivanov', 'Berg', 'Mayer', 'Fischer', 'Costa', 'Johansson', 'Nielsen', 'Romero', 'Ali', 'Kim', 'Park', 'Chen', 'Singh', 'Garcia', 'Larsson', 'Lombardi', 'Bakker', 'Varga', 'Kruger', 'Ferrari', 'Moreau', 'Fournier', 'Gomez', 'Martin', 'Bernard', 'Dubois', 'Thomas'];
  const industries = ['Software Technology', 'Artificial Intelligence', 'Financial Technology', 'Healthcare Technology', 'Cloud Computing', 'Cybersecurity', 'Aerospace & Defense', 'E-commerce', 'Autonomous Vehicles', 'CleanTech & Energy', 'Telecommunications', 'Semiconductor'];
  const roles = ['Senior Software Engineer', 'Staff Backend Engineer', 'Machine Learning Engineer', 'DevOps Specialist', 'Product Manager', 'Security Architect', 'Cloud Consultant', 'Data Platform Engineer', 'Robotics Software Lead', 'Full-Stack Developer'];
  const companies = ['Meta', 'Amazon', 'Cisco', 'Salesforce', 'NVIDIA', 'Palantir', 'Snowflake', 'Coinbase', 'SpaceX', 'Tesla', 'Adobe', 'Oracle', 'Intel', 'Qualcomm', 'Square', 'Atlassian', 'Twilio', 'Shopify', 'Epic Systems', 'CrowdStrike'];
  const skillPool = [
    ['React', 'TypeScript', 'Node.js', 'Next.js', 'GraphQL'],
    ['Python', 'TensorFlow', 'Computer Vision', 'PyTorch', 'Data Science'],
    ['Go', 'Kubernetes', 'Docker', 'Microservices', 'gRPC'],
    ['Java', 'Spring Cloud', 'PostgreSQL', 'Redis', 'Kafka'],
    ['AWS', 'CloudFormation', 'Terraform', 'CI/CD', 'Linux'],
    ['Rust', 'WebAssembly', 'Low-Level Systems', 'Performance Tuning'],
    ['C++', 'ROS', 'Embedded Linux', 'Computer Vision', 'Robotics'],
    ['Security Architecture', 'Threat Modeling', 'OWASP', 'Cryptography'],
    ['Product Roadmaps', 'User Research', 'A/B Testing', 'Growth Strategy'],
    ['SQL', 'BigQuery', 'Apache Spark', 'dbt', 'Data Modeling'],
  ];

  for (let i = 0; i < 42; i++) {
    const fn = firstNames[i % firstNames.length];
    const ln = lastNames[i % lastNames.length];
    const ind = industries[i % industries.length];
    const comp = companies[i % companies.length];
    const rl = roles[i % roles.length];
    const sk = skillPool[i % skillPool.length];
    const gradYr = 2004 + (i % 18);
    const yrsExp = Math.max(2, 2026 - gradYr - 1);

    mentorSeeds.push({
      name: `${fn} ${ln}`,
      email: `${fn.toLowerCase()}.${ln.toLowerCase().replace(/[^a-z]/g, '')}@alumni.edu`,
      role: rl,
      company: comp,
      industry: ind,
      years: yrsExp,
      degree: i % 3 === 0 ? 'M.S. Computer Science' : 'B.S. Computer Science',
      department: 'Computer Science & Engineering',
      gradYear: gradYr,
      skills: sk,
      expertiseTags: [sk[0], sk[1], 'Best Practices'],
      mentoringTopics: ['Career Roadmapping', 'Technical Preparation', 'Industry Navigation'],
      interests: [sk[0], ind],
      capacity: 2 + (i % 3),
      status: MentoringStatus.AVAILABLE,
    });
  }

  const createdMentors = [];
  for (const m of mentorSeeds) {
    const user = await UserModel.create({
      email: m.email,
      passwordHash,
      role: UserRole.ALUMNI_MENTOR,
      fullName: m.name,
      phoneNumber: '+1-555-03' + Math.floor(10 + Math.random() * 80),
      status: AccountStatus.ACTIVE,
      isVerifiedAlumni: true,
    });

    const alumnusProfile = await AlumnusProfileModel.create({
      userId: user._id,
      fullName: m.name,
      graduationYear: m.gradYear,
      degree: m.degree,
      department: m.department,
      currentRole: m.role,
      currentCompany: m.company,
      industry: m.industry,
      yearsOfExperience: m.years,
      bio: `Seasoned ${m.role} at ${m.company} with ${m.years} years of industry experience in ${m.industry}. Passionate about coaching the next generation of university engineers in ${m.skills.slice(0, 3).join(', ')}.`,
      skills: m.skills,
      expertiseTags: m.expertiseTags,
      mentoringTopics: m.mentoringTopics,
      preferredStudentInterests: m.interests,
      maxConcurrentMentees: m.capacity,
      currentMenteesCount: m.status === MentoringStatus.FULL ? m.capacity : 0,
      availabilityWindows: [
        { dayOfWeek: 'TUESDAY', startTime: '18:00', endTime: '20:00', timezone: 'UTC' },
        { dayOfWeek: 'THURSDAY', startTime: '18:00', endTime: '20:00', timezone: 'UTC' },
        { dayOfWeek: 'SATURDAY', startTime: '10:00', endTime: '13:00', timezone: 'UTC' },
      ],
      mentoringStatus: m.status,
      isVerified: true,
      verificationStatus: VerificationStatus.APPROVED,
      institutionalId: `ALUM-${m.gradYear}-${Math.floor(1000 + Math.random() * 9000)}`,
      linkedinUrl: `https://linkedin.com/in/${m.name.toLowerCase().replace(/\s+/g, '-')}`,
      verifiedAt: new Date(),
      verifiedBy: alumniOfficerUser._id,
    });

    createdMentors.push({ user, alumnusProfile });
  }

  // 5. Seed 1 Unverified Alumnus for testing verification queue
  console.log('[Seed] Seeding 1 Unverified Alumnus in verification queue...');
  const unverifiedUser = await UserModel.create({
    email: 'unverified.alumnus@alumni.edu',
    passwordHash,
    role: UserRole.ALUMNI_MENTOR,
    fullName: 'David Sterling (Pending Verification)',
    phoneNumber: '+1-555-0999',
    status: AccountStatus.PENDING_VERIFICATION,
    isVerifiedAlumni: false,
  });

  const unverifiedProfile = await AlumnusProfileModel.create({
    userId: unverifiedUser._id,
    fullName: unverifiedUser.fullName,
    graduationYear: 2021,
    degree: 'B.S. Computer Science',
    department: 'Computer Science & Engineering',
    currentRole: 'Software Engineer',
    currentCompany: 'FinTech Innovations Corp',
    industry: 'Financial Technology',
    yearsOfExperience: 3,
    bio: 'Software engineer passionate about algorithms and full-stack web applications.',
    skills: ['JavaScript', 'React', 'Node.js'],
    expertiseTags: ['Web Development'],
    mentoringTopics: ['Resume Reviews', 'Junior Developer Tips'],
    preferredStudentInterests: ['Web Development'],
    maxConcurrentMentees: 2,
    currentMenteesCount: 0,
    mentoringStatus: MentoringStatus.AVAILABLE,
    isVerified: false,
    verificationStatus: VerificationStatus.PENDING,
    institutionalId: 'ALUM-2021-9988',
  });

  await VerificationRequestModel.create({
    alumnusProfileId: unverifiedProfile._id,
    userId: unverifiedUser._id,
    fullName: unverifiedProfile.fullName,
    institutionalId: unverifiedProfile.institutionalId!,
    degree: unverifiedProfile.degree,
    department: unverifiedProfile.department,
    graduationYear: unverifiedProfile.graduationYear,
    currentCompany: unverifiedProfile.currentCompany,
    currentRole: unverifiedProfile.currentRole,
    documentNote: 'Submitted diploma transcript PDF for verification.',
    status: VerificationStatus.PENDING,
  });

  // 6. Seed Realistic Mentorships, Requests, Sessions, Goals, and Feedback
  console.log('[Seed] Seeding Active Mentorship Relationships, Sessions, and Progress Records...');
  const student1 = createdStudents[0]; // Alex Chen
  const student2 = createdStudents[1]; // Priya Sharma
  const mentor1 = createdMentors[0];   // Rohan Mehta (Google)
  const mentor2 = createdMentors[1];   // Amina El-Sayed (Microsoft)

  // Mentorship 1: Alex Chen & Rohan Mehta
  const req1 = await MentorshipRequestModel.create({
    studentUserId: student1.user._id,
    studentProfileId: student1.profile._id,
    mentorProfileId: mentor1.alumnusProfile._id,
    mentorUserId: mentor1.user._id,
    objective: 'Prepare for tier-1 full stack and system design software engineering interviews.',
    targetTopics: ['System Design Preparation', 'FAANG Engineering Interviews'],
    preferredSchedule: 'Weekday evenings UTC',
    status: RequestStatus.ACCEPTED,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    respondedAt: new Date(),
  });

  // Increment mentor1 count
  await AlumnusProfileModel.findByIdAndUpdate(mentor1.alumnusProfile._id, {
    $inc: { currentMenteesCount: 1 },
  });

  const mentorship1 = await MentorshipModel.create({
    studentUserId: student1.user._id,
    studentProfileId: student1.profile._id,
    mentorUserId: mentor1.user._id,
    mentorProfileId: mentor1.alumnusProfile._id,
    requestId: req1._id,
    status: 'ACTIVE',
    startDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    lastActivityAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    engagementHealth: EngagementHealth.HEALTHY,
  });

  // Sessions for Mentorship 1
  const session1 = await SessionModel.create({
    mentorshipId: mentorship1._id,
    studentUserId: student1.user._id,
    mentorUserId: mentor1.user._id,
    title: 'Initial Orientation & Career Mapping',
    agenda: 'Review student background, outline software engineering target companies, and establish milestones.',
    scheduledAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    durationMinutes: 45,
    meetingUrl: 'https://meet.google.com/abc-mentorship-01',
    status: SessionStatus.COMPLETED,
    mentorNotes: 'Alex has strong React skills and solid fundamentals. Needs to practice scalable data modeling and caching strategies.',
    studentNotes: 'Rohan gave actionable advice on structuring system design diagrams and tackling high concurrency questions.',
  });

  const session2 = await SessionModel.create({
    mentorshipId: mentorship1._id,
    studentUserId: student1.user._id,
    mentorUserId: mentor1.user._id,
    title: 'Distributed Caching & Scalability Deep Dive',
    agenda: 'System design walkthrough of a rate limiter and Redis caching architecture.',
    scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    durationMinutes: 60,
    meetingUrl: 'https://meet.google.com/abc-mentorship-02',
    status: SessionStatus.SCHEDULED,
  });

  // Feedback for Session 1
  await FeedbackModel.create({
    mentorshipId: mentorship1._id,
    sessionId: session1._id,
    submittedBy: student1.user._id,
    reviewerRole: UserRole.STUDENT,
    overallRating: 5,
    communicationRating: 5,
    usefulnessRating: 5,
    goalProgressRating: 5,
    comments: 'Exceptional mentor! Rohan broke down complex architectural patterns into clear, actionable steps.',
  });

  await FeedbackModel.create({
    mentorshipId: mentorship1._id,
    sessionId: session1._id,
    submittedBy: mentor1.user._id,
    reviewerRole: UserRole.ALUMNI_MENTOR,
    overallRating: 5,
    communicationRating: 5,
    usefulnessRating: 4,
    goalProgressRating: 5,
    comments: 'Alex is well prepared, takes constructive feedback seriously, and completes tasks ahead of schedule.',
  });

  // Goals & Action Items for Mentorship 1
  const goal1 = await GoalModel.create({
    mentorshipId: mentorship1._id,
    createdBy: mentor1.user._id,
    title: 'Master Scalable Backend Architecture & Caching',
    description: 'Implement an end-to-end distributed rate limiter and write a technical design doc.',
    targetDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    status: GoalStatus.IN_PROGRESS,
  });

  await ActionItemModel.create([
    {
      goalId: goal1._id,
      mentorshipId: mentorship1._id,
      title: 'Draft System Design Document for Rate Limiter',
      description: 'Detail token bucket algorithm, Redis sliding window counters, and fallback handling.',
      assignedTo: student1.user._id,
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      status: ActionItemStatus.PENDING,
    },
    {
      goalId: goal1._id,
      mentorshipId: mentorship1._id,
      title: 'Review System Design Document Draft',
      description: 'Provide written architectural feedback on Alex’s rate limiter design doc.',
      assignedTo: mentor1.user._id,
      dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      status: ActionItemStatus.PENDING,
    },
  ]);

  // Messages in Mentorship 1
  await MessageModel.create([
    {
      mentorshipId: mentorship1._id,
      senderId: student1.user._id,
      senderRole: UserRole.STUDENT,
      content: 'Hi Rohan! Thank you for accepting my mentorship request. I am looking forward to our upcoming sessions.',
      readBy: [student1.user._id, mentor1.user._id],
    },
    {
      mentorshipId: mentorship1._id,
      senderId: mentor1.user._id,
      senderRole: UserRole.ALUMNI_MENTOR,
      content: 'Welcome Alex! Take a look at the goal and action item I added. See you at our scheduled session on Thursday.',
      readBy: [student1.user._id, mentor1.user._id],
    },
  ]);

  // Mentorship 2: Priya Sharma & Amina El-Sayed (AI/ML)
  const req2 = await MentorshipRequestModel.create({
    studentUserId: student2.user._id,
    studentProfileId: student2.profile._id,
    mentorProfileId: mentor2.alumnusProfile._id,
    mentorUserId: mentor2.user._id,
    objective: 'Transitioning machine learning models from prototype Jupyter notebooks to production APIs.',
    targetTopics: ['Machine Learning Career Paths', 'Research Publications'],
    preferredSchedule: 'Saturday mornings UTC',
    status: RequestStatus.ACCEPTED,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    respondedAt: new Date(),
  });

  await AlumnusProfileModel.findByIdAndUpdate(mentor2.alumnusProfile._id, {
    $inc: { currentMenteesCount: 1 },
  });

  const mentorship2 = await MentorshipModel.create({
    studentUserId: student2.user._id,
    studentProfileId: student2.profile._id,
    mentorUserId: mentor2.user._id,
    mentorProfileId: mentor2.alumnusProfile._id,
    requestId: req2._id,
    status: 'ACTIVE',
    startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    lastActivityAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    engagementHealth: EngagementHealth.HEALTHY,
  });

  // Seed 1 Pending Mentorship Request from Student 3 to Carlos Mendez (AWS)
  const student3 = createdStudents[2];
  const mentor3 = createdMentors[2];
  await MentorshipRequestModel.create({
    studentUserId: student3.user._id,
    studentProfileId: student3.profile._id,
    mentorProfileId: mentor3.alumnusProfile._id,
    mentorUserId: mentor3.user._id,
    objective: 'Seeking mentorship on cloud DevOps best practices and preparing for cloud engineering internships.',
    targetTopics: ['Cloud Best Practices', 'DevOps & SRE Career Roadmaps'],
    preferredSchedule: 'Flexible evenings',
    status: RequestStatus.PENDING,
    expiresAt: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
  });

  console.log('=== Database Seeding Completed Successfully! ===');
  console.log(`[Summary] Total Users Created: ${await UserModel.countDocuments()}`);
  console.log(`[Summary] Total Verified Alumni Mentors: ${await AlumnusProfileModel.countDocuments({ isVerified: true })}`);
  console.log(`[Summary] Total Students: ${await StudentProfileModel.countDocuments()}`);
  console.log(`[Summary] Total Pending Verifications: ${await VerificationRequestModel.countDocuments({ status: VerificationStatus.PENDING })}`);
  console.log(`[Summary] Total Mentorship Relationships: ${await MentorshipModel.countDocuments()}`);

  console.log('\n--- DEMO LOGIN CREDENTIALS ---');
  console.log('Password for all test accounts: Password123!\n');
  console.log('1. System Administrator: admin@university.edu');
  console.log('2. Alumni Relations Officer: officer@university.edu');
  console.log('3. Placement Officer: placement@university.edu');
  console.log('4. Student (Alex Chen): alex.chen@student.edu');
  console.log('5. Student (Priya Sharma): priya.sharma@student.edu');
  console.log('6. Verified Mentor (Rohan Mehta - Google): rohan.mehta@alumni.edu');
  console.log('7. Verified Mentor (Amina El-Sayed - Microsoft): amina.elsayed@alumni.edu');
  console.log('8. Unverified Alumnus: unverified.alumnus@alumni.edu');
  console.log('-------------------------------\n');

  await disconnectDatabase();
}

seed().catch((err) => {
  console.error('[Seed Error]:', err);
  process.exit(1);
});
