import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Calculator,
  CalendarCheck2,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  FolderGit2,
  Layers,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Square,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  buildRuleBasedCareerPlan,
  CAREER_PATH_BLUEPRINTS,
  generateExtraPortfolioProjects,
  matchVerifiedResource,
  VERIFIED_RESOURCE_LIBRARY,
} from '../../data/careerIntelligenceData';
import type {
  CareerIntelligencePlan,
  CareerSkillAssessment,
  MemberProfile,
  PortfolioProjectIdea,
  WeeklyLearningTask,
} from '../../services/storageService';
import {
  carryOverProgressToUpdatedPlan,
  computeCareerReadiness,
  syncPlanReadiness,
} from '../../utils/careerReadiness';
import { CareerAnalyticsCharts } from './CareerAnalyticsCharts';
import { CareerAssessmentForm } from './CareerAssessmentForm';

export type AICareerSubView =
  | 'assessment'
  | 'gap-analysis'
  | 'roadmap'
  | 'weekly-plan'
  | 'projects'
  | 'analytics'
  | 'resources';

interface DashboardAICareerTabProps {
  member: MemberProfile;
  assessment: CareerSkillAssessment | null;
  plan: CareerIntelligencePlan | null;
  bookmarkedProjectIds: string[];
  onSaveAssessmentAndPlan: (
    assessment: CareerSkillAssessment,
    plan: CareerIntelligencePlan
  ) => void;
  onUpdatePlan: (plan: CareerIntelligencePlan) => void;
  onToggleBookmarkProject: (projectId: string, projectTitle: string) => void;
  onNotify?: (message: string) => void;
}

interface ServerGeminiResponse {
  status: 'gemini';
  model: string;
  generatedAt: string;
  analysis: {
    executiveSummary?: string;
    readinessScore?: number;
    existingStrengths?: Array<{ skill: string; level: string; note: string }>;
    missingSkills?: Array<{ skill: string; priority: string; reason: string }>;
    skillsToImprove?: Array<{
      skill: string;
      currentLevel: string;
      targetLevel: string;
      action: string;
    }>;
    learningPriorities?: Array<{ skill: string; urgency: string; rationale: string }>;
    roadmapStages?: Array<{
      stage: string;
      title: string;
      estimatedWeeks: number;
      estimatedHours: number;
      focusSkills: string[];
      practicalProject: string;
      milestones: string[];
    }>;
    weeklyPlan?: Array<{
      weekNumber: number;
      stage: string;
      skillToLearn: string;
      learningObjective: string;
      practiceActivity: string;
      recommendedResourceId: string;
      estimatedHours: number;
    }>;
    portfolioProjects?: Array<{
      title: string;
      difficulty: string;
      objective: string;
      technologies: string[];
      expectedOutcome: string;
    }>;
  };
}

function normalizeStage(raw: string): 'Beginner' | 'Intermediate' | 'Advanced' {
  const lower = (raw || '').toLowerCase();
  if (lower.includes('adv')) return 'Advanced';
  if (lower.includes('inter')) return 'Intermediate';
  return 'Beginner';
}

function hydrateGeminiPlan(
  assessment: CareerSkillAssessment,
  baseline: CareerIntelligencePlan,
  payload: ServerGeminiResponse
): CareerIntelligencePlan {
  const ai = payload.analysis;
  const resourceMap = new Map(VERIFIED_RESOURCE_LIBRARY.map((r) => [r.id, r]));

  const stages =
    Array.isArray(ai.roadmapStages) && ai.roadmapStages.length >= 3
      ? ai.roadmapStages.slice(0, 3).map((st, idx) => ({
          id: `stage-ai-${idx + 1}`,
          stage: normalizeStage(st.stage),
          title: st.title || baseline.roadmapStages[idx]?.title || `Stage ${idx + 1}`,
          estimatedWeeks: Math.max(2, Number(st.estimatedWeeks) || 3),
          estimatedHours: Math.max(10, Number(st.estimatedHours) || 30),
          focusSkills:
            Array.isArray(st.focusSkills) && st.focusSkills.length > 0
              ? st.focusSkills
              : baseline.roadmapStages[idx]?.focusSkills ?? [],
          practicalProject:
            st.practicalProject || baseline.roadmapStages[idx]?.practicalProject || '',
          milestones: (Array.isArray(st.milestones) && st.milestones.length > 0
            ? st.milestones
            : baseline.roadmapStages[idx]?.milestones.map((m) => m.label) ?? []
          ).map((label, mIdx) => ({
            id: `ms-ai-${idx + 1}-${mIdx + 1}`,
            label,
            completed: false,
          })),
        }))
      : baseline.roadmapStages;

  const weeklyPlan: WeeklyLearningTask[] =
    Array.isArray(ai.weeklyPlan) && ai.weeklyPlan.length >= 4
      ? ai.weeklyPlan.slice(0, 6).map((w, idx) => {
          const verifiedRes =
            resourceMap.get(w.recommendedResourceId) ??
            matchVerifiedResource(w.skillToLearn || '', assessment.careerPathId);
          return {
            id: `week-ai-${idx + 1}`,
            weekNumber: Number(w.weekNumber) || idx + 1,
            stage: normalizeStage(w.stage),
            skillToLearn: w.skillToLearn || `Core Skill ${idx + 1}`,
            learningObjective: w.learningObjective || '',
            practiceActivity: w.practiceActivity || '',
            suggestedResourceTitle: verifiedRes.title,
            suggestedResourceUrl: verifiedRes.url,
            suggestedResourceProvider: verifiedRes.provider,
            estimatedHours: Math.max(2, Number(w.estimatedHours) || assessment.weeklyHours),
            completed: false,
          };
        })
      : baseline.weeklyPlan;

  const portfolioProjects: PortfolioProjectIdea[] =
    Array.isArray(ai.portfolioProjects) && ai.portfolioProjects.length > 0
      ? ai.portfolioProjects.slice(0, 4).map((p, idx) => ({
          id: `proj-ai-${Date.now()}-${idx}`,
          title: p.title,
          difficulty: normalizeStage(p.difficulty),
          objective: p.objective,
          technologies: Array.isArray(p.technologies) ? p.technologies : [],
          expectedOutcome: p.expectedOutcome,
        }))
      : baseline.portfolioProjects;

  const totalEstimatedWeeks = stages.reduce((sum, s) => sum + s.estimatedWeeks, 0);

  const hydrated: CareerIntelligencePlan = {
    ...baseline,
    id: `plan-gemini-${Date.now()}`,
    generatedAt: payload.generatedAt || new Date().toISOString(),
    source: 'gemini',
    modelUsed: payload.model || 'gemini-3.1-flash-lite',
    fallbackNotice: null,
    totalEstimatedWeeks,
    readinessScore: baseline.readinessScore,
    baselineReadinessScore: baseline.baselineReadinessScore,
    executiveSummary: ai.executiveSummary || baseline.executiveSummary,
    gapAnalysis: {
      existingStrengths:
        Array.isArray(ai.existingStrengths) && ai.existingStrengths.length > 0
          ? ai.existingStrengths
          : baseline.gapAnalysis.existingStrengths,
      missingSkills:
        Array.isArray(ai.missingSkills) && ai.missingSkills.length > 0
          ? ai.missingSkills.map((m) => ({
              skill: m.skill,
              priority: m.priority === 'Medium' ? 'Medium' : 'High',
              reason: m.reason,
            }))
          : baseline.gapAnalysis.missingSkills,
      skillsToImprove:
        Array.isArray(ai.skillsToImprove) && ai.skillsToImprove.length > 0
          ? ai.skillsToImprove
          : baseline.gapAnalysis.skillsToImprove,
      learningPriorities:
        Array.isArray(ai.learningPriorities) && ai.learningPriorities.length > 0
          ? ai.learningPriorities.map((lp) => ({
              skill: lp.skill,
              urgency:
                lp.urgency === 'Immediate' || lp.urgency === 'Next Up'
                  ? lp.urgency
                  : 'Consolidate',
              rationale: lp.rationale,
            }))
          : baseline.gapAnalysis.learningPriorities,
      suggestedProjectHighlights: portfolioProjects.map((p) => p.title),
    },
    roadmapStages: stages,
    weeklyPlan,
    portfolioProjects,
    completedGapSkillNames: [],
    completedProjectIds: [],
  };

  return syncPlanReadiness(hydrated, assessment);
}

