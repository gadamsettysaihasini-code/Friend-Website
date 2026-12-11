import { findCareerBlueprint } from '../data/careerIntelligenceData';
import type {
  CareerIntelligencePlan,
  CareerSkillAssessment,
  SkillProficiencyLevel,
} from '../services/storageService';

export const READINESS_WEIGHTS = {
  assessedSkills: 35,
  learningTasks: 30,
  weeklyTasksSubWeight: 20,
  milestonesSubWeight: 10,
  skillGapImprovements: 20,
  portfolioProjects: 15,
} as const;

const PROFICIENCY_SCORE: Record<SkillProficiencyLevel, number> = {
  Beginner: 28,
  Intermediate: 58,
  Proficient: 82,
  Advanced: 100,
};

const SKILL_ALIASES: Record<string, string[]> = {
  python: ['py', 'python3'],
  javascript: ['js', 'es6', 'ecmascript'],
  typescript: ['ts'],
  'scikit-learn': ['sklearn', 'scikit learn'],
  'node.js': ['nodejs', 'node'],
  postgresql: ['postgres', 'psql'],
  kubernetes: ['k8s'],
  'next.js': ['nextjs'],
  'react.js': ['react', 'reactjs'],
  'c++': ['cpp'],
  'machine learning': ['ml'],
  'deep learning': ['dl'],
  'natural language processing': ['nlp'],
  'data structures & algorithms': ['dsa', 'algorithms', 'data structures'],
};

function normalizeSkillKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function skillsMatch(a: string, b: string): boolean {
  const na = normalizeSkillKey(a);
  const nb = normalizeSkillKey(b);
  if (!na || !nb) return false;
  if (na === nb) return true;

  for (const [canonical, aliases] of Object.entries(SKILL_ALIASES)) {
    const group = [canonical, ...aliases];
    if (group.includes(na) && group.includes(nb)) {
      return true;
    }
  }
  return false;
}

export interface ReadinessComponentBreakdown {
  id: 'assessed-skills' | 'learning-tasks' | 'skill-gaps' | 'portfolio-projects';
  label: string;
  weight: number;
  earnedPoints: number;
  completionPercent: number;
  completedCount: number;
  totalCount: number;
  detail: string;
}

export interface CareerReadinessBreakdown {
  overallScore: number;
  baselineScore: number;
  earnedProgressPoints: number;
  assessedSkills: ReadinessComponentBreakdown & {
    matchedBenchmarks: number;
    totalBenchmarks: number;
  };
  learningTasks: ReadinessComponentBreakdown & {
    completedWeeklyTasks: number;
    totalWeeklyTasks: number;
    completedMilestones: number;
    totalMilestones: number;
  };
  skillGapImprovements: ReadinessComponentBreakdown & {
    completedGapSkills: string[];
    totalGapPool: string[];
  };
  portfolioProjects: ReadinessComponentBreakdown & {
    completedProjectIds: string[];
    targetProjectCount: number;
    totalListedProjects: number;
  };
  components: ReadinessComponentBreakdown[];
  tierLabel: string;
}

/**
 * Single source of truth for dynamic career readiness (0% to 100%).
 * Weighted formula:
 * - Assessed Skills: 35%
 * - Completed Learning Tasks (Weekly Tasks 20% + Roadmap Milestones 10%): 30%
 * - Skill-Gap Improvements: 20%
 * - Portfolio Project Completion: 15%
 *
 * Strictly prevents duplicate counting via unique ID/name Sets and never applies
 * artificial minimum floors or inflated boosts.
 */
