/**
 * INTERACTUP — Transparent Rule-Based Opportunity Match Engine
 *
 * Explicitly deterministic, weighted scoring model (NOT an opaque AI black box):
 *   Total Match % = Interest Alignment (45%) + Skill Readiness (35%) + Goal Alignment (20%)
 *
 * Every score surfaces:
 * - Exact sub-scores and readable match reasons
 * - Matched skills vs. missing skills
 * - Concrete "What to Learn Next" recommendation linked to InteractUp rooms
 */

import { OPPORTUNITIES, type Opportunity } from '../data/interactupData';

export const CANONICAL_INTERESTS = [
  { id: 'speaking', label: 'Public Speaking' },
  { id: 'strategy', label: 'Strategy & Cases' },
  { id: 'tech', label: 'Tech & Hackathons' },
  { id: 'social-impact', label: 'Social Impact & NGO' },
  { id: 'design', label: 'Design & Storytelling' },
  { id: 'startups', label: 'Startups & Product' },
] as const;

export const CANONICAL_SKILLS = [
  {
    id: 'research',
    label: 'Research & Slide Synthesis',
    learnAction: 'Practice 6-slide issue-tree framing inside STRAT-X Strategy Clinics.',
    roomName: 'STRAT-X Case Labs',
    sectionId: 'initiatives',
  },
  {
    id: 'pitching',
    label: 'Public Speaking & Pitching',
    learnAction: 'Complete 3 live 90-second impromptu rounds in Saturday Fluency Arenas.',
    roomName: 'Speaking Sanctuaries',
    sectionId: 'events',
  },
  {
    id: 'coding',
    label: 'Coding & Rapid Prototyping',
    learnAction: 'Join a 36-hour Youth Tech Collective pod to ship a working demo.',
    roomName: 'Youth Tech Collective',
    sectionId: 'community',
  },
  {
    id: 'design-ux',
    label: 'Visual Design & UX Thinking',
    learnAction: 'Co-design a visual prompt deck or UI teardown in InteractUp Studio.',
    roomName: 'InteractUp Studio',
    sectionId: 'studio',
  },
  {
    id: 'writing',
    label: 'Storytelling & Portfolio Writing',
    learnAction: 'Draft and peer-review an honest reflection using the LinkedIn Portfolio Builder.',
    roomName: 'Portfolio Builder Clinic',
    sectionId: 'portfolio-builder',
  },
  {
    id: 'organizing',
    label: 'Facilitation & Campus Organizing',
    learnAction: 'Shadow a 10–12 peer Connect Circle host and review the facilitation run-sheet.',
    roomName: 'Connect Circles',
    sectionId: 'community',
  },
] as const;

export const CANONICAL_GOALS = [
  {
    id: 'internships',
    label: 'Crack Internships & Placements',
    sub: 'Build sharp proof-of-work & interview poise',
    accent: '#375CFF',
  },
  {
    id: 'competitions',
    label: 'Win Hackathons & Case Sprints',
    sub: 'Ship decks & working prototypes in cross-campus squads',
    accent: '#C7F36B',
  },
  {
    id: 'voice',
    label: 'Conquer Stage Fear & Lead Rooms',
    sub: 'Move from hesitant listener to poised speaker & host',
    accent: '#FF8066',
  },
  {
    id: 'impact',
    label: 'Build Scholarship & NGO Impact',
    sub: 'Anchor high-trust circles & verifiable social leadership',
    accent: '#C7F36B',
  },
] as const;

export interface NextLearningRecommendation {
  skillId: string;
  skillLabel: string;
  action: string;
  roomName: string;
  sectionId: string;
}

export interface OpportunityMatchResult {
  opportunity: Opportunity;
  matchPercentage: number;
  tier: 'Strong Match' | 'Good Fit' | 'Growth Stretch';
  breakdown: {
    interestScore: number; // 0..45
    skillScore: number; // 0..35
    goalScore: number; // 0..20
  };
  matchedInterestLabels: string[];
  matchedSkillLabels: string[];
  missingSkillIds: string[];
  missingSkillLabels: string[];
  reasons: string[];
  nextToLearn: NextLearningRecommendation | null;
}

const INTEREST_LABEL_MAP = new Map<string, string>(
  CANONICAL_INTERESTS.map((item) => [item.id, item.label])
);
const SKILL_MAP = new Map<string, (typeof CANONICAL_SKILLS)[number]>(
  CANONICAL_SKILLS.map((item) => [item.id, item])
);
const GOAL_LABEL_MAP = new Map<string, string>(
  CANONICAL_GOALS.map((item) => [item.id, item.label])
);

