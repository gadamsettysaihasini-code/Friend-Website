/**
 * INTERACTUP — Modular Client-Side Persistence Service (Hackathon Demo Layer)
 *
 * Architecture Note:
 * This application currently runs as a client-only React + Vite SPA without a hosted database.
 * All read/write operations are isolated behind this service module so a REST API, Express
 * server, or Firestore/PostgreSQL backend can replace `localStorage` with zero UI rewrites.
 *
 * Demo Limitations:
 * - Data persists per browser/device in `window.localStorage` (not synced across devices).
 * - Clearing browser site data resets saved roadmaps, RSVPs, projects, and demo profiles.
 */

import type { DashboardOpportunity } from '../data/dashboardData';

const PREFIX = 'interactup_v2_';

export const STORAGE_KEYS = {
  studentProfile: `${PREFIX}student_profile`,
  savedRoadmap: `${PREFIX}saved_roadmap`,
  savedOpportunityIds: `${PREFIX}saved_opportunities`,
  savedEventIds: `${PREFIX}saved_events`,
  eventRegistrations: `${PREFIX}event_registrations`,
  studioSubmissions: `${PREFIX}studio_submissions`,
  joinedCircleIds: `${PREFIX}joined_circles`,
  connectedPeerIds: `${PREFIX}connected_peers`,
  editableProfiles: `${PREFIX}editable_profiles`,
  circleOnboarding: `${PREFIX}circle_onboarding`,
  communityApplications: `${PREFIX}community_applications`,
  skillProgress: `${PREFIX}skill_progress`,
  demoModePreset: `${PREFIX}demo_mode_preset`,
  memberProfile: `${PREFIX}member_profile`,
  dashboardJoinedInitiatives: `${PREFIX}dashboard_joined_initiatives`,
  dashboardSkills: `${PREFIX}dashboard_skills`,
  dashboardCommunityPosts: `${PREFIX}dashboard_community_posts`,
  savedCommunityPostIds: `${PREFIX}saved_community_posts`,
  collaborationRequests: `${PREFIX}collaboration_requests`,
  dashboardActivities: `${PREFIX}dashboard_activities`,
  aiCareerAssessment: `${PREFIX}ai_career_assessment`,
  aiCareerPlan: `${PREFIX}ai_career_plan`,
  aiBookmarkedProjectIds: `${PREFIX}ai_bookmarked_projects`,
  impactBadgeHistory: `${PREFIX}impact_badge_history`,
  managedOpportunities: `${PREFIX}managed_opportunities`,
} as const;

export interface MemberProfile {
  fullName: string;
  email: string;
  college: string;
  department: string;
  academicYear: string;
  areasOfInterest: string[];
  bio: string;
  joinedAt: string;
}

export interface DashboardSkillItem {
  id: string;
  name: string;
  category: string;
  sessionsCompleted: number;
  targetSessions: number;
  lastPracticed: string;
}

export interface DashboardCommunityReply {
  id: string;
  authorName: string;
  authorMeta: string;
  body: string;
  createdAt: string;
}

export interface DashboardCommunityComment {
  id: string;
  authorName: string;
  authorMeta: string;
  body: string;
  createdAt: string;
  replies?: DashboardCommunityReply[];
}

export type CommunityPostCategory =
  | 'Project Idea'
  | 'Question'
  | 'Achievement'
  | 'Event Announcement'
  | 'Learning Experience'
  | 'General Update';

export interface DashboardCommunityPost {
  id: string;
  authorName: string;
  authorCollege: string;
  authorRole: string;
  authorProfileId?: string;
  kind: 'Discussion' | 'Announcement';
  category?: CommunityPostCategory;
  title: string;
  body: string;
  resourceLink?: string;
  resourceLabel?: string;
  createdAt: string;
  editedAt?: string;
  likedByMe: boolean;
  likesCount: number;
  comments: DashboardCommunityComment[];
  isOwnPost?: boolean;
  isDemoData?: boolean;
}

export interface CollaborationRequestRecord {
  id: string;
  targetStudentId: string;
  targetStudentName: string;
  targetCollege: string;
  focusArea: string;
  note: string;
  status: 'Pending';
  sentAt: string;
}