export function computeCareerReadiness(
  plan: CareerIntelligencePlan,
  assessment?: CareerSkillAssessment | null
): CareerReadinessBreakdown {
  const blueprint = findCareerBlueprint(plan.careerPathId, plan.careerGoalTitle);
  const allBenchmarks = Array.from(
    new Set([
      ...blueprint.coreTechnicalSkills,
      ...blueprint.recommendedLanguages,
      ...blueprint.recommendedTools,
    ])
  );

  // 1. ASSESSED SKILLS (35% weight)
  let assessedRatio = 0;
  let matchedBenchmarks = 0;
  const totalBenchmarks = allBenchmarks.length;

  const hasMatchingAssessment =
    Boolean(assessment) &&
    Array.isArray(assessment?.skills) &&
    assessment!.skills.length > 0 &&
    assessment!.careerPathId === plan.careerPathId;

  if (hasMatchingAssessment && assessment) {
    // Deduplicate assessed skills by normalized name, keeping highest proficiency if repeated
    const bestProficiencyBySkill: Array<{ name: string; score: number }> = [];
    for (const entry of assessment.skills) {
      const score = PROFICIENCY_SCORE[entry.proficiency] ?? 0;
      const existing = bestProficiencyBySkill.find((item) => skillsMatch(item.name, entry.name));
      if (existing) {
        existing.score = Math.max(existing.score, score);
      } else {
        bestProficiencyBySkill.push({ name: entry.name, score });
      }
    }

    let benchmarkPoints = 0;
    for (const reqSkill of allBenchmarks) {
      const match = bestProficiencyBySkill.find((item) => skillsMatch(item.name, reqSkill));
      if (match) {
        matchedBenchmarks += 1;
        benchmarkPoints += match.score;
      }
    }

    assessedRatio =
      totalBenchmarks > 0 ? Math.min(1, benchmarkPoints / (totalBenchmarks * 100)) : 0;
  } else if (plan.domainScores && plan.domainScores.length > 0) {
    // Fallback for legacy persisted plans without an attached assessment record
    const avgDomain =
      plan.domainScores.reduce((sum, d) => sum + Math.max(0, Math.min(100, d.currentScore)), 0) /
      plan.domainScores.length;
    assessedRatio = Math.min(1, Math.max(0, avgDomain / 100));
    matchedBenchmarks = Math.round(assessedRatio * totalBenchmarks);
  }

  const assessedPointsRaw = assessedRatio * READINESS_WEIGHTS.assessedSkills;

  // 2. COMPLETED LEARNING TASKS (30% weight = 20% Weekly Tasks + 10% Roadmap Milestones)
  const uniqueWeeklyTaskIds = new Set<string>();
  const completedWeeklyTaskIds = new Set<string>();
  for (const task of plan.weeklyPlan) {
    if (!uniqueWeeklyTaskIds.has(task.id)) {
      uniqueWeeklyTaskIds.add(task.id);
      if (task.completed) {
        completedWeeklyTaskIds.add(task.id);
      }
    }
  }

  const uniqueMilestoneIds = new Set<string>();
  const completedMilestoneIds = new Set<string>();
  for (const stage of plan.roadmapStages) {
    for (const ms of stage.milestones) {
      if (!uniqueMilestoneIds.has(ms.id)) {
        uniqueMilestoneIds.add(ms.id);
        if (ms.completed) {
          completedMilestoneIds.add(ms.id);
        }
      }
    }
  }

  const totalWeeklyTasks = uniqueWeeklyTaskIds.size;
  const completedWeeklyTasks = completedWeeklyTaskIds.size;
  const totalMilestones = uniqueMilestoneIds.size;
  const completedMilestones = completedMilestoneIds.size;

  let learningTasksPointsRaw = 0;
  if (totalWeeklyTasks > 0 && totalMilestones > 0) {
    const weeklyPts =
      (completedWeeklyTasks / totalWeeklyTasks) * READINESS_WEIGHTS.weeklyTasksSubWeight;
    const milestonePts =
      (completedMilestones / totalMilestones) * READINESS_WEIGHTS.milestonesSubWeight;
    learningTasksPointsRaw = weeklyPts + milestonePts;
  } else if (totalWeeklyTasks > 0) {
    learningTasksPointsRaw =
      (completedWeeklyTasks / totalWeeklyTasks) * READINESS_WEIGHTS.learningTasks;
  } else if (totalMilestones > 0) {
    learningTasksPointsRaw =
      (completedMilestones / totalMilestones) * READINESS_WEIGHTS.learningTasks;
  }

  const totalTasksAndMilestones = totalWeeklyTasks + totalMilestones;
  const completedTasksAndMilestones = completedWeeklyTasks + completedMilestones;
  const learningTasksRatio =
    READINESS_WEIGHTS.learningTasks > 0
      ? learningTasksPointsRaw / READINESS_WEIGHTS.learningTasks
      : 0;

  // 3. SKILL-GAP IMPROVEMENTS (20% weight)
  // Build unique pool of skills identified as gaps/improvements in the plan
  const gapPoolMap = new Map<string, string>();
  const addGapSkill = (skill: string) => {
    const key = normalizeSkillKey(skill);
    if (key && !gapPoolMap.has(key)) {
      gapPoolMap.set(key, skill.trim());
    }
  };
  for (const m of plan.gapAnalysis.missingSkills) addGapSkill(m.skill);
  for (const s of plan.gapAnalysis.skillsToImprove) addGapSkill(s.skill);
  for (const lp of plan.gapAnalysis.learningPriorities) addGapSkill(lp.skill);

  const totalGapPool = Array.from(gapPoolMap.values());

  // Combine explicitly completed gap skills and mastered skills that belong to the gap pool (deduplicated)
  const completedGapKeys = new Set<string>();
  const candidateCompletedNames = [
    ...(plan.completedGapSkillNames ?? []),
    ...(plan.masteredSkillNames ?? []),
  ];

  for (const name of candidateCompletedNames) {
    for (const [poolKey, poolLabel] of gapPoolMap.entries()) {
      if (skillsMatch(name, poolLabel)) {
        completedGapKeys.add(poolKey);
      }
    }
  }

  const completedGapSkills = Array.from(completedGapKeys).map(
    (k) => gapPoolMap.get(k) ?? k
  );

  // If the student had 0 gaps because they already matched all benchmarks, don't penalize them
  const skillGapRatio =
    totalGapPool.length > 0
      ? Math.min(1, completedGapSkills.length / totalGapPool.length)
      : assessedRatio >= 0.85
        ? assessedRatio
        : 0;
  const skillGapPointsRaw = skillGapRatio * READINESS_WEIGHTS.skillGapImprovements;

  // 4. PORTFOLIO PROJECT COMPLETION (15% weight)
  const validProjectIds = new Set(plan.portfolioProjects.map((p) => p.id));
  const uniqueCompletedProjectIds = Array.from(
    new Set((plan.completedProjectIds ?? []).filter((id) => validProjectIds.has(id)))
  );
  // Target 3 portfolio projects (Beginner, Intermediate, Advanced) = 5% each, capped at 15%
  const targetProjectCount = Math.max(1, Math.min(3, plan.portfolioProjects.length));
  const projectRatio = Math.min(1, uniqueCompletedProjectIds.length / targetProjectCount);
  const portfolioProjectsPointsRaw = projectRatio * READINESS_WEIGHTS.portfolioProjects;

  // Aggregate clamped strictly to [0, 100]
  const rawTotal =
    assessedPointsRaw + learningTasksPointsRaw + skillGapPointsRaw + portfolioProjectsPointsRaw;
  const overallScore = Math.max(0, Math.min(100, Math.round(rawTotal)));
  const baselineScore = Math.max(0, Math.min(100, Math.round(assessedPointsRaw)));
  const earnedProgressPoints = Math.max(0, overallScore - baselineScore);

  const roundOne = (n: number) => Math.round(n * 10) / 10;

  const assessedSkillsBreakdown: CareerReadinessBreakdown['assessedSkills'] = {
    id: 'assessed-skills',
    label: 'Assessed Skills',
    weight: READINESS_WEIGHTS.assessedSkills,
    earnedPoints: roundOne(assessedPointsRaw),
    completionPercent: Math.round(assessedRatio * 100),
    completedCount: matchedBenchmarks,
    totalCount: totalBenchmarks,
    matchedBenchmarks,
    totalBenchmarks,
    detail: `${matchedBenchmarks}/${totalBenchmarks} role benchmarks matched`,
  };

  const learningTasksBreakdown: CareerReadinessBreakdown['learningTasks'] = {
    id: 'learning-tasks',
    label: 'Completed Learning Tasks',
    weight: READINESS_WEIGHTS.learningTasks,
    earnedPoints: roundOne(learningTasksPointsRaw),
    completionPercent: Math.round(learningTasksRatio * 100),
    completedCount: completedTasksAndMilestones,
    totalCount: totalTasksAndMilestones,
    completedWeeklyTasks,
    totalWeeklyTasks,
    completedMilestones,
    totalMilestones,
    detail: `${completedWeeklyTasks}/${totalWeeklyTasks} weekly tasks (20%) · ${completedMilestones}/${totalMilestones} milestones (10%)`,
  };

  const skillGapBreakdown: CareerReadinessBreakdown['skillGapImprovements'] = {
    id: 'skill-gaps',
    label: 'Skill-Gap Improvements',
    weight: READINESS_WEIGHTS.skillGapImprovements,
    earnedPoints: roundOne(skillGapPointsRaw),
    completionPercent: Math.round(skillGapRatio * 100),
    completedCount: completedGapSkills.length,
    totalCount: totalGapPool.length,
    completedGapSkills,
    totalGapPool,
    detail:
      totalGapPool.length > 0
        ? `${completedGapSkills.length}/${totalGapPool.length} gap skills closed`
        : 'All core benchmarks already covered',
  };

  const portfolioProjectsBreakdown: CareerReadinessBreakdown['portfolioProjects'] = {
    id: 'portfolio-projects',
    label: 'Portfolio Projects',
    weight: READINESS_WEIGHTS.portfolioProjects,
    earnedPoints: roundOne(portfolioProjectsPointsRaw),
    completionPercent: Math.round(projectRatio * 100),
    completedCount: uniqueCompletedProjectIds.length,
    totalCount: targetProjectCount,
    completedProjectIds: uniqueCompletedProjectIds,
    targetProjectCount,
    totalListedProjects: plan.portfolioProjects.length,
    detail: `${uniqueCompletedProjectIds.length}/${targetProjectCount} core projects completed`,
  };

  const tierLabel =
    overallScore >= 80
      ? 'Interview & Portfolio Ready'
      : overallScore >= 55
        ? 'Strong Momentum — Keep Building'
        : overallScore >= 25
          ? 'Active Skill Building'
          : 'Foundation Starting Point';

  return {
    overallScore,
    baselineScore,
    earnedProgressPoints,
    assessedSkills: assessedSkillsBreakdown,
    learningTasks: learningTasksBreakdown,
    skillGapImprovements: skillGapBreakdown,
    portfolioProjects: portfolioProjectsBreakdown,
    components: [
      assessedSkillsBreakdown,
      learningTasksBreakdown,
      skillGapBreakdown,
      portfolioProjectsBreakdown,
    ],
    tierLabel,
  };
}

