import {
  SAMPLE_STUDENT_PROFILES,
  type SampleStudentProfile,
} from './interactupData';
import {
  storageService,
  type CircleOnboardingState,
  type EditableStudentProfile,
  type EventRegistrationRecord,
  type SavedRoadmapRecord,
  type StudentJourneyProfile,
  type StudentStudioSubmission,
} from '../services/storageService';

export interface DemoPersonaPreset {
  id: string;
  shortLabel: string;
  name: string;
  campus: string;
  tagline: string;
  accent: string;
  profile: Omit<StudentJourneyProfile, 'updatedAt'>;
  savedRoadmapPhases: string[];
  trackedSkillIds: string[];
  savedOpportunityIds: string[];
  eventRegistration: Omit<EventRegistrationRecord, 'registeredAt'>;
  studioSubmission: Omit<StudentStudioSubmission, 'submittedAt'>;
  joinedCircleIds: string[];
  connectedPeerIds: string[];
  circleOnboarding: Omit<CircleOnboardingState, 'updatedAt'>;
  skillProgress: Record<string, boolean>;
  userDirectoryCard: EditableStudentProfile;
}

export const DEMO_PERSONA_PRESETS: DemoPersonaPreset[] = [
  {
    id: 'demo-tech',
    shortLabel: 'Aarav · Tech',
    name: 'Aarav Verma',
    campus: 'IIT Roorkee · B.Tech CS (Demo Persona)',
    tagline: 'Tech & Hackathon Builder targeting national sprints and product roles',
    accent: '#C7F36B',
    profile: {
      studentName: 'Aarav Verma',
      campus: 'IIT Roorkee',
      interests: ['tech', 'startups', 'strategy'],
      skills: ['coding', 'research'],
      goalId: 'competitions',
    },
    savedRoadmapPhases: ['30D'],
    trackedSkillIds: ['coding', 'research'],
    savedOpportunityIds: ['opp-civic-impact-hackathon', 'opp-youth-product-internship'],
    eventRegistration: {
      eventId: 'evt-stratx-edition',
      eventTitle: 'STRAT-X National Strategy Case Sprint',
      name: 'Aarav Verma',
      email: 'aarav.verma@demo.interactup.in',
    },
    studioSubmission: {
      id: 'demo-sub-aarav',
      code: 'DEMO-01',
      title: 'CivicTransit: Real-Time Campus Shuttle Demand Router',
      category: 'Creative Labs',
      creatorName: 'Aarav Verma (Demo)',
      campus: 'IIT Roorkee',
      skills: ['React & TypeScript', 'Data Synthesis', '2-Min Demo Pitch'],
      summary:
        'A 36-hour civic-tech prototype predicting hostel-to-lecture transit bottlenecks and routing shared e-rickshaws during peak exam weeks.',
      challenge:
        'Students lost 25+ minutes daily waiting for unscheduled campus shuttles while off-peak vehicles ran empty across the perimeter loop.',
      deliverable: 'Interactive Web Prototype + 5-Slide Architecture Brief',
      projectUrl: 'https://github.com/interactup-demo/civic-transit-router',
    },
    joinedCircleIds: ['comm-builders', 'comm-strategy'],
    connectedPeerIds: ['prof-2'],
    circleOnboarding: {
      completed: true,
      interests: ['strategy', 'leadership'],
      goal: 'win-cases',
      format: 'team-sprint',
      recommendedCircle: 'STRAT-X & Strategy Case Labs',
    },
    skillProgress: {
      'm-f1': true,
      'm-f2': true,
      'm-s1': true,
      'm-s2': true,
    },
    userDirectoryCard: {
      id: 'demo-user-aarav',
      initials: 'AV',
      name: 'Aarav Verma',
      campusLabel: 'Demo Persona · B.Tech CS, IIT Roorkee',
      focusRole: 'Hackathon Builder & Product Prototyper',
      circleName: 'Youth Tech & Hackathon Collective',
      skills: ['Coding & Prototyping', 'Research & Strategy', 'Live Product Demos'],
      interestTags: ['tech', 'startups', 'strategy'],
      currentBuild:
        'Polishing a 36-hour civic transit prototype and rehearsing a 2-minute live pitch for national hackathons.',
      accent: '#C7F36B',
      isUserProfile: true,
    },
  },
  {
    id: 'demo-strategy',
    shortLabel: 'Meera · Strategy',
    name: 'Meera Iyer',
    campus: 'SRCC Delhi · Economics (Demo Persona)',
    tagline: 'Strategy & Case Competitor preparing for consulting & editorial internships',
    accent: '#375CFF',
    profile: {
      studentName: 'Meera Iyer',
      campus: 'SRCC, University of Delhi',
      interests: ['strategy', 'speaking', 'design'],
      skills: ['research', 'writing'],
      goalId: 'internships',
    },
    savedRoadmapPhases: ['30D', '60D'],
    trackedSkillIds: ['research', 'writing'],
    savedOpportunityIds: ['opp-stratx-challenge', 'opp-editorial-design-intern'],
    eventRegistration: {
      eventId: 'evt-linkedin-story-lab',
      eventTitle: 'LinkedIn Portfolio Clinic: Write Without Clichés',
      name: 'Meera Iyer',
      email: 'meera.iyer@demo.interactup.in',
    },
    studioSubmission: {
      id: 'demo-sub-meera',
      code: 'DEMO-02',
      title: 'Tier-2 Solar Cold-Chain Unit Economics Case Deck',
      category: 'Strategy Decks',
      creatorName: 'Meera Iyer (Demo)',
      campus: 'SRCC Delhi',
      skills: ['Issue Tree Framing', 'Financial Modeling', 'Executive Writing'],
      summary:
        'A crisp 6-slide consulting memo analyzing payback periods and cooperative financing for solar cold-storage hubs in Nashik.',
      challenge:
        'Distill 40 pages of agricultural logistics data into an executive-ready capital allocation recommendation defended in 5 minutes.',
      deliverable: '6-Slide Strategy Deck + Sensitivity Appendix',
      projectUrl: 'https://interactup.in',
    },
    joinedCircleIds: ['comm-strategy', 'comm-speaking'],
    connectedPeerIds: ['prof-1'],
    circleOnboarding: {
      completed: true,
      interests: ['strategy', 'branding'],
      goal: 'career-presence',
      format: 'studio-clinic',
      recommendedCircle: 'Career & Personal Branding Lab',
    },
    skillProgress: {
      'm-f1': true,
      'm-f2': true,
      'm-f3': true,
      'm-s1': true,
      'm-s3': true,
    },
    userDirectoryCard: {
      id: 'demo-user-meera',
      initials: 'MI',
      name: 'Meera Iyer',
      campusLabel: 'Demo Persona · Economics, SRCC Delhi',
      focusRole: 'STRAT-X Case Strategist & Editorial Writer',
      circleName: 'STRAT-X Strategy & Case Guild',
      skills: ['Research & Strategy', 'Editorial Writing', 'Executive Decks'],
      interestTags: ['strategy', 'speaking', 'design'],
      currentBuild:
        'Co-authoring a 6-slide rural solar cold-chain case study and refining portfolio proof-of-work essays.',
      accent: '#375CFF',
      isUserProfile: true,
    },
  },
  {
    id: 'demo-impact',
    shortLabel: 'Kabir · Impact',
    name: 'Kabir Sen',
    campus: "St. Xavier's Kolkata · Sociology (Demo Persona)",
    tagline: 'Campus Speaker & Social Impact Organizer scaling peer circles',
    accent: '#FF8066',
    profile: {
      studentName: 'Kabir Sen',
      campus: "St. Xavier's College, Kolkata",
      interests: ['social-impact', 'speaking'],
      skills: ['pitching', 'organizing'],
      goalId: 'impact',
    },
    savedRoadmapPhases: ['30D'],
    trackedSkillIds: ['pitching', 'organizing'],
    savedOpportunityIds: ['opp-speaking-fellow', 'opp-campus-catalyst'],
    eventRegistration: {
      eventId: 'evt-open-mic-fluency',
      eventTitle: 'Weekend Fluency Arena: Impromptu & Debate Night',
      name: 'Kabir Sen',
      email: 'kabir.sen@demo.interactup.in',
    },
    studioSubmission: {
      id: 'demo-sub-kabir',
      code: 'DEMO-03',
      title: 'Zero-Jargon First-Year Campus Listening Playbook',
      category: 'Community Stories',
      creatorName: 'Kabir Sen (Demo)',
      campus: "St. Xavier's Kolkata",
      skills: ['Circle Facilitation', 'Impromptu Speaking', 'Youth Organizing'],
      summary:
        'A practical 12-person peer circle facilitation guide piloted with 60 first-year students to replace intimidating campus icebreakers with candid dialogue.',
      challenge:
        'New undergraduates hesitated to join speaking clubs because existing formats rewarded loud polish over authentic first attempts.',
      deliverable: 'Facilitation Playbook + 16 Prompt Cards',
      projectUrl: 'https://interactup.in',
    },
    joinedCircleIds: ['comm-wellness', 'comm-speaking'],
    connectedPeerIds: ['prof-3', 'prof-4'],
    circleOnboarding: {
      completed: true,
      interests: ['speaking', 'wellness'],
      goal: 'stage-confidence',
      format: 'live-stage',
      recommendedCircle: 'Speaking & Fluency Sanctuary',
    },
    skillProgress: {
      'm-f1': true,
      'm-f2': true,
      'm-f3': true,
      'm-c1': true,
      'm-c2': true,
    },
    userDirectoryCard: {
      id: 'demo-user-kabir',
      initials: 'KS',
      name: 'Kabir Sen',
      campusLabel: "Demo Persona · Sociology, St. Xavier's Kolkata",
      focusRole: 'Campus Circle Host & Youth Debate Moderator',
      circleName: 'Connect Circle Candor & Impact Core',
      skills: ['Pitching & Speaking', 'Event Organizing', 'Peer Facilitation'],
      interestTags: ['social-impact', 'speaking'],
      currentBuild:
        'Running weekly 90-second impromptu speaking floors and mentoring 12-seat Connect Circles on campus.',
      accent: '#FF8066',
      isUserProfile: true,
    },
  },
];