export interface DashboardActivityItem {
  id: string;
  action: string;
  target: string;
  category: 'opportunity' | 'event' | 'initiative' | 'skill' | 'community' | 'profile';
  timestamp: string;
  isoTimestamp?: string;
}

export type SkillProficiencyLevel = 'Beginner' | 'Intermediate' | 'Proficient' | 'Advanced';
export type SkillEntryCategory = 'Technical Skill' | 'Programming Language' | 'Tool & Technology';

export interface CareerSkillEntry {
  id: string;
  name: string;
  category: SkillEntryCategory;
  proficiency: SkillProficiencyLevel;
}

export interface CareerSkillAssessment {
  careerPathId: string;
  customCareerGoal: string;
  weeklyHours: number;
  areasOfInterest: string[];
  skills: CareerSkillEntry[];
  updatedAt: string;
}

export interface VerifiedResourceItem {
  id: string;
  title: string;
  provider: string;
  url: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  careers: string[];
  skills: string[];
  summary: string;
}

export interface SkillGapAnalysisResult {
  existingStrengths: Array<{ skill: string; level: string; note: string }>;
  missingSkills: Array<{ skill: string; priority: 'High' | 'Medium'; reason: string }>;
  skillsToImprove: Array<{
    skill: string;
    currentLevel: string;
    targetLevel: string;
    action: string;
  }>;
  learningPriorities: Array<{
    skill: string;
    urgency: 'Immediate' | 'Next Up' | 'Consolidate';
    rationale: string;
  }>;
  suggestedProjectHighlights: string[];
}

export interface CareerRoadmapMilestone {
  id: string;
  label: string;
  completed: boolean;
}

export interface CareerRoadmapStage {
  id: string;
  stage: 'Beginner' | 'Intermediate' | 'Advanced';
  title: string;
  estimatedWeeks: number;
  estimatedHours: number;
  focusSkills: string[];
  practicalProject: string;
  milestones: CareerRoadmapMilestone[];
}

export interface WeeklyLearningTask {
  id: string;
  weekNumber: number;
  stage: 'Beginner' | 'Intermediate' | 'Advanced';
  skillToLearn: string;
  learningObjective: string;
  practiceActivity: string;
  suggestedResourceTitle: string;
  suggestedResourceUrl: string;
  suggestedResourceProvider: string;
  estimatedHours: number;
  completed: boolean;
}

export interface PortfolioProjectIdea {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  objective: string;
  technologies: string[];
  expectedOutcome: string;
}

export interface CareerIntelligencePlan {
  id: string;
  generatedAt: string;
  source: 'gemini' | 'rule-based';
  modelUsed: string | null;
  fallbackNotice: string | null;
  careerGoalTitle: string;
  careerPathId: string;
  weeklyHours: number;
  totalEstimatedWeeks: number;
  readinessScore: number;
  baselineReadinessScore?: number;
  executiveSummary: string;
  gapAnalysis: SkillGapAnalysisResult;
  domainScores: Array<{ domain: string; currentScore: number; targetScore: number }>;
  roadmapStages: CareerRoadmapStage[];
  weeklyPlan: WeeklyLearningTask[];
  portfolioProjects: PortfolioProjectIdea[];
  masteredSkillNames: string[];
  completedGapSkillNames?: string[];
  completedProjectIds?: string[];
}

export interface StudentJourneyProfile {
  studentName: string;
  campus: string;
  interests: string[];
  skills: string[];
  goalId: string;
  updatedAt: string;
}

export interface SavedRoadmapRecord {
  profile: StudentJourneyProfile;
  checkedPhases: string[];
  trackedSkillIds: string[];
  savedAt: string;
}

export interface EventRegistrationRecord {
  eventId: string;
  eventTitle: string;
  name: string;
  email: string;
  registeredAt: string;
}

export interface StudentStudioSubmission {
  id: string;
  code: string;
  title: string;
  category: 'Strategy Decks' | 'Speaking Breakthroughs' | 'Creative Labs' | 'Community Stories';
  creatorName: string;
  campus: string;
  skills: string[];
  summary: string;
  challenge: string;
  deliverable: string;
  projectUrl?: string;
  submittedAt: string;
}