export function DashboardAICareerTab({
  member,
  assessment,
  plan,
  bookmarkedProjectIds,
  onSaveAssessmentAndPlan,
  onUpdatePlan,
  onToggleBookmarkProject,
  onNotify,
}: DashboardAICareerTabProps) {
  const [activeView, setActiveView] = useState<AICareerSubView>(
    plan ? 'gap-analysis' : 'assessment'
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [showFormulaBreakdown, setShowFormulaBreakdown] = useState(false);

  // Single source of truth for dynamic readiness across all sub-views
  const readiness = useMemo(
    () => (plan ? computeCareerReadiness(plan, assessment) : null),
    [plan, assessment]
  );

  // Weekly Plan filter states
  const [weekStageFilter, setWeekStageFilter] = useState<
    'All' | 'Beginner' | 'Intermediate' | 'Advanced'
  >('All');
  const [weekStatusFilter, setWeekStatusFilter] = useState<'All' | 'Pending' | 'Completed'>(
    'All'
  );

  // Portfolio Projects difficulty filter
  const [projectDifficultyFilter, setProjectDifficultyFilter] = useState<
    'All' | 'Beginner' | 'Intermediate' | 'Advanced'
  >('All');

  // Resource Library search & filters
  const [resourceSearch, setResourceSearch] = useState('');
  const [resourceLevelFilter, setResourceLevelFilter] = useState<
    'All' | 'Beginner' | 'Intermediate' | 'Advanced'
  >('All');
  const [resourceCareerOnly, setResourceCareerOnly] = useState(false);

  // Check server-side Gemini availability cleanly without exposing keys
  useEffect(() => {
    let active = true;
    fetch('/api/ai/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.configured === 'boolean') {
          setGeminiConfigured(data.configured);
        }
      })
      .catch(() => {
        if (active) setGeminiConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleGenerateIntelligence = async (nextAssessment: CareerSkillAssessment) => {
    setIsGenerating(true);

    const targetGoalTitle =
      nextAssessment.careerPathId === 'custom' && nextAssessment.customCareerGoal.trim()
        ? nextAssessment.customCareerGoal.trim()
        : CAREER_PATH_BLUEPRINTS.find((bp) => bp.id === nextAssessment.careerPathId)?.title ??
          'Software Engineer';

    // Always prepare the transparent deterministic baseline first
    const baselinePlan = buildRuleBasedCareerPlan(nextAssessment);

    try {
      const response = await fetch('/api/ai/career-intelligence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberName: member.fullName,
          college: member.college,
          department: member.department,
          academicYear: member.academicYear,
          careerGoalTitle: targetGoalTitle,
          careerPathId: nextAssessment.careerPathId,
          weeklyHours: nextAssessment.weeklyHours,
          areasOfInterest: nextAssessment.areasOfInterest,
          skills: nextAssessment.skills.map((s) => ({
            name: s.name,
            category: s.category,
            proficiency: s.proficiency,
          })),
          verifiedResourceIds: VERIFIED_RESOURCE_LIBRARY.filter(
            (r) =>
              nextAssessment.careerPathId === 'custom' ||
              r.careers.includes(nextAssessment.careerPathId)
          )
            .slice(0, 10)
            .map((r) => ({
              id: r.id,
              title: r.title,
              skills: r.skills.slice(0, 4),
            })),
        }),
      });

      if (response.ok) {
        const data = (await response.json()) as ServerGeminiResponse;
        if (data.status === 'gemini' && data.analysis) {
          const geminiPlan = carryOverProgressToUpdatedPlan(
            plan,
            hydrateGeminiPlan(nextAssessment, baselinePlan, data),
            nextAssessment
          );
          onSaveAssessmentAndPlan(nextAssessment, geminiPlan);
          setActiveView('gap-analysis');
          onNotify?.(
            `Generated live Gemini AI career roadmap for ${geminiPlan.careerGoalTitle} (${geminiPlan.readinessScore}% readiness).`
          );
          setIsGenerating(false);
          return;
        }
      }

      // Honest fallback — read exact server explanation if present
      let reason =
        'Live Gemini AI service is currently unavailable. Showing transparent rule-based recommendations based on your assessed skills.';
      try {
        const errBody = (await response.json()) as { message?: string };
        if (errBody?.message) {
          reason = errBody.message;
        }
      } catch {
        // use default honest reason
      }

      const fallbackPlan = carryOverProgressToUpdatedPlan(
        plan,
        buildRuleBasedCareerPlan(nextAssessment, reason),
        nextAssessment
      );
      onSaveAssessmentAndPlan(nextAssessment, fallbackPlan);
      setActiveView('gap-analysis');
      onNotify?.(
        `Generated transparent rule-based roadmap for ${fallbackPlan.careerGoalTitle} (${fallbackPlan.readinessScore}% readiness).`
      );
    } catch {
      const fallbackPlan = carryOverProgressToUpdatedPlan(
        plan,
        buildRuleBasedCareerPlan(
          nextAssessment,
          'Unable to connect to the live Gemini API endpoint. Showing transparent rule-based career intelligence.'
        ),
        nextAssessment
      );
      onSaveAssessmentAndPlan(nextAssessment, fallbackPlan);
      setActiveView('gap-analysis');
      onNotify?.('Generated transparent rule-based roadmap (AI service unreachable).');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleMilestone = (stageId: string, milestoneId: string) => {
    if (!plan) return;
    const updated = syncPlanReadiness(
      {
        ...plan,
        roadmapStages: plan.roadmapStages.map((stage) => {
          if (stage.id !== stageId) return stage;
          return {
            ...stage,
            milestones: stage.milestones.map((ms) =>
              ms.id === milestoneId ? { ...ms, completed: !ms.completed } : ms
            ),
          };
        }),
      },
      assessment
    );
    onUpdatePlan(updated);
  };

  const handleToggleWeeklyTask = (taskId: string) => {
    if (!plan) return;
    const target = plan.weeklyPlan.find((t) => t.id === taskId);
    const updated = syncPlanReadiness(
      {
        ...plan,
        weeklyPlan: plan.weeklyPlan.map((task) =>
          task.id === taskId ? { ...task, completed: !task.completed } : task
        ),
      },
      assessment
    );
    onUpdatePlan(updated);
    if (target) {
      onNotify?.(
        !target.completed
          ? `Completed Week ${target.weekNumber}: ${target.skillToLearn} · Readiness updated to ${updated.readinessScore}%`
          : `Reopened Week ${target.weekNumber}: ${target.skillToLearn} · Readiness updated to ${updated.readinessScore}%`
      );
    }
  };

  const isGapSkillCompleted = (skillName: string): boolean => {
    if (!plan) return false;
    const lower = skillName.trim().toLowerCase();
    return (
      (plan.completedGapSkillNames ?? []).some((s) => s.trim().toLowerCase() === lower) ||
      plan.masteredSkillNames.some((s) => s.trim().toLowerCase() === lower)
    );
  };

  const handleToggleGapSkillCompleted = (skillName: string) => {
    if (!plan) return;
    const lower = skillName.trim().toLowerCase();
    const currentlyCompleted = isGapSkillCompleted(skillName);

    const nextGapList = currentlyCompleted
      ? (plan.completedGapSkillNames ?? []).filter((s) => s.trim().toLowerCase() !== lower)
      : [...(plan.completedGapSkillNames ?? []), skillName.trim()];

    const nextMasteredList = currentlyCompleted
      ? plan.masteredSkillNames.filter((s) => s.trim().toLowerCase() !== lower)
      : [...plan.masteredSkillNames, skillName.trim()];

    const updated = syncPlanReadiness(
      {
        ...plan,
        completedGapSkillNames: nextGapList,
        masteredSkillNames: nextMasteredList,
      },
      assessment
    );
    onUpdatePlan(updated);
    onNotify?.(
      currentlyCompleted
        ? `Reopened skill-gap item "${skillName}" · Readiness ${updated.readinessScore}%`
        : `Marked skill gap "${skillName}" closed · Readiness updated to ${updated.readinessScore}%`
    );
  };

  const handleToggleMasteredSkill = (skillName: string) => {
    handleToggleGapSkillCompleted(skillName);
  };

  const handleToggleCompleteProject = (projectId: string, projectTitle: string) => {
    if (!plan) return;
    const currentIds = plan.completedProjectIds ?? [];
    const exists = currentIds.includes(projectId);
    const nextCompletedIds = exists
      ? currentIds.filter((id) => id !== projectId)
      : [...currentIds, projectId];

    const updated = syncPlanReadiness(
      {
        ...plan,
        completedProjectIds: nextCompletedIds,
      },
      assessment
    );
    onUpdatePlan(updated);
    onNotify?.(
      exists
        ? `Marked "${projectTitle}" as in progress · Readiness ${updated.readinessScore}%`
        : `Completed portfolio project "${projectTitle}" · Readiness updated to ${updated.readinessScore}%`
    );
  };

  const handleGenerateMoreProjects = () => {
    if (!plan) return;
    const extra = generateExtraPortfolioProjects(
      plan.careerPathId,
      plan.careerGoalTitle,
      plan.portfolioProjects.map((p) => p.title)
    );
    if (extra.length === 0) {
      onNotify?.('All curated project variations for this track are already shown.');
      return;
    }
    const updated = syncPlanReadiness(
      {
        ...plan,
        portfolioProjects: [...plan.portfolioProjects, ...extra],
      },
      assessment
    );
    onUpdatePlan(updated);
    onNotify?.(`Added ${extra.length} practical portfolio project recommendations.`);
  };

  const filteredWeeklyTasks = useMemo(() => {
    if (!plan) return [];
    return plan.weeklyPlan.filter((task) => {
      if (weekStageFilter !== 'All' && task.stage !== weekStageFilter) return false;
      if (weekStatusFilter === 'Completed' && !task.completed) return false;
      if (weekStatusFilter === 'Pending' && task.completed) return false;
      return true;
    });
  }, [plan, weekStageFilter, weekStatusFilter]);

  const filteredProjects = useMemo(() => {
    if (!plan) return [];
    return plan.portfolioProjects.filter((proj) => {
      if (projectDifficultyFilter !== 'All' && proj.difficulty !== projectDifficultyFilter) {
        return false;
      }
      return true;
    });
  }, [plan, projectDifficultyFilter]);

  const filteredResources = useMemo(() => {
    const q = resourceSearch.trim().toLowerCase();
    return VERIFIED_RESOURCE_LIBRARY.filter((res) => {
      if (resourceLevelFilter !== 'All' && res.level !== resourceLevelFilter) return false;
      if (
        resourceCareerOnly &&
        plan &&
        plan.careerPathId !== 'custom' &&
        !res.careers.includes(plan.careerPathId)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        res.title.toLowerCase().includes(q) ||
        res.provider.toLowerCase().includes(q) ||
        res.summary.toLowerCase().includes(q) ||
        res.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [plan, resourceCareerOnly, resourceLevelFilter, resourceSearch]);

  const completedTasksCount = plan
    ? plan.weeklyPlan.filter((t) => t.completed).length
    : 0;

  const SUB_TABS: Array<{
    id: AICareerSubView;
    label: string;
    icon: typeof Sparkles;
    requiresPlan?: boolean;
  }> = [
    { id: 'assessment', label: 'Skill Assessment', icon: Target },
    { id: 'gap-analysis', label: 'Skill Gap Analysis', icon: Sparkles, requiresPlan: true },
    { id: 'roadmap', label: 'Career Roadmap', icon: Compass, requiresPlan: true },
    { id: 'weekly-plan', label: 'Weekly Plan', icon: CalendarCheck2, requiresPlan: true },
    { id: 'projects', label: 'Portfolio Projects', icon: FolderGit2, requiresPlan: true },
    { id: 'analytics', label: 'Progress Analytics', icon: BarChart3, requiresPlan: true },
    { id: 'resources', label: 'Resource Library', icon: BookOpen },
  ];

  const renderPlanEmptyState = () => (
    <div className="border border-[#F6F4EF]/12 bg-[#111B2E] px-6 py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#C7F36B]/40 bg-[#0B1220] text-[#C7F36B]">
        <Sparkles className="h-5 w-5" />
      </div>
      <h3 className="font-display mt-4 text-lg font-extrabold text-[#F6F4EF]">
        Complete Your Skill Assessment First
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#F6F4EF]/68">
        Enter your technical skills, programming languages, proficiency levels, career goal, and weekly hours to unlock your personalized skill gap analysis, career roadmap, weekly tasks, and analytics.
      </p>
      <button
        type="button"
        onClick={() => setActiveView('assessment')}
        className="mt-6 inline-flex h-11 items-center gap-2 bg-[#C7F36B] px-6 text-xs font-extrabold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
      >
        <Target className="h-4 w-4" />
        <span>Start Skill Assessment</span>
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header Shell & Sub-Navigation */}
      <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-2 text-xs font-semibold">
              <span className="text-[#C7F36B]">AI SKILL INTELLIGENCE & CAREER ROADMAP</span>
              <span className="text-[#F6F4EF]/30">·</span>
              <span className="text-[#6FA3FF]">
                {geminiConfigured === true
                  ? 'Gemini AI Connected'
                  : 'Transparent Rule-Based Engine Ready'}
              </span>
            </p>
            <h2 className="font-display mt-1 text-xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-2xl">
              {plan
                ? `${plan.careerGoalTitle} Intelligence Workspace`
                : 'Map Your Skills to Your Target Tech Career'}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#F6F4EF]/70">
              {plan
                ? plan.executiveSummary
                : 'Evaluate your current technical profile against 8 real tech career paths (or a custom goal), uncover exact skill gaps, and follow a weekly roadmap calibrated to your schedule.'}
            </p>
          </div>

          {plan && readiness && (
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <div className="border border-[#C7F36B]/35 bg-[#0B1220] px-4 py-2.5 text-right">
                <div className="flex items-center justify-end gap-2">
                  <p className="text-[11px] text-[#F6F4EF]/62">Career Readiness</p>
                  <button
                    type="button"
                    onClick={() => setShowFormulaBreakdown((prev) => !prev)}
                    aria-expanded={showFormulaBreakdown}
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#6FA3FF] hover:text-[#C7F36B] cursor-pointer"
                  >
                    <Calculator className="h-3 w-3" />
                    <span>Breakdown</span>
                    {showFormulaBreakdown ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )}
                  </button>
                </div>
                <p
                  data-testid="header-readiness-score"
                  className="font-mono-tabular text-xl font-extrabold text-[#C7F36B]"
                >
                  {readiness.overallScore}%
                </p>
                <p className="font-mono-tabular text-[10px] text-[#F6F4EF]/52">
                  Baseline {readiness.baselineScore}%
                  {readiness.earnedProgressPoints > 0
                    ? ` · +${readiness.earnedProgressPoints}% progress`
                    : ' · Assessed skills'}
                </p>
              </div>
              <div className="border border-[#F6F4EF]/14 bg-[#0B1220] px-4 py-2.5 text-right">
                <p className="text-[11px] text-[#F6F4EF]/55">Estimated Timeline</p>
                <p className="font-mono-tabular text-xl font-extrabold text-[#6FA3FF]">
                  {plan.totalEstimatedWeeks} wks
                </p>
                <p className="font-mono-tabular text-[10px] text-[#F6F4EF]/52">
                  {plan.weeklyHours} hrs/week pace
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Expandable Real-Time Readiness Score Formula Breakdown */}
        {plan && readiness && showFormulaBreakdown && (
          <div className="mt-4 border border-[#F6F4EF]/12 bg-[#0B1220] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F6F4EF]/10 pb-2.5 text-xs">
              <p className="font-semibold text-[#C7F36B]">
                Live Readiness Breakdown (Weighted 0–100% Formula)
              </p>
              <p className="font-mono-tabular text-[#F6F4EF]/80">
                {readiness.assessedSkills.earnedPoints} + {readiness.learningTasks.earnedPoints} +{' '}
                {readiness.skillGapImprovements.earnedPoints} +{' '}
                {readiness.portfolioProjects.earnedPoints} ={' '}
                <strong className="text-[#C7F36B]">{readiness.overallScore}%</strong>
              </p>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {readiness.components.map((comp) => (
                <div key={comp.id} className="border border-[#F6F4EF]/10 bg-[#111B2E] p-3">
                  <div className="flex items-baseline justify-between gap-2 text-[11px]">
                    <span className="font-bold text-[#F6F4EF]">{comp.label}</span>
                    <span className="font-mono-tabular font-bold text-[#C7F36B]">
                      {comp.earnedPoints}/{comp.weight}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full bg-[#0B1220]">
                    <div
                      className="h-full bg-[#C7F36B] transition-all duration-300"
                      style={{ width: `${comp.completionPercent}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[10px] leading-snug text-[#F6F4EF]/58">{comp.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sub-Tab Bar */}
        <div
          className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#F6F4EF]/10 pt-5"
          role="tablist"
          aria-label="AI Skill Intelligence sections"
        >
          {SUB_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeView === tab.id;
            const locked = Boolean(tab.requiresPlan && !plan);
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveView(tab.id)}
                className={`inline-flex h-10 items-center gap-1.5 px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#C7F36B] text-[#0B1220]'
                    : locked
                      ? 'border border-[#F6F4EF]/10 bg-[#0B1220]/50 text-[#F6F4EF]/42 hover:border-[#F6F4EF]/25 hover:text-[#F6F4EF]/75'
                      : 'border border-[#F6F4EF]/16 bg-[#0B1220] text-[#F6F4EF]/82 hover:border-[#C7F36B] hover:text-[#C7F36B]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {tab.id === 'weekly-plan' && plan && (
                  <span className="font-mono-tabular opacity-80">
                    ({completedTasksCount}/{plan.weeklyPlan.length})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Honest Analysis Source & Fallback Banner */}
      {plan && activeView !== 'assessment' && activeView !== 'resources' && (
        <div
          className={`flex flex-col gap-2 border px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between ${
            plan.source === 'gemini'
              ? 'border-[#C7F36B]/40 bg-[#C7F36B]/10 text-[#C7F36B]'
              : 'border-[#375CFF]/50 bg-[#375CFF]/12 text-[#F6F4EF]/85'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {plan.source === 'gemini' ? (
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#C7F36B]" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF8066]" />
            )}
            <div>
              <p className="font-bold">
                {plan.source === 'gemini'
                  ? `Live Gemini AI Analysis (${plan.modelUsed ?? 'gemini-3.1-flash-lite'})`
                  : 'Transparent Rule-Based Analysis (AI Fallback)'}
              </p>
              {plan.fallbackNotice && (
                <p className="mt-0.5 text-[11px] text-[#F6F4EF]/72">{plan.fallbackNotice}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveView('assessment')}
            className="inline-flex shrink-0 items-center gap-1.5 border border-[#F6F4EF]/20 bg-[#0B1220] px-3 py-1.5 text-[11px] font-semibold text-[#F6F4EF] hover:border-[#C7F36B] hover:text-[#C7F36B] whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Update Assessment</span>
          </button>
        </div>
      )}

      {/* Animated Loading State During Analysis */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            role="status"
            aria-live="polite"
            className="border border-[#C7F36B]/45 bg-[#111B2E] p-8 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#C7F36B] bg-[#0B1220] text-[#C7F36B]">
              <RefreshCw className="h-5 w-5 animate-spin" />
            </div>
            <h3 className="font-display mt-4 text-lg font-extrabold text-[#F6F4EF]">
              Computing Skill Gap & Career Roadmap...
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#F6F4EF]/68">
              Benchmarking your skills, programming languages, proficiency levels, and weekly study capacity against role requirements.
            </p>
            <div className="mx-auto mt-5 grid max-w-lg grid-cols-3 gap-3 text-[11px] text-[#F6F4EF]/58">
              <div className="border border-[#F6F4EF]/10 bg-[#0B1220] p-2.5">
                1. Gap Benchmarking
              </div>
              <div className="border border-[#F6F4EF]/10 bg-[#0B1220] p-2.5">
                2. Pacing Roadmap
              </div>
              <div className="border border-[#F6F4EF]/10 bg-[#0B1220] p-2.5">
                3. Curating Projects
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Sub-View Content */}
      {!isGenerating && (
        <AnimatePresence mode="wait">
          {/* 1. SKILL ASSESSMENT */}
          {activeView === 'assessment' && (
            <motion.div
              key="view-assessment"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <CareerAssessmentForm
                member={member}
                initialAssessment={assessment}
                isGenerating={isGenerating}
                onGenerate={handleGenerateIntelligence}
              />
            </motion.div>
          )}

          {/* 2. AI SKILL GAP ANALYSIS */}
          {activeView === 'gap-analysis' && (
            <motion.div
              key="view-gap"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {!plan ? (
                renderPlanEmptyState()
              ) : (
                <>
                  {/* Strengths, Missing Skills, Skills to Improve */}
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                    {/* Existing Strengths */}
                    <section className="border border-[#F6F4EF]/12 bg-[#111B2E]">
                      <div className="h-[2px] w-full bg-[#C7F36B]" aria-hidden="true" />
                      <div className="p-5">
                        <p className="font-mono-tabular text-xs font-bold text-[#C7F36B]">
                          EXISTING STRENGTHS ({plan.gapAnalysis.existingStrengths.length})
                        </p>
                        <h3 className="font-display mt-1 text-base font-bold text-[#F6F4EF]">
                          Skills You Can Leverage Now
                        </h3>
                        {plan.gapAnalysis.existingStrengths.length === 0 ? (
                          <p className="mt-4 text-xs text-[#F6F4EF]/60">
                            You are starting fresh on core benchmarks — check the Beginner stage roadmap to build rapid momentum.
                          </p>
                        ) : (
                          <ul className="mt-4 space-y-3">
                            {plan.gapAnalysis.existingStrengths.map((item) => (
                              <li
                                key={item.skill}
                                className="border border-[#F6F4EF]/10 bg-[#0B1220] p-3"
                              >
                                <div className="flex items-baseline justify-between gap-2 text-xs">
                                  <strong className="text-[#F6F4EF]">{item.skill}</strong>
                                  <span className="font-mono-tabular font-semibold text-[#C7F36B]">
                                    {item.level}
                                  </span>
                                </div>
                                <p className="mt-1 text-[11px] leading-relaxed text-[#F6F4EF]/68">
                                  {item.note}
                                </p>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </section>

                    {/* Missing Skills */}
                    <section className="border border-[#F6F4EF]/12 bg-[#111B2E]">
                      <div className="h-[2px] w-full bg-[#FF8066]" aria-hidden="true" />
                      <div className="p-5">
                        <p className="font-mono-tabular text-xs font-bold text-[#FF8066]">
                          MISSING SKILLS ({plan.gapAnalysis.missingSkills.length})
                        </p>
                        <h3 className="font-display mt-1 text-base font-bold text-[#F6F4EF]">
                          Key Gaps to Close
                        </h3>
                        {plan.gapAnalysis.missingSkills.length === 0 ? (
                          <p className="mt-4 text-xs text-[#C7F36B]">
                            All core role benchmarks are covered in your current skill inventory.
                          </p>
                        ) : (
                          <ul className="mt-4 space-y-3">
                            {plan.gapAnalysis.missingSkills.map((item) => {
                              const closed = isGapSkillCompleted(item.skill);
                              return (
                                <li
                                  key={item.skill}
                                  className={`border p-3 transition-colors ${
                                    closed
                                      ? 'border-[#C7F36B]/45 bg-[#C7F36B]/8'
                                      : 'border-[#F6F4EF]/10 bg-[#0B1220]'
                                  }`}
                                >
                                  <div className="flex items-baseline justify-between gap-2 text-xs">
                                    <strong
                                      className={
                                        closed ? 'text-[#C7F36B] line-through' : 'text-[#F6F4EF]'
                                      }
                                    >
                                      {item.skill}
                                    </strong>
                                    <span
                                      className={`font-mono-tabular font-semibold ${
                                        closed
                                          ? 'text-[#C7F36B]'
                                          : item.priority === 'High'
                                            ? 'text-[#FF8066]'
                                            : 'text-[#6FA3FF]'
                                      }`}
                                    >
                                      {closed ? 'Gap Closed' : `${item.priority} Priority`}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-[11px] leading-relaxed text-[#F6F4EF]/68">
                                    {item.reason}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleGapSkillCompleted(item.skill)}
                                    aria-pressed={closed}
                                    className={`mt-2.5 inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                      closed
                                        ? 'border-[#C7F36B] bg-[#C7F36B] text-[#0B1220]'
                                        : 'border-[#F6F4EF]/18 bg-[#111B2E] text-[#F6F4EF]/80 hover:border-[#C7F36B] hover:text-[#C7F36B]'
                                    }`}
                                  >
                                    {closed ? (
                                      <CheckCircle2 className="h-3 w-3" />
                                    ) : (
                                      <Check className="h-3 w-3" />
                                    )}
                                    <span>{closed ? 'Completed' : 'Mark Gap Closed'}</span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    </section>

                    {/* Skills to Improve */}
                    <section className="border border-[#F6F4EF]/12 bg-[#111B2E]">
                      <div className="h-[2px] w-full bg-[#375CFF]" aria-hidden="true" />
                      <div className="p-5">
                        <p className="font-mono-tabular text-xs font-bold text-[#6FA3FF]">
                          SKILLS TO IMPROVE ({plan.gapAnalysis.skillsToImprove.length})
                        </p>
                        <h3 className="font-display mt-1 text-base font-bold text-[#F6F4EF]">
                          Deepen to Production Depth
                        </h3>
                        {plan.gapAnalysis.skillsToImprove.length === 0 ? (
                          <p className="mt-4 text-xs text-[#F6F4EF]/60">
                            Focus on acquiring the missing core skills first, then sharpen them via portfolio builds.
                          </p>
                        ) : (
                          <ul className="mt-4 space-y-3">
                            {plan.gapAnalysis.skillsToImprove.map((item) => {
                              const improved = isGapSkillCompleted(item.skill);
                              return (
                                <li
                                  key={item.skill}
                                  className={`border p-3 transition-colors ${
                                    improved
                                      ? 'border-[#C7F36B]/45 bg-[#C7F36B]/8'
                                      : 'border-[#F6F4EF]/10 bg-[#0B1220]'
                                  }`}
                                >
                                  <div className="flex items-baseline justify-between gap-2 text-xs">
                                    <strong
                                      className={
                                        improved ? 'text-[#C7F36B] line-through' : 'text-[#F6F4EF]'
                                      }
                                    >
                                      {item.skill}
                                    </strong>
                                    <span className="font-mono-tabular text-[11px] text-[#6FA3FF]">
                                      {improved
                                        ? 'Improved'
                                        : `${item.currentLevel} → ${item.targetLevel}`}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-[11px] leading-relaxed text-[#F6F4EF]/68">
                                    {item.action}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleGapSkillCompleted(item.skill)}
                                    aria-pressed={improved}
                                    className={`mt-2.5 inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                      improved
                                        ? 'border-[#C7F36B] bg-[#C7F36B] text-[#0B1220]'
                                        : 'border-[#F6F4EF]/18 bg-[#111B2E] text-[#F6F4EF]/80 hover:border-[#C7F36B] hover:text-[#C7F36B]'
                                    }`}
                                  >
                                    {improved ? (
                                      <CheckCircle2 className="h-3 w-3" />
                                    ) : (
                                      <Check className="h-3 w-3" />
                                    )}
                                    <span>{improved ? 'Completed' : 'Mark Activity Done'}</span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    </section>
                  </div>

                  {/* Recommended Learning Priorities + Suggested Projects */}
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6 lg:col-span-7">
                      <p className="text-xs font-semibold text-[#C7F36B]">
                        Ranked Execution Sequence
                      </p>
                      <h3 className="font-display mt-1 text-lg font-bold text-[#F6F4EF]">
                        Recommended Learning Priorities
                      </h3>

                      <ol className="mt-4 space-y-3">
                        {plan.gapAnalysis.learningPriorities.map((lp, idx) => {
                          const completed = isGapSkillCompleted(lp.skill);
                          return (
                            <li
                              key={`${lp.skill}-${idx}`}
                              className={`flex items-start gap-3 border p-3.5 transition-colors ${
                                completed
                                  ? 'border-[#C7F36B]/45 bg-[#C7F36B]/8'
                                  : 'border-[#F6F4EF]/10 bg-[#0B1220]'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => handleToggleGapSkillCompleted(lp.skill)}
                                aria-pressed={completed}
                                aria-label={`Mark learning priority ${lp.skill} as ${completed ? 'incomplete' : 'completed'}`}
                                className={`font-mono-tabular flex h-7 w-7 shrink-0 items-center justify-center text-xs font-bold transition-colors cursor-pointer ${
                                  completed
                                    ? 'bg-[#C7F36B] text-[#0B1220]'
                                    : 'bg-[#375CFF] text-[#F6F4EF] hover:bg-[#C7F36B] hover:text-[#0B1220]'
                                }`}
                              >
                                {completed ? <Check className="h-3.5 w-3.5" /> : `0${idx + 1}`}
                              </button>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                                  <strong
                                    className={
                                      completed ? 'text-[#C7F36B] line-through' : 'text-[#F6F4EF]'
                                    }
                                  >
                                    {lp.skill}
                                  </strong>
                                  <span
                                    className={`font-mono-tabular font-bold ${
                                      completed
                                        ? 'text-[#C7F36B]'
                                        : lp.urgency === 'Immediate'
                                          ? 'text-[#C7F36B]'
                                          : lp.urgency === 'Next Up'
                                            ? 'text-[#6FA3FF]'
                                            : 'text-[#F6F4EF]/58'
                                    }`}
                                  >
                                    {completed ? 'Completed' : lp.urgency}
                                  </span>
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-[#F6F4EF]/70">
                                  {lp.rationale}
                                </p>
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                    </section>

                    <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6 lg:col-span-5 flex flex-col justify-between">
                      <div>
                        <p className="text-xs font-semibold text-[#6FA3FF]">
                          Applied Proof of Work
                        </p>
                        <h3 className="font-display mt-1 text-lg font-bold text-[#F6F4EF]">
                          Suggested Portfolio Projects
                        </h3>
                        <p className="mt-1 text-xs text-[#F6F4EF]/62">
                          Build these tailored projects to turn your missing skills into verifiable outcomes.
                        </p>

                        <ul className="mt-4 space-y-3">
                          {plan.portfolioProjects.slice(0, 3).map((proj) => (
                            <li
                              key={proj.id}
                              className="border border-[#F6F4EF]/10 bg-[#0B1220] p-3.5"
                            >
                              <div className="flex items-baseline justify-between gap-2 text-xs">
                                <strong className="text-[#F6F4EF]">{proj.title}</strong>
                                <span className="font-mono-tabular text-[11px] text-[#C7F36B]">
                                  {proj.difficulty}
                                </span>
                              </div>
                              <p className="mt-1 text-[11px] leading-relaxed text-[#F6F4EF]/68">
                                {proj.objective}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2.5 border-t border-[#F6F4EF]/10 pt-4">
                        <button
                          type="button"
                          onClick={() => setActiveView('roadmap')}
                          className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 bg-[#C7F36B] px-4 text-xs font-bold text-[#0B1220] hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                        >
                          <Compass className="h-3.5 w-3.5" />
                          <span>Open Career Roadmap</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveView('projects')}
                          className="inline-flex h-10 items-center justify-center gap-1.5 border border-[#F6F4EF]/18 bg-[#0B1220] px-4 text-xs font-semibold text-[#F6F4EF] hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
                        >
                          <span>All Projects</span>
                        </button>
                      </div>
                    </section>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* 3. PERSONALIZED CAREER ROADMAP */}
          {activeView === 'roadmap' && (
            <motion.div
              key="view-roadmap"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {!plan ? (
                renderPlanEmptyState()
              ) : (
                <>
                  <div className="flex flex-col gap-3 border border-[#F6F4EF]/12 bg-[#111B2E] px-5 py-4 text-xs sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <p className="text-[#F6F4EF]/80">
                        Calibrated for{' '}
                        <strong className="text-[#C7F36B]">{plan.weeklyHours} hrs/week</strong> ·
                        Estimated total duration:{' '}
                        <strong className="font-mono-tabular text-[#F6F4EF]">
                          {plan.totalEstimatedWeeks} weeks
                        </strong>{' '}
                        across 3 stages.
                      </p>
                      {readiness && (
                        <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                          <span className="font-semibold text-[#F6F4EF]/65">
                            Live Career Readiness:
                          </span>
                          <span
                            data-testid="roadmap-readiness-score"
                            className="font-mono-tabular font-extrabold text-[#C7F36B]"
                          >
                            {readiness.overallScore}%
                          </span>
                          <div className="h-1.5 w-28 bg-[#0B1220]">
                            <div
                              className="h-full bg-[#C7F36B] transition-all duration-300"
                              style={{ width: `${readiness.overallScore}%` }}
                            />
                          </div>
                          <span className="font-mono-tabular text-[11px] text-[#F6F4EF]/58">
                            ({readiness.learningTasks.completedMilestones}/
                            {readiness.learningTasks.totalMilestones} milestones ·{' '}
                            {readiness.learningTasks.completedWeeklyTasks}/
                            {readiness.learningTasks.totalWeeklyTasks} weekly tasks)
                          </span>
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveView('weekly-plan')}
                      className="shrink-0 font-semibold text-[#6FA3FF] hover:text-[#C7F36B] cursor-pointer"
                    >
                      Jump to Weekly Tasks →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                    {plan.roadmapStages.map((stage, idx) => {
                      const stageColor =
                        stage.stage === 'Beginner'
                          ? '#C7F36B'
                          : stage.stage === 'Intermediate'
                            ? '#375CFF'
                            : '#FF8066';
                      const doneCount = stage.milestones.filter((m) => m.completed).length;

                      return (
                        <section
                          key={stage.id}
                          className="flex flex-col justify-between border border-[#F6F4EF]/12 bg-[#111B2E]"
                        >
                          <div>
                            <div
                              className="h-[3px] w-full"
                              style={{ backgroundColor: stageColor }}
                              aria-hidden="true"
                            />
                            <div className="p-5 sm:p-6">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span
                                  className="font-mono-tabular font-bold"
                                  style={{ color: stageColor }}
                                >
                                  STAGE 0{idx + 1} · {stage.stage.toUpperCase()}
                                </span>
                                <span className="font-mono-tabular text-[#F6F4EF]/62">
                                  ~{stage.estimatedWeeks} wks ({stage.estimatedHours}h)
                                </span>
                              </div>

                              <h3 className="font-display mt-2 text-lg font-extrabold leading-snug text-[#F6F4EF]">
                                {stage.title}
                              </h3>

                              <div className="mt-4 border-t border-[#F6F4EF]/10 pt-3.5 text-xs">
                                <p className="font-bold text-[#F6F4EF]/72">Core Focus Skills</p>
                                <p className="mt-1 leading-relaxed text-[#C7F36B]">
                                  {stage.focusSkills.join(' · ')}
                                </p>
                              </div>

                              <div className="mt-4 border border-[#F6F4EF]/10 bg-[#0B1220] p-3.5">
                                <p className="flex items-center gap-1.5 text-[11px] font-bold text-[#6FA3FF]">
                                  <FolderGit2 className="h-3.5 w-3.5" />
                                  Stage Practical Project
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-[#F6F4EF]/85">
                                  {stage.practicalProject}
                                </p>
                              </div>

                              <div className="mt-4 space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-bold text-[#F6F4EF]/78">
                                    Suggested Milestones
                                  </span>
                                  <span className="font-mono-tabular text-[11px] text-[#C7F36B]">
                                    {doneCount}/{stage.milestones.length}
                                  </span>
                                </div>

                                {stage.milestones.map((ms) => (
                                  <button
                                    key={ms.id}
                                    type="button"
                                    onClick={() => handleToggleMilestone(stage.id, ms.id)}
                                    aria-pressed={ms.completed}
                                    className={`flex w-full items-start gap-2.5 border p-2.5 text-left text-xs transition-colors cursor-pointer ${
                                      ms.completed
                                        ? 'border-[#C7F36B]/45 bg-[#C7F36B]/10 text-[#F6F4EF]/75 line-through'
                                        : 'border-[#F6F4EF]/10 bg-[#0B1220]/75 text-[#F6F4EF]/84 hover:border-[#C7F36B]/50'
                                    }`}
                                  >
                                    {ms.completed ? (
                                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#C7F36B]" />
                                    ) : (
                                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#F6F4EF]/45" />
                                    )}
                                    <span className="leading-relaxed">{ms.label}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </section>
                      );
                    })}
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* 4. WEEKLY LEARNING PLAN */}
          {activeView === 'weekly-plan' && (
            <motion.div
              key="view-weekly"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {!plan ? (
                renderPlanEmptyState()
              ) : (
                <>
                  {/* Live Weekly Readiness Progress Bar + Filter Controls */}
                  {readiness && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border border-[#C7F36B]/30 bg-[#111B2E] px-5 py-3.5 text-xs">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-semibold text-[#F6F4EF]/75">
                          Live Career Readiness:
                        </span>
                        <span className="font-mono-tabular text-sm font-extrabold text-[#C7F36B]">
                          {readiness.overallScore}%
                        </span>
                        <span className="text-[#F6F4EF]/30">·</span>
                        <span className="font-mono-tabular text-[#F6F4EF]/70">
                          {readiness.learningTasks.completedWeeklyTasks}/
                          {readiness.learningTasks.totalWeeklyTasks} weekly tasks completed (
                          {readiness.learningTasks.earnedPoints}/{readiness.learningTasks.weight}{' '}
                          learning pts)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveView('analytics')}
                        className="font-semibold text-[#6FA3FF] hover:text-[#C7F36B] cursor-pointer"
                      >
                        View Full Breakdown →
                      </button>
                    </div>
                  )}

                  {/* Filter Controls */}
                  <div className="flex flex-col gap-3 border border-[#F6F4EF]/12 bg-[#111B2E] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setWeekStageFilter(st)}
                          className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            weekStageFilter === st
                              ? 'bg-[#375CFF] text-[#F6F4EF]'
                              : 'border border-[#F6F4EF]/15 bg-[#0B1220] text-[#F6F4EF]/75 hover:border-[#C7F36B]'
                          }`}
                        >
                          {st === 'All' ? 'All Stages' : st}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      {(['All', 'Pending', 'Completed'] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setWeekStatusFilter(status)}
                          className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            weekStatusFilter === status
                              ? 'bg-[#C7F36B] text-[#0B1220]'
                              : 'border border-[#F6F4EF]/15 bg-[#0B1220] text-[#F6F4EF]/75 hover:border-[#C7F36B]'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredWeeklyTasks.length === 0 ? (
                    <div className="border border-[#F6F4EF]/12 bg-[#111B2E] p-10 text-center text-xs text-[#F6F4EF]/65">
                      No weekly tasks match the selected stage and completion filter.
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {filteredWeeklyTasks.map((task) => (
                        <article
                          key={task.id}
                          className={`border transition-colors ${
                            task.completed
                              ? 'border-[#C7F36B]/45 bg-[#111B2E]/90'
                              : 'border-[#F6F4EF]/12 bg-[#111B2E]'
                          }`}
                        >
                          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
                            <div className="flex items-start gap-3.5 min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={() => handleToggleWeeklyTask(task.id)}
                                aria-label={`Mark Week ${task.weekNumber} ${task.skillToLearn} as ${
                                  task.completed ? 'incomplete' : 'completed'
                                }`}
                                aria-pressed={task.completed}
                                className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center border transition-colors cursor-pointer ${
                                  task.completed
                                    ? 'border-[#C7F36B] bg-[#C7F36B] text-[#0B1220]'
                                    : 'border-[#F6F4EF]/28 bg-[#0B1220] text-transparent hover:border-[#C7F36B]'
                                }`}
                              >
                                <Check className="h-4 w-4" />
                              </button>

                              <div className="min-w-0 flex-1">
                                <p className="flex flex-wrap items-center gap-x-2 text-xs font-semibold">
                                  <span className="font-mono-tabular text-[#C7F36B]">
                                    WEEK 0{task.weekNumber}
                                  </span>
                                  <span className="text-[#F6F4EF]/30">·</span>
                                  <span className="text-[#6FA3FF]">{task.stage} Stage</span>
                                  <span className="text-[#F6F4EF]/30">·</span>
                                  <span className="font-mono-tabular text-[#F6F4EF]/58">
                                    ~{task.estimatedHours} hrs
                                  </span>
                                </p>

                                <h3
                                  className={`font-display mt-1 text-base font-bold ${
                                    task.completed
                                      ? 'text-[#F6F4EF]/60 line-through'
                                      : 'text-[#F6F4EF]'
                                  }`}
                                >
                                  Skill to Learn: {task.skillToLearn}
                                </h3>

                                <div className="mt-2.5 grid grid-cols-1 gap-3 text-xs md:grid-cols-2">
                                  <div className="border border-[#F6F4EF]/10 bg-[#0B1220] p-3">
                                    <p className="font-bold text-[#C7F36B]">Learning Objective</p>
                                    <p className="mt-1 leading-relaxed text-[#F6F4EF]/80">
                                      {task.learningObjective}
                                    </p>
                                  </div>
                                  <div className="border border-[#F6F4EF]/10 bg-[#0B1220] p-3">
                                    <p className="font-bold text-[#6FA3FF]">Practice Activity</p>
                                    <p className="mt-1 leading-relaxed text-[#F6F4EF]/80">
                                      {task.practiceActivity}
                                    </p>
                                  </div>
                                </div>

                                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                                  <a
                                    href={task.suggestedResourceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 font-semibold text-[#C7F36B] underline decoration-[#375CFF] underline-offset-4 hover:text-[#6FA3FF]"
                                  >
                                    <BookOpen className="h-3.5 w-3.5 shrink-0" />
                                    <span>
                                      {task.suggestedResourceTitle} ({task.suggestedResourceProvider})
                                    </span>
                                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                                  </a>

                                  <span className="font-mono-tabular text-[11px] text-[#F6F4EF]/52">
                                    {task.completed ? 'Completed' : 'In Progress'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}

          {/* 5. PORTFOLIO PROJECT GENERATOR */}
          {activeView === 'projects' && (
            <motion.div
              key="view-projects"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {!plan ? (
                renderPlanEmptyState()
              ) : (
                <>
                  <div className="flex flex-col gap-3 border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#C7F36B]">
                        Portfolio Project Generator
                      </p>
                      <h3 className="font-display mt-0.5 text-lg font-extrabold text-[#F6F4EF]">
                        Practical Builds for {plan.careerGoalTitle}
                      </h3>
                      <p className="mt-1 text-xs text-[#F6F4EF]/65">
                        Each project is scoped for student resumes, GitHub demos, and technical
                        interviews. Mark builds completed to earn up to 15% portfolio readiness
                        {readiness
                          ? ` (${readiness.portfolioProjects.completedCount}/${readiness.portfolioProjects.targetProjectCount} core builds completed · ${readiness.portfolioProjects.earnedPoints}/${readiness.portfolioProjects.weight} pts).`
                          : '.'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((diff) => (
                        <button
                          key={diff}
                          type="button"
                          onClick={() => setProjectDifficultyFilter(diff)}
                          className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            projectDifficultyFilter === diff
                              ? 'bg-[#375CFF] text-[#F6F4EF]'
                              : 'border border-[#F6F4EF]/15 bg-[#0B1220] text-[#F6F4EF]/75 hover:border-[#C7F36B]'
                          }`}
                        >
                          {diff}
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={handleGenerateMoreProjects}
                        className="inline-flex h-9 items-center gap-1.5 bg-[#C7F36B] px-3.5 text-xs font-bold text-[#0B1220] hover:bg-[#375CFF] hover:text-[#F6F4EF] whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Generate More Ideas</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {filteredProjects.map((project) => {
                      const saved = bookmarkedProjectIds.includes(project.id);
                      const completed = (plan.completedProjectIds ?? []).includes(project.id);
                      const accent =
                        project.difficulty === 'Beginner'
                          ? '#C7F36B'
                          : project.difficulty === 'Intermediate'
                            ? '#375CFF'
                            : '#FF8066';

                      return (
                        <article
                          key={project.id}
                          className={`flex flex-col justify-between border bg-[#111B2E] transition-colors ${
                            completed ? 'border-[#C7F36B]/55' : 'border-[#F6F4EF]/12'
                          }`}
                        >
                          <div>
                            <div
                              className="h-[2px] w-full"
                              style={{ backgroundColor: accent }}
                              aria-hidden="true"
                            />
                            <div className="p-5 sm:p-6">
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <p
                                    className="font-mono-tabular text-xs font-bold"
                                    style={{ color: accent }}
                                  >
                                    {project.difficulty.toUpperCase()} PROJECT
                                    {completed ? ' · COMPLETED' : ''}
                                  </p>
                                  <h4 className="font-display mt-1 text-lg font-bold text-[#F6F4EF]">
                                    {project.title}
                                  </h4>
                                </div>

                                <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleToggleCompleteProject(project.id, project.title)
                                    }
                                    aria-pressed={completed}
                                    className={`inline-flex h-9 shrink-0 items-center gap-1.5 border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                                      completed
                                        ? 'border-[#C7F36B] bg-[#C7F36B] text-[#0B1220]'
                                        : 'border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]/82 hover:border-[#C7F36B] hover:text-[#C7F36B]'
                                    }`}
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    <span>{completed ? 'Completed' : 'Mark Completed'}</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      onToggleBookmarkProject(project.id, project.title)
                                    }
                                    aria-pressed={saved}
                                    className={`inline-flex h-9 shrink-0 items-center gap-1.5 border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                                      saved
                                        ? 'border-[#375CFF] bg-[#375CFF] text-[#F6F4EF]'
                                        : 'border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]/78 hover:border-[#375CFF] hover:text-[#F6F4EF]'
                                    }`}
                                  >
                                    {saved ? (
                                      <BookmarkCheck className="h-3.5 w-3.5" />
                                    ) : (
                                      <Bookmark className="h-3.5 w-3.5" />
                                    )}
                                    <span>{saved ? 'Tracked' : 'Track Build'}</span>
                                  </button>
                                </div>
                              </div>

                              <div className="mt-4 space-y-3 text-xs">
                                <div>
                                  <p className="font-bold text-[#F6F4EF]/70">Project Objective</p>
                                  <p className="mt-1 leading-relaxed text-[#F6F4EF]/84">
                                    {project.objective}
                                  </p>
                                </div>

                                <div className="border-t border-[#F6F4EF]/10 pt-3">
                                  <p className="font-bold text-[#6FA3FF]">
                                    Suggested Technologies
                                  </p>
                                  <p className="mt-1 font-medium text-[#F6F4EF]/88">
                                    {project.technologies.join(' · ')}
                                  </p>
                                </div>

                                <div className="border border-[#F6F4EF]/10 bg-[#0B1220] p-3">
                                  <p className="flex items-center gap-1.5 font-bold text-[#C7F36B]">
                                    <TrendingUp className="h-3.5 w-3.5" />
                                    Expected Outcome
                                  </p>
                                  <p className="mt-1 leading-relaxed text-[#F6F4EF]/78">
                                    {project.expectedOutcome}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* 6. PROGRESS ANALYTICS */}
          {activeView === 'analytics' && (
            <motion.div
              key="view-analytics"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {!plan || !readiness ? (
                renderPlanEmptyState()
              ) : (
                <CareerAnalyticsCharts
                  plan={plan}
                  readiness={readiness}
                  onToggleMasteredSkill={handleToggleMasteredSkill}
                />
              )}
            </motion.div>
          )}

          {/* 7. VERIFIED RESOURCE LIBRARY */}
          {activeView === 'resources' && (
            <motion.div
              key="view-resources"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#C7F36B]">
                      Verified Official Documentation & Open Learning Guides
                    </p>
                    <h3 className="font-display mt-0.5 text-lg font-extrabold text-[#F6F4EF]">
                      Curated Resource Library
                    </h3>
                    <p className="mt-1 text-xs text-[#F6F4EF]/65">
                      Every external link points directly to genuine official documentation or established open engineering references. No invented course links or certificates.
                    </p>
                  </div>

                  {plan && plan.careerPathId !== 'custom' && (
                    <button
                      type="button"
                      onClick={() => setResourceCareerOnly((prev) => !prev)}
                      aria-pressed={resourceCareerOnly}
                      className={`inline-flex h-10 shrink-0 items-center gap-1.5 border px-3.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                        resourceCareerOnly
                          ? 'border-[#C7F36B] bg-[#C7F36B] text-[#0B1220]'
                          : 'border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]/82 hover:border-[#C7F36B]'
                      }`}
                    >
                      <Layers className="h-3.5 w-3.5" />
                      <span>For {plan.careerGoalTitle}</span>
                    </button>
                  )}
                </div>

                <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="relative flex-1 md:max-w-md">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F6F4EF]/45"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={resourceSearch}
                      onChange={(e) => setResourceSearch(e.target.value)}
                      placeholder="Search official docs by skill (Python, React, OWASP, Figma)..."
                      aria-label="Search verified resource library"
                      className="h-11 w-full border border-[#F6F4EF]/18 bg-[#0B1220] pr-9 pl-10 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/40 focus:border-[#C7F36B] focus:outline-none"
                    />
                    {resourceSearch && (
                      <button
                        type="button"
                        onClick={() => setResourceSearch('')}
                        aria-label="Clear resource search"
                        className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center text-[#F6F4EF]/55 hover:text-[#C7F36B] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setResourceLevelFilter(lvl)}
                        className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          resourceLevelFilter === lvl
                            ? 'bg-[#375CFF] text-[#F6F4EF]'
                            : 'border border-[#F6F4EF]/15 bg-[#0B1220] text-[#F6F4EF]/75 hover:border-[#C7F36B]'
                        }`}
                      >
                        {lvl === 'All' ? 'All Levels' : lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              {filteredResources.length === 0 ? (
                <div className="border border-[#F6F4EF]/12 bg-[#111B2E] p-12 text-center text-xs text-[#F6F4EF]/65">
                  No verified documentation matches your search filter.{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setResourceSearch('');
                      setResourceLevelFilter('All');
                      setResourceCareerOnly(false);
                    }}
                    className="font-bold text-[#C7F36B] underline cursor-pointer"
                  >
                    Reset resource filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {filteredResources.map((res) => (
                    <article
                      key={res.id}
                      className="flex flex-col justify-between border border-[#F6F4EF]/12 bg-[#111B2E] p-5 transition-colors hover:border-[#C7F36B]/50"
                    >
                      <div>
                        <p className="flex flex-wrap items-center gap-x-2 text-[11px] font-semibold">
                          <span className="text-[#C7F36B]">{res.category}</span>
                          <span className="text-[#F6F4EF]/30">·</span>
                          <span className="text-[#6FA3FF]">{res.level}</span>
                          <span className="text-[#F6F4EF]/30">·</span>
                          <span className="text-[#F6F4EF]/58">{res.provider}</span>
                        </p>
                        <h4 className="font-display mt-1.5 text-base font-bold text-[#F6F4EF]">
                          {res.title}
                        </h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#F6F4EF]/72">
                          {res.summary}
                        </p>
                        <p className="mt-3 text-[11px] text-[#F6F4EF]/58">
                          <span className="font-semibold text-[#F6F4EF]/80">Skills: </span>
                          {res.skills.join(' · ')}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F6F4EF]/10 pt-3.5">
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#F6F4EF]/52">
                          <Clock className="h-3 w-3 text-[#375CFF]" />
                          Verified Documentation
                        </span>

                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 bg-[#0B1220] border border-[#375CFF]/60 px-3 py-1.5 text-xs font-bold text-[#C7F36B] transition-colors hover:border-[#C7F36B] hover:bg-[#C7F36B] hover:text-[#0B1220]"
                        >
                          <span>Open Official Docs</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
