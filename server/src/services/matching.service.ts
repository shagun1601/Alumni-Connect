import { AlumnusProfileModel, IAlumnusProfile } from '../models/AlumnusProfile';
import { StudentProfileModel, IStudentProfile } from '../models/StudentProfile';
import { SystemSettingModel } from '../models/SystemSetting';
import { MentoringStatus } from '../types';
import { NotFoundError } from '../utils/errors';
import { serializeMentorProfile, PublicMentorDTO } from '../utils/serializers';

export interface MatchingWeights {
  careerGoalsWeight: number; // default 0.30
  skillsWeight: number;      // default 0.25
  industryWeight: number;    // default 0.20
  targetRoleWeight: number;  // default 0.15
  availabilityWeight: number;// default 0.10
}

export interface MatchResultItem {
  mentor: PublicMentorDTO;
  score: number; // 0 to 100
  breakdown: {
    careerGoalsScore: number;
    skillsScore: number;
    industryScore: number;
    targetRoleScore: number;
    availabilityScore: number;
  };
  explanation: string;
  matchedSkills: string[];
  matchedTopics: string[];
}

const STOP_WORDS = new Set(['and', '&', 'or', 'the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by']);

function tokenize(str: string): string[] {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
}

export class MatchingService {
  public static async getMatchingWeights(): Promise<MatchingWeights> {
    const setting = await SystemSettingModel.findOne({ key: 'MATCHING_WEIGHTS' });
    if (setting && setting.value) {
      return setting.value as MatchingWeights;
    }
    return {
      careerGoalsWeight: 0.30,
      skillsWeight: 0.25,
      industryWeight: 0.20,
      targetRoleWeight: 0.15,
      availabilityWeight: 0.10,
    };
  }

  public static calculateMatchScore(
    student: IStudentProfile,
    mentor: IAlumnusProfile,
    weights: MatchingWeights
  ): { score: number; breakdown: any; explanation: string; matchedSkills: string[]; matchedTopics: string[] } {
    // 1. Career Goals & Preferred Topics Alignment (0 to 1)
    const studentGoalsAndTopics = [
      ...(student.careerGoals || []),
      ...(student.preferredMentoringTopics || []),
    ];
    const mentorTopicsAndBio = [
      ...(mentor.mentoringTopics || []),
      ...(mentor.expertiseTags || []),
      mentor.bio || '',
    ];

    const studentGoalTokens = new Set(studentGoalsAndTopics.flatMap(tokenize));
    const mentorTopicTokens = new Set(mentorTopicsAndBio.flatMap(tokenize));

    const matchedTopics = (mentor.mentoringTopics || []).filter((mt) => {
      const mtLower = mt.toLowerCase();
      return studentGoalsAndTopics.some((sg) => {
        const sgLower = sg.toLowerCase();
        return sgLower.includes(mtLower) || mtLower.includes(sgLower) || tokenize(mt).some((t) => studentGoalTokens.has(t));
      });
    });

    let sharedGoalTokensCount = 0;
    studentGoalTokens.forEach((token) => {
      if (mentorTopicTokens.has(token)) sharedGoalTokensCount++;
    });

    const goalRatio = studentGoalTokens.size > 0
      ? Math.min(1.0, (sharedGoalTokensCount * 1.5 + matchedTopics.length * 2) / Math.max(4, studentGoalTokens.size * 0.6))
      : 0.6;

    // 2. Skills & Expertise Alignment (0 to 1)
    const studentSkills = (student.skills || []).map((s) => s.toLowerCase());
    const mentorSkills = (mentor.skills || []).map((s) => s.toLowerCase());

    const matchedSkills = (mentor.skills || []).filter((ms) => {
      const msLower = ms.toLowerCase();
      return studentSkills.some((ss) => ss === msLower || ss.includes(msLower) || msLower.includes(ss));
    });

    const skillScore = studentSkills.length > 0
      ? Math.min(1.0, Math.max(0.4, (matchedSkills.length / Math.max(1, Math.min(studentSkills.length, 3))) * 0.8 + 0.2))
      : 0.6;

    // 3. Industry Alignment (0 to 1)
    const studentIndustries = (student.targetIndustries || []).map((i) => i.toLowerCase());
    const mentorIndustry = (mentor.industry || '').toLowerCase();
    const industryMatched = studentIndustries.some(
      (si) => si.includes(mentorIndustry) || mentorIndustry.includes(si)
    );
    const industryScore = industryMatched ? 1.0 : (studentIndustries.length === 0 ? 0.6 : 0.3);

    // 4. Target Role Alignment (0 to 1)
    const studentRoles = (student.targetJobRoles || []).map((r) => r.toLowerCase());
    const mentorRole = (mentor.currentRole || '').toLowerCase();
    const studentRoleTokens = new Set(studentRoles.flatMap(tokenize));
    const mentorRoleTokens = tokenize(mentorRole);

    const roleMatched =
      studentRoles.some((sr) => sr.includes(mentorRole) || mentorRole.includes(sr)) ||
      mentorRoleTokens.some((t) => studentRoleTokens.has(t));

    const roleScore = roleMatched ? 1.0 : (studentRoles.length === 0 ? 0.6 : 0.3);

    // 5. Availability & Capacity (0 to 1)
    const hasWindows = Array.isArray(mentor.availabilityWindows) && mentor.availabilityWindows.length > 0;
    const availabilityScore = hasWindows ? 1.0 : 0.7;

    // Combined Weighted Score
    const rawScore =
      goalRatio * weights.careerGoalsWeight +
      skillScore * weights.skillsWeight +
      industryScore * weights.industryWeight +
      roleScore * weights.targetRoleWeight +
      availabilityScore * weights.availabilityWeight;

    const finalScore = Math.min(99, Math.max(25, Math.round(rawScore * 100)));

    // Generate explainable reason
    const explanationParts: string[] = [];
    if (industryMatched) {
      explanationParts.push(`operates in your target industry (${mentor.industry})`);
    }
    if (roleMatched) {
      explanationParts.push(`holds relevant role (${mentor.currentRole})`);
    }
    if (matchedSkills.length > 0) {
      explanationParts.push(`shares key skills (${matchedSkills.slice(0, 3).join(', ')})`);
    }
    if (matchedTopics.length > 0) {
      explanationParts.push(`offers your target mentoring topics (${matchedTopics.slice(0, 2).join(', ')})`);
    }

    const explanation = explanationParts.length > 0
      ? `Strong match because mentor ${explanationParts.join(', ')} with ${mentor.yearsOfExperience}+ years experience.`
      : `Recommended verified alumni mentor in ${mentor.department} with active mentoring capacity.`;

    return {
      score: finalScore,
      breakdown: {
        careerGoalsScore: Math.round(goalRatio * 100),
        skillsScore: Math.round(skillScore * 100),
        industryScore: Math.round(industryScore * 100),
        targetRoleScore: Math.round(roleScore * 100),
        availabilityScore: Math.round(availabilityScore * 100),
      },
      explanation,
      matchedSkills,
      matchedTopics,
    };
  }