export interface EditableStudentProfile {
  id: string;
  initials: string;
  name: string;
  campusLabel: string;
  focusRole: string;
  circleName: string;
  skills: string[];
  interestTags: string[];
  currentBuild: string;
  accent: string;
  isUserProfile?: boolean;
}

export interface CircleOnboardingState {
  completed: boolean;
  interests: string[];
  goal: string;
  format: string;
  recommendedCircle: string;
  updatedAt: string;
}

export interface CommunityApplicationRecord {
  id: string;
  fullName: string;
  email: string;
  institution: string;
  course?: string;
  yearOfStudy?: string;
  areasOfInterest?: string[];
  track: string;
  goalNote: string;
  submittedAt: string;
}

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function safeRemove(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore storage errors
  }
}

export const storageService = {
  // 1. Student Profile (shared across Impact Journey, Opportunity Match Engine, Community)
  getStudentProfile(): StudentJourneyProfile | null {
    return safeRead<StudentJourneyProfile | null>(STORAGE_KEYS.studentProfile, null);
  },
  saveStudentProfile(profile: StudentJourneyProfile): boolean {
    return safeWrite(STORAGE_KEYS.studentProfile, profile);
  },

  // 2. Impact Journey Saved Roadmap
  getSavedRoadmap(): SavedRoadmapRecord | null {
    return safeRead<SavedRoadmapRecord | null>(STORAGE_KEYS.savedRoadmap, null);
  },
  saveRoadmap(record: SavedRoadmapRecord): boolean {
    return safeWrite(STORAGE_KEYS.savedRoadmap, record);
  },
  clearSavedRoadmap(): void {
    safeRemove(STORAGE_KEYS.savedRoadmap);
  },

  // 3. Discover — Saved Opportunities
  getSavedOpportunityIds(): string[] {
    const legacy = safeRead<string[]>('interactup_saved_opps', []);
    return safeRead<string[]>(STORAGE_KEYS.savedOpportunityIds, legacy);
  },
  saveOpportunityIds(ids: string[]): boolean {
    return safeWrite(STORAGE_KEYS.savedOpportunityIds, ids);
  },

  // 4. Events — Full Registration Records (with duplicate check)
  getEventRegistrations(): EventRegistrationRecord[] {
    const records = safeRead<EventRegistrationRecord[] | null>(
      STORAGE_KEYS.eventRegistrations,
      null
    );
    if (records) return records;
    // Migrate legacy ID-only RSVPs gracefully if present
    const legacyIds = safeRead<string[]>('interactup_rsvps', []);
    return legacyIds.map((eventId) => ({
      eventId,
      eventTitle: 'InteractUp Session',
      name: 'Community Member',
      email: 'saved@local.demo',
      registeredAt: new Date().toISOString(),
    }));
  },
  saveEventRegistrations(records: EventRegistrationRecord[]): boolean {
    return safeWrite(STORAGE_KEYS.eventRegistrations, records);
  },

  getSavedEventIds(): string[] {
    return safeRead<string[]>(STORAGE_KEYS.savedEventIds, []);
  },
  saveEventIds(ids: string[]): boolean {
    return safeWrite(STORAGE_KEYS.savedEventIds, ids);
  },

  // 5. Studio — Student Submitted Projects
  getStudioSubmissions(): StudentStudioSubmission[] {
    const v2 = safeRead<StudentStudioSubmission[] | null>(STORAGE_KEYS.studioSubmissions, null);
    if (v2) return v2;
    const legacy = safeRead<Array<Partial<StudentStudioSubmission>>>(
      'interactup_student_studio_items',
      []
    );
    return legacy
      .filter((item) => Boolean(item.id && item.title))
      .map((item, idx) => ({
        id: item.id ?? `user-proj-${idx}`,
        code: item.code ?? `YOU-0${idx + 1}`,
        title: item.title ?? 'Student Project',
        category: item.category ?? 'Strategy Decks',
        creatorName: item.creatorName ?? 'Student Builder',
        campus: item.campus ?? 'India Campus',
        skills: item.skills ?? ['Applied Craft'],
        summary: item.summary ?? '',
        challenge: item.challenge ?? 'Self-initiated student project built inside InteractUp.',
        deliverable: item.deliverable ?? 'Project Artifact',
        projectUrl: item.projectUrl,
        submittedAt: item.submittedAt ?? new Date().toISOString(),
      }));
  },
  saveStudioSubmissions(items: StudentStudioSubmission[]): boolean {
    return safeWrite(STORAGE_KEYS.studioSubmissions, items);
  },

  // 6. Community — Joined Circles & Connected Peers
  getJoinedCircleIds(): string[] {
    const legacy = safeRead<string[]>('interactup_joined_circles', []);
    return safeRead<string[]>(STORAGE_KEYS.joinedCircleIds, legacy);
  },
  saveJoinedCircleIds(ids: string[]): boolean {
    return safeWrite(STORAGE_KEYS.joinedCircleIds, ids);
  },

  getConnectedPeerIds(): string[] {
    const legacy = safeRead<string[]>('interactup_connected_peers', []);
    return safeRead<string[]>(STORAGE_KEYS.connectedPeerIds, legacy);
  },
  saveConnectedPeerIds(ids: string[]): boolean {
    return safeWrite(STORAGE_KEYS.connectedPeerIds, ids);
  },

  // 7. Community — Editable Demo Profiles
  getEditableProfiles(): EditableStudentProfile[] | null {
    return safeRead<EditableStudentProfile[] | null>(STORAGE_KEYS.editableProfiles, null);
  },
  saveEditableProfiles(profiles: EditableStudentProfile[]): boolean {
    return safeWrite(STORAGE_KEYS.editableProfiles, profiles);
  },
  resetEditableProfiles(): void {
    safeRemove(STORAGE_KEYS.editableProfiles);
  },

  // 8. Community 3-Step Circle Onboarding
  getCircleOnboarding(): CircleOnboardingState | null {
    return safeRead<CircleOnboardingState | null>(STORAGE_KEYS.circleOnboarding, null);
  },
  saveCircleOnboarding(state: CircleOnboardingState): boolean {
    return safeWrite(STORAGE_KEYS.circleOnboarding, state);
  },

  // 9. Community Intake Modal Applications
  getCommunityApplications(): CommunityApplicationRecord[] {
    return safeRead<CommunityApplicationRecord[]>(STORAGE_KEYS.communityApplications, []);
  },
  saveCommunityApplications(records: CommunityApplicationRecord[]): boolean {
    return safeWrite(STORAGE_KEYS.communityApplications, records);
  },

  // 10. Skill Journey Demo Progress
  getSkillProgress(): Record<string, boolean> | null {
    return safeRead<Record<string, boolean> | null>(STORAGE_KEYS.skillProgress, null);
  },
  saveSkillProgress(map: Record<string, boolean>): boolean {
    return safeWrite(STORAGE_KEYS.skillProgress, map);
  },

  // 11. Hackathon Judge Demo Mode State
  getActiveDemoPresetId(): string | null {
    return safeRead<string | null>(STORAGE_KEYS.demoModePreset, null);
  },
  saveActiveDemoPresetId(presetId: string | null): boolean {
    if (!presetId) {
      safeRemove(STORAGE_KEYS.demoModePreset);
      return true;
    }
    return safeWrite(STORAGE_KEYS.demoModePreset, presetId);
  },

  // 12. Student Member Dashboard State
  getMemberProfile(): MemberProfile | null {
    return safeRead<MemberProfile | null>(STORAGE_KEYS.memberProfile, null);
  },
  saveMemberProfile(profile: MemberProfile): boolean {
    return safeWrite(STORAGE_KEYS.memberProfile, profile);
  },

  getDashboardJoinedInitiatives(): string[] {
    return safeRead<string[]>(STORAGE_KEYS.dashboardJoinedInitiatives, []);
  },
  saveDashboardJoinedInitiatives(ids: string[]): boolean {
    return safeWrite(STORAGE_KEYS.dashboardJoinedInitiatives, ids);
  },

  getDashboardSkills(): DashboardSkillItem[] | null {
    return safeRead<DashboardSkillItem[] | null>(STORAGE_KEYS.dashboardSkills, null);
  },
  saveDashboardSkills(skills: DashboardSkillItem[]): boolean {
    return safeWrite(STORAGE_KEYS.dashboardSkills, skills);
  },

  getDashboardCommunityPosts(): DashboardCommunityPost[] | null {
    return safeRead<DashboardCommunityPost[] | null>(STORAGE_KEYS.dashboardCommunityPosts, null);
  },
  saveDashboardCommunityPosts(posts: DashboardCommunityPost[]): boolean {
    return safeWrite(STORAGE_KEYS.dashboardCommunityPosts, posts);
  },

  getSavedCommunityPostIds(): string[] {
    return safeRead<string[]>(STORAGE_KEYS.savedCommunityPostIds, []);
  },
  saveCommunityPostIds(ids: string[]): boolean {
    return safeWrite(STORAGE_KEYS.savedCommunityPostIds, ids);
  },

  getCollaborationRequests(): CollaborationRequestRecord[] {
    return safeRead<CollaborationRequestRecord[]>(STORAGE_KEYS.collaborationRequests, []);
  },
  saveCollaborationRequests(records: CollaborationRequestRecord[]): boolean {
    return safeWrite(STORAGE_KEYS.collaborationRequests, records);
  },

  getDashboardActivities(): DashboardActivityItem[] | null {
    return safeRead<DashboardActivityItem[] | null>(STORAGE_KEYS.dashboardActivities, null);
  },
  saveDashboardActivities(items: DashboardActivityItem[]): boolean {
    return safeWrite(STORAGE_KEYS.dashboardActivities, items);
  },

  // 13. AI Skill Intelligence & Career Roadmap Persistence
  getAICareerAssessment(): CareerSkillAssessment | null {
    return safeRead<CareerSkillAssessment | null>(STORAGE_KEYS.aiCareerAssessment, null);
  },
  saveAICareerAssessment(assessment: CareerSkillAssessment): boolean {
    return safeWrite(STORAGE_KEYS.aiCareerAssessment, assessment);
  },

  getAICareerPlan(): CareerIntelligencePlan | null {
    return safeRead<CareerIntelligencePlan | null>(STORAGE_KEYS.aiCareerPlan, null);
  },
  saveAICareerPlan(plan: CareerIntelligencePlan | null): boolean {
    if (!plan) {
      safeRemove(STORAGE_KEYS.aiCareerPlan);
      return true;
    }
    return safeWrite(STORAGE_KEYS.aiCareerPlan, plan);
  },

  getAIBookmarkedProjectIds(): string[] {
    return safeRead<string[]>(STORAGE_KEYS.aiBookmarkedProjectIds, []);
  },
  saveAIBookmarkedProjectIds(ids: string[]): boolean {
    return safeWrite(STORAGE_KEYS.aiBookmarkedProjectIds, ids);
  },

  // 14. Impact Dashboard Achievement Unlock History
  getImpactBadgeHistory(): Record<string, string> {
    return safeRead<Record<string, string>>(STORAGE_KEYS.impactBadgeHistory, {});
  },
  saveImpactBadgeHistory(history: Record<string, string>): boolean {
    return safeWrite(STORAGE_KEYS.impactBadgeHistory, history);
  },

  // 15. Managed Opportunities Catalog (Admin CRUD persistence)
  getManagedOpportunities(): DashboardOpportunity[] | null {
    return safeRead<DashboardOpportunity[] | null>(STORAGE_KEYS.managedOpportunities, null);
  },
  saveManagedOpportunities(items: DashboardOpportunity[]): boolean {
    return safeWrite(STORAGE_KEYS.managedOpportunities, items);
  },
  resetManagedOpportunities(): void {
    safeRemove(STORAGE_KEYS.managedOpportunities);
  },

  clearAllDemoData(): void {
    Object.values(STORAGE_KEYS).forEach((key) => safeRemove(key));
    safeRemove('interactup_saved_opps');
    safeRemove('interactup_rsvps');
    safeRemove('interactup_student_studio_items');
    safeRemove('interactup_joined_circles');
    safeRemove('interactup_connected_peers');
  },
};