/**
 * Recomputes and syncs a CareerIntelligencePlan's stored readinessScore,
 * baselineReadinessScore, and deduplicated completion arrays.
 */
export function syncPlanReadiness(
  plan: CareerIntelligencePlan,
  assessment?: CareerSkillAssessment | null
): CareerIntelligencePlan {
  const dedupedGapSkills = Array.from(
    new Map(
      (plan.completedGapSkillNames ?? []).map((s) => [normalizeSkillKey(s), s.trim()])
    ).values()
  ).filter(Boolean);

  const dedupedMastered = Array.from(
    new Map(
      (plan.masteredSkillNames ?? []).map((s) => [normalizeSkillKey(s), s.trim()])
    ).values()
  ).filter(Boolean);

  const validProjectIds = new Set(plan.portfolioProjects.map((p) => p.id));
  const dedupedCompletedProjects = Array.from(
    new Set((plan.completedProjectIds ?? []).filter((id) => validProjectIds.has(id)))
  );

  const normalizedPlan: CareerIntelligencePlan = {
    ...plan,
    masteredSkillNames: dedupedMastered,
    completedGapSkillNames: dedupedGapSkills,
    completedProjectIds: dedupedCompletedProjects,
  };

  const breakdown = computeCareerReadiness(normalizedPlan, assessment);

  return {
    ...normalizedPlan,
    readinessScore: breakdown.overallScore,
    baselineReadinessScore: breakdown.baselineScore,
  };
}