  public static async getRecommendationsForStudent(
    studentUserId: string,
    filters?: {
      industry?: string;
      skill?: string;
      search?: string;
      minExperience?: number;
    }
  ): Promise<MatchResultItem[]> {
    const student = await StudentProfileModel.findOne({ userId: studentUserId });
    if (!student) {
      throw new NotFoundError('Student career profile not found. Please complete your profile.');
    }

    const weights = await this.getMatchingWeights();

    const query: any = {
      isVerified: true,
      mentoringStatus: { $ne: MentoringStatus.PAUSED },
      $expr: { $lt: ['$currentMenteesCount', '$maxConcurrentMentees'] },
    };

    if (filters?.industry) {
      query.industry = new RegExp(filters.industry, 'i');
    }
    if (filters?.skill) {
      query.skills = { $in: [new RegExp(filters.skill, 'i')] };
    }
    if (filters?.minExperience) {
      query.yearsOfExperience = { $gte: Number(filters.minExperience) };
    }
    if (filters?.search) {
      const searchRegex = new RegExp(filters.search, 'i');
      query.$or = [
        { fullName: searchRegex },
        { currentCompany: searchRegex },
        { currentRole: searchRegex },
        { bio: searchRegex },
        { skills: { $in: [searchRegex] } },
      ];
    }

    const eligibleMentors = await AlumnusProfileModel.find(query).populate('userId', 'fullName profilePictureUrl');

    const results: MatchResultItem[] = eligibleMentors.map((mentor) => {
      const match = this.calculateMatchScore(student, mentor, weights);
      const publicDto = serializeMentorProfile(mentor) as PublicMentorDTO;

      return {
        mentor: publicDto,
        score: match.score,
        breakdown: match.breakdown,
        explanation: match.explanation,
        matchedSkills: match.matchedSkills,
        matchedTopics: match.matchedTopics,
      };
    });

    results.sort((a, b) => b.score - a.score);

    return results;
  }
}