function buildSeededEditableProfiles(
  userCard: EditableStudentProfile
): EditableStudentProfile[] {
  const base: EditableStudentProfile[] = SAMPLE_STUDENT_PROFILES.map(
    (p: SampleStudentProfile) => ({
      ...p,
      isUserProfile: false,
    })
  );
  return [userCard, ...base];
}

export function applyDemoPreset(preset: DemoPersonaPreset): {
  profile: StudentJourneyProfile;
  onboarding: CircleOnboardingState;
} {
  const now = new Date().toISOString();
  const profile: StudentJourneyProfile = {
    ...preset.profile,
    updatedAt: now,
  };

  const savedRoadmap: SavedRoadmapRecord = {
    profile,
    checkedPhases: preset.savedRoadmapPhases,
    trackedSkillIds: preset.trackedSkillIds,
    savedAt: now,
  };

  const onboarding: CircleOnboardingState = {
    ...preset.circleOnboarding,
    updatedAt: now,
  };

  storageService.saveStudentProfile(profile);
  storageService.saveRoadmap(savedRoadmap);
  storageService.saveOpportunityIds(preset.savedOpportunityIds);
  storageService.saveEventRegistrations([
    {
      ...preset.eventRegistration,
      registeredAt: now,
    },
  ]);
  storageService.saveStudioSubmissions([
    {
      ...preset.studioSubmission,
      submittedAt: now,
    },
  ]);
  storageService.saveJoinedCircleIds(preset.joinedCircleIds);
  storageService.saveConnectedPeerIds(preset.connectedPeerIds);
  storageService.saveEditableProfiles(buildSeededEditableProfiles(preset.userDirectoryCard));
  storageService.saveCircleOnboarding(onboarding);
  storageService.saveSkillProgress(preset.skillProgress);
  storageService.saveActiveDemoPresetId(preset.id);

  return { profile, onboarding };
}

export function resetDemoMode(): void {
  storageService.clearAllDemoData();
}