export function getInterestLabel(id: string): string {
  return INTEREST_LABEL_MAP.get(id) ?? id;
}

export function getSkillLabel(id: string): string {
  return SKILL_MAP.get(id)?.label ?? id;
}

export function evaluateOpportunityMatch(
  opportunity: Opportunity,
  studentInterests: string[],
  studentSkills: string[],
  studentGoalId: string
): OpportunityMatchResult {
  // 1. Interest Alignment (45% max)
  const matchedInterests = opportunity.interestTags.filter((tag) =>
    studentInterests.includes(tag)
  );
  const interestDenom = Math.max(
    1,
    Math.min(opportunity.interestTags.length, Math.max(1, studentInterests.length))
  );
  const interestRatio = Math.min(1, matchedInterests.length / interestDenom);
  const interestScore = Math.round(interestRatio * 45);

  // 2. Skill Readiness (35% max)
  const matchedSkills = opportunity.requiredSkills.filter((sk) => studentSkills.includes(sk));
  const missingSkillIds = opportunity.requiredSkills.filter((sk) => !studentSkills.includes(sk));
  const skillRatio =
    opportunity.requiredSkills.length > 0
      ? matchedSkills.length / opportunity.requiredSkills.length
      : 1;
  const skillScore = Math.round(skillRatio * 35);

  // 3. 90-Day Goal Alignment (20% max)
  const directGoalMatch = opportunity.goalTags.includes(studentGoalId);
  const goalScore = directGoalMatch ? 20 : matchedInterests.length > 0 ? 8 : 0;

  const matchPercentage = Math.min(100, interestScore + skillScore + goalScore);
  const tier: OpportunityMatchResult['tier'] =
    matchPercentage >= 72
      ? 'Strong Match'
      : matchPercentage >= 46
        ? 'Good Fit'
        : 'Growth Stretch';

  const matchedInterestLabels = matchedInterests.map(getInterestLabel);
  const matchedSkillLabels = matchedSkills.map(getSkillLabel);
  const missingSkillLabels = missingSkillIds.map(getSkillLabel);

  const reasons: string[] = [];
  if (matchedInterestLabels.length > 0) {
    reasons.push(`Matches your ${matchedInterestLabels.join(' & ')} interest${matchedInterestLabels.length > 1 ? 's' : ''}.`);
  }
  if (matchedSkillLabels.length > 0) {
    reasons.push(`Uses skills you already have: ${matchedSkillLabels.join(', ')}.`);
  }
  if (directGoalMatch) {
    reasons.push(
      `Directly advances your "${GOAL_LABEL_MAP.get(studentGoalId) ?? studentGoalId}" goal.`
    );
  }
  if (reasons.length === 0) {
    reasons.push(
      `Exploratory ${opportunity.category.toLowerCase()} track to broaden beyond your current focus.`
    );
  }

  let nextToLearn: NextLearningRecommendation | null = null;
  if (missingSkillIds.length > 0) {
    const primaryGap = SKILL_MAP.get(missingSkillIds[0]);
    if (primaryGap) {
      nextToLearn = {
        skillId: primaryGap.id,
        skillLabel: primaryGap.label,
        action: primaryGap.learnAction,
        roomName: primaryGap.roomName,
        sectionId: primaryGap.sectionId,
      };
    }
  }

  return {
    opportunity,
    matchPercentage,
    tier,
    breakdown: {
      interestScore,
      skillScore,
      goalScore,
    },
    matchedInterestLabels,
    matchedSkillLabels,
    missingSkillIds,
    missingSkillLabels,
    reasons,
    nextToLearn,
  };
}

export function rankOpportunitiesForStudent(
  studentInterests: string[],
  studentSkills: string[],
  studentGoalId: string,
  catalog: Opportunity[] = OPPORTUNITIES
): OpportunityMatchResult[] {
  return catalog
    .map((opp) =>
      evaluateOpportunityMatch(opp, studentInterests, studentSkills, studentGoalId)
    )
    .sort((a, b) => b.matchPercentage - a.matchPercentage);
}

export function getTopLearningPriorities(
  matchResults: OpportunityMatchResult[]
): NextLearningRecommendation[] {
  const counts = new Map<string, number>();
  for (const res of matchResults.slice(0, 4)) {
    for (const gapId of res.missingSkillIds) {
      counts.set(gapId, (counts.get(gapId) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => SKILL_MAP.get(id))
    .filter((item): item is (typeof CANONICAL_SKILLS)[number] => Boolean(item))
    .map((item) => ({
      skillId: item.id,
      skillLabel: item.label,
      action: item.learnAction,
      roomName: item.roomName,
      sectionId: item.sectionId,
    }));
}