/**
 * Preserves genuinely completed tasks, milestones, skill-gap improvements, and
 * portfolio projects when a student updates their Skill Assessment for the same career path.
 */
export function carryOverProgressToUpdatedPlan(
  previousPlan: CareerIntelligencePlan | null,
  nextPlan: CareerIntelligencePlan,
  assessment: CareerSkillAssessment
): CareerIntelligencePlan {
  if (!previousPlan) {
    return syncPlanReadiness(nextPlan, assessment);
  }

  const sameCareerPath =
    previousPlan.careerPathId === nextPlan.careerPathId &&
    (previousPlan.careerPathId !== 'custom' ||
      normalizeSkillKey(previousPlan.careerGoalTitle) ===
        normalizeSkillKey(nextPlan.careerGoalTitle));

  if (!sameCareerPath) {
    return syncPlanReadiness(nextPlan, assessment);
  }

  const prevCompletedTaskSkills = new Set(
    previousPlan.weeklyPlan
      .filter((t) => t.completed)
      .map((t) => normalizeSkillKey(t.skillToLearn))
  );
  const prevCompletedTaskIds = new Set(
    previousPlan.weeklyPlan.filter((t) => t.completed).map((t) => t.id)
  );

  const prevCompletedMilestoneLabels = new Set(
    previousPlan.roadmapStages.flatMap((st) =>
      st.milestones.filter((m) => m.completed).map((m) => normalizeSkillKey(m.label))
    )
  );

  const prevCompletedProjectTitles = new Set(
    previousPlan.portfolioProjects
      .filter((p) => (previousPlan.completedProjectIds ?? []).includes(p.id))
      .map((p) => normalizeSkillKey(p.title))
  );
  const prevCompletedProjectIds = new Set(previousPlan.completedProjectIds ?? []);

  const mergedWeeklyPlan = nextPlan.weeklyPlan.map((task) => ({
    ...task,
    completed:
      task.completed ||
      prevCompletedTaskIds.has(task.id) ||
      prevCompletedTaskSkills.has(normalizeSkillKey(task.skillToLearn)),
  }));

  const mergedStages = nextPlan.roadmapStages.map((stage) => ({
    ...stage,
    milestones: stage.milestones.map((ms) => ({
      ...ms,
      completed: ms.completed || prevCompletedMilestoneLabels.has(normalizeSkillKey(ms.label)),
    })),
  }));

  const mergedCompletedProjectIds = nextPlan.portfolioProjects
    .filter(
      (proj) =>
        prevCompletedProjectIds.has(proj.id) ||
        prevCompletedProjectTitles.has(normalizeSkillKey(proj.title))
    )
    .map((proj) => proj.id);

  const mergedGapSkills = Array.from(
    new Map(
      [
        ...(previousPlan.completedGapSkillNames ?? []),
        ...(nextPlan.completedGapSkillNames ?? []),
      ].map((s) => [normalizeSkillKey(s), s.trim()])
    ).values()
  ).filter(Boolean);

  const mergedMastered = Array.from(
    new Map(
      [...previousPlan.masteredSkillNames, ...nextPlan.masteredSkillNames].map((s) => [
        normalizeSkillKey(s),
        s.trim(),
      ])
    ).values()
  ).filter(Boolean);

  return syncPlanReadiness(
    {
      ...nextPlan,
      weeklyPlan: mergedWeeklyPlan,
      roadmapStages: mergedStages,
      completedGapSkillNames: mergedGapSkills,
      completedProjectIds: mergedCompletedProjectIds,
      masteredSkillNames: mergedMastered,
    },
    assessment
  );
}
