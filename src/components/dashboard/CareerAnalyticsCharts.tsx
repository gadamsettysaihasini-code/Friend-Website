import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  Calculator,
  Check,
  CheckCircle2,
  Clock,
  Target,
  TrendingUp,
} from 'lucide-react';
import type { CareerIntelligencePlan } from '../../services/storageService';
import type { CareerReadinessBreakdown } from '../../utils/careerReadiness';

interface CareerAnalyticsChartsProps {
  plan: CareerIntelligencePlan;
  readiness: CareerReadinessBreakdown;
  onToggleMasteredSkill: (skillName: string) => void;
}

const COMPONENT_ACCENTS: Record<string, string> = {
  'assessed-skills': '#6FA3FF',
  'learning-tasks': '#C7F36B',
  'skill-gaps': '#375CFF',
  'portfolio-projects': '#FF8066',
};

export function CareerAnalyticsCharts({
  plan,
  readiness,
  onToggleMasteredSkill,
}: CareerAnalyticsChartsProps) {
  const analytics = useMemo(() => {
    const allStageSkills = Array.from(
      new Set([
        ...plan.roadmapStages.flatMap((s) => s.focusSkills),
        ...plan.gapAnalysis.existingStrengths.map((s) => s.skill),
        ...plan.gapAnalysis.missingSkills.map((s) => s.skill),
        ...plan.gapAnalysis.skillsToImprove.map((s) => s.skill),
      ])
    );

    const masteredSet = new Set(
      [...plan.masteredSkillNames, ...(plan.completedGapSkillNames ?? [])].map((s) =>
        s.toLowerCase()
      )
    );
    const skillsCompletedCount = allStageSkills.filter((s) =>
      masteredSet.has(s.toLowerCase())
    ).length;
    const skillsInProgressCount = Math.max(0, allStageSkills.length - skillsCompletedCount);

    const totalMilestones = readiness.learningTasks.totalMilestones;
    const completedMilestones = readiness.learningTasks.completedMilestones;
    const totalWeeklyTasks = readiness.learningTasks.totalWeeklyTasks;
    const completedWeeklyTasks = readiness.learningTasks.completedWeeklyTasks;

    const totalTrackables = totalMilestones + totalWeeklyTasks;
    const completedTrackables = completedMilestones + completedWeeklyTasks;
    const roadmapCompletionPercent =
      totalTrackables > 0 ? Math.round((completedTrackables / totalTrackables) * 100) : 0;

    const weeklyActivityData = plan.weeklyPlan.map((task) => ({
      week: `Wk ${task.weekNumber}`,
      skill: task.skillToLearn,
      plannedHours: task.estimatedHours,
      completedHours: task.completed ? task.estimatedHours : 0,
    }));

    const totalCompletedHours = weeklyActivityData.reduce(
      (sum, item) => sum + item.completedHours,
      0
    );
    const totalPlannedHours = weeklyActivityData.reduce(
      (sum, item) => sum + item.plannedHours,
      0
    );

    // Domain radar reflects genuine baseline competency plus earned learning/gap progress
    const radarBoost = Math.round(readiness.earnedProgressPoints * 0.75);
    const radarData = plan.domainScores.map((d) => ({
      domain: d.domain,
      Current: Math.min(100, d.currentScore + radarBoost),
      Target: d.targetScore,
    }));

    const stageCompletion = plan.roadmapStages.map((stage) => {
      const done = stage.milestones.filter((m) => m.completed).length;
      const total = stage.milestones.length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      return {
        id: stage.id,
        stage: stage.stage,
        title: stage.title,
        done,
        total,
        pct,
        estimatedWeeks: stage.estimatedWeeks,
      };
    });

    return {
      allStageSkills,
      masteredSet,
      skillsCompletedCount,
      skillsInProgressCount,
      completedMilestones,
      totalMilestones,
      completedWeeklyTasks,
      totalWeeklyTasks,
      roadmapCompletionPercent,
      weeklyActivityData,
      totalCompletedHours,
      totalPlannedHours,
      radarData,
      stageCompletion,
    };
  }, [plan, readiness]);

  return (
    <div className="space-y-6">
      {/* KPI Indicators Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="border border-[#F6F4EF]/12 bg-[#111B2E] p-4 sm:p-5">
          <p className="flex items-center gap-1.5 text-xs text-[#F6F4EF]/60">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#C7F36B]" />
            Skills Completed
          </p>
          <p className="font-mono-tabular mt-2 text-2xl font-bold text-[#C7F36B]">
            {analytics.skillsCompletedCount}
          </p>
          <p className="mt-1 text-[11px] text-[#F6F4EF]/52">
            of {analytics.allStageSkills.length} roadmap skills
          </p>
        </div>

        <div className="border border-[#F6F4EF]/12 bg-[#111B2E] p-4 sm:p-5">
          <p className="flex items-center gap-1.5 text-xs text-[#F6F4EF]/60">
            <TrendingUp className="h-3.5 w-3.5 text-[#375CFF]" />
            Skills In Progress
          </p>
          <p className="font-mono-tabular mt-2 text-2xl font-bold text-[#F6F4EF]">
            {analytics.skillsInProgressCount}
          </p>
          <p className="mt-1 text-[11px] text-[#F6F4EF]/52">Active growth queue</p>
        </div>

        <div className="border border-[#F6F4EF]/12 bg-[#111B2E] p-4 sm:p-5">
          <p className="flex items-center gap-1.5 text-xs text-[#F6F4EF]/60">
            <Target className="h-3.5 w-3.5 text-[#6FA3FF]" />
            Roadmap Completion
          </p>
          <p className="font-mono-tabular mt-2 text-2xl font-bold text-[#6FA3FF]">
            {analytics.roadmapCompletionPercent}%
          </p>
          <p className="mt-1 text-[11px] text-[#F6F4EF]/52">
            {analytics.completedWeeklyTasks}/{analytics.totalWeeklyTasks} weekly tasks ·{' '}
            {analytics.completedMilestones}/{analytics.totalMilestones} milestones
          </p>
        </div>

        <div className="border border-[#C7F36B]/35 bg-[#111B2E] p-4 sm:p-5">
          <p className="flex items-center gap-1.5 text-xs text-[#F6F4EF]/60">
            <Award className="h-3.5 w-3.5 text-[#C7F36B]" />
            Career Readiness
          </p>
          <p
            data-testid="analytics-readiness-score"
            className="font-mono-tabular mt-2 text-2xl font-bold text-[#C7F36B]"
          >
            {readiness.overallScore}%
          </p>
          <p className="mt-1 text-[11px] text-[#F6F4EF]/68">
            Baseline {readiness.baselineScore}% · +{readiness.earnedProgressPoints}% earned
          </p>
        </div>
      </div>

      {/* Transparent Weighted Readiness Calculation Breakdown */}
      <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6">
        <div className="flex flex-col gap-2 border-b border-[#F6F4EF]/10 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#C7F36B]">
              <Calculator className="h-3.5 w-3.5" />
              TRANSPARENT WEIGHTED READINESS FORMULA (0–100%)
            </p>
            <h3 className="font-display mt-1 text-base font-bold text-[#F6F4EF]">
              How Your {readiness.overallScore}% {plan.careerGoalTitle} Readiness Is Calculated
            </h3>
          </div>

          <p className="font-mono-tabular text-xs font-semibold text-[#F6F4EF]/80">
            {readiness.assessedSkills.earnedPoints} + {readiness.learningTasks.earnedPoints} +{' '}
            {readiness.skillGapImprovements.earnedPoints} +{' '}
            {readiness.portfolioProjects.earnedPoints} ={' '}
            <span className="text-[#C7F36B]">{readiness.overallScore}%</span>
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {readiness.components.map((comp) => {
            const accent = COMPONENT_ACCENTS[comp.id] ?? '#C7F36B';
            return (
              <div key={comp.id} className="border border-[#F6F4EF]/10 bg-[#0B1220] p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-bold text-[#F6F4EF]">{comp.label}</p>
                  <span className="font-mono-tabular text-[11px] text-[#F6F4EF]/55">
                    Weight {comp.weight}%
                  </span>
                </div>

                <p
                  className="font-mono-tabular mt-2 text-xl font-extrabold"
                  style={{ color: accent }}
                >
                  {comp.earnedPoints}
                  <span className="text-xs font-semibold text-[#F6F4EF]/50">
                    {' '}
                    / {comp.weight} pts
                  </span>
                </p>

                <div className="mt-2.5 h-1.5 w-full bg-[#111B2E]">
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${comp.completionPercent}%`, backgroundColor: accent }}
                  />
                </div>

                <p className="mt-2 text-[11px] leading-snug text-[#F6F4EF]/62">{comp.detail}</p>
              </div>
            );
          })}
        </div>

        <p className="mt-3.5 text-[11px] text-[#F6F4EF]/55">
          Only genuinely completed unique items contribute to your score. Toggling a task or project
          off deducts its points immediately — no duplicate counting or artificial inflation.
        </p>
      </section>

      {/* Interactive Recharts Analytics Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Chart 1: Career Readiness Radar Chart */}
        <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#C7F36B]">
                Career Readiness Indicator
              </p>
              <h3 className="font-display mt-0.5 text-base font-bold text-[#F6F4EF]">
                Competency Coverage vs {plan.careerGoalTitle} Target
              </h3>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1.5 text-[#C7F36B]">
                <span className="h-2.5 w-2.5 bg-[#C7F36B]" aria-hidden="true" />
                Current
              </span>
              <span className="flex items-center gap-1.5 text-[#6FA3FF]">
                <span className="h-2.5 w-2.5 bg-[#375CFF]" aria-hidden="true" />
                Benchmark
              </span>
            </div>
          </div>

          <div className="mt-4 h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={analytics.radarData}>
                <PolarGrid stroke="rgba(246, 244, 239, 0.14)" />
                <PolarAngleAxis
                  dataKey="domain"
                  tick={{ fill: '#F6F4EF', fontSize: 11, fontWeight: 600 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fill: 'rgba(246, 244, 239, 0.45)', fontSize: 10 }}
                />
                <Radar
                  name="Target Benchmark"
                  dataKey="Target"
                  stroke="#375CFF"
                  fill="#375CFF"
                  fillOpacity={0.22}
                />
                <Radar
                  name="Your Readiness"
                  dataKey="Current"
                  stroke="#C7F36B"
                  fill="#C7F36B"
                  fillOpacity={0.34}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1220',
                    border: '1px solid rgba(246, 244, 239, 0.2)',
                    color: '#F6F4EF',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Chart 2: Weekly Learning Activity Bar Chart */}
        <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#6FA3FF]">
                Weekly Learning Activity
              </p>
              <h3 className="font-display mt-0.5 text-base font-bold text-[#F6F4EF]">
                Planned vs Completed Study Hours (Weeks 1–6)
              </h3>
            </div>
            <span className="font-mono-tabular inline-flex items-center gap-1 text-xs font-bold text-[#C7F36B]">
              <Clock className="h-3.5 w-3.5" />
              {analytics.totalCompletedHours} / {analytics.totalPlannedHours} hrs logged
            </span>
          </div>

          <div className="mt-4 h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.weeklyActivityData}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(246, 244, 239, 0.08)" />
                <XAxis
                  dataKey="week"
                  tick={{ fill: 'rgba(246, 244, 239, 0.72)', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(246, 244, 239, 0.14)' }}
                />
                <YAxis
                  tick={{ fill: 'rgba(246, 244, 239, 0.55)', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(246, 244, 239, 0.14)' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1220',
                    border: '1px solid rgba(246, 244, 239, 0.2)',
                    color: '#F6F4EF',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="plannedHours"
                  name="Planned Hours"
                  fill="#375CFF"
                  radius={[2, 2, 0, 0]}
                />
                <Bar
                  dataKey="completedHours"
                  name="Completed Hours"
                  fill="#C7F36B"
                  radius={[2, 2, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-[11px] text-[#F6F4EF]/52">
            Check off tasks in the Weekly Plan tab to watch your completed hours and readiness
            update live.
          </p>
        </section>
      </div>

      {/* Stage Progress & Interactive Skill Mastery Tracker */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6 lg:col-span-5">
          <h3 className="font-display text-base font-bold text-[#F6F4EF]">
            Roadmap Stage Completion
          </h3>
          <p className="mt-1 text-xs text-[#F6F4EF]/60">
            Track milestone progress across Beginner, Intermediate, and Advanced stages.
          </p>

          <div className="mt-5 space-y-4">
            {analytics.stageCompletion.map((st) => (
              <div key={st.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <p className="font-semibold text-[#F6F4EF]">
                    <span className="text-[#C7F36B]">{st.stage}</span> · {st.title}
                  </p>
                  <span className="font-mono-tabular shrink-0 font-bold text-[#6FA3FF]">
                    {st.pct}%
                  </span>
                </div>
                <div className="h-2 w-full bg-[#0B1220]">
                  <div
                    className="h-full bg-[#C7F36B] transition-all duration-300"
                    style={{ width: `${st.pct}%` }}
                  />
                </div>
                <p className="font-mono-tabular text-[11px] text-[#F6F4EF]/50">
                  {st.done}/{st.total} milestones completed · ~{st.estimatedWeeks} weeks
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#F6F4EF]">
                Skill Mastery Checklist
              </h3>
              <p className="mt-1 text-xs text-[#F6F4EF]/60">
                Toggle any skill below as mastered — closing gap skills updates your readiness score
                immediately and persists locally.
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-bold text-[#C7F36B]">
              {analytics.skillsCompletedCount}/{analytics.allStageSkills.length} completed
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {analytics.allStageSkills.map((skill) => {
              const done = analytics.masteredSet.has(skill.toLowerCase());
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => onToggleMasteredSkill(skill)}
                  aria-pressed={done}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    done
                      ? 'bg-[#C7F36B] text-[#0B1220]'
                      : 'border border-[#F6F4EF]/16 bg-[#0B1220] text-[#F6F4EF]/80 hover:border-[#C7F36B] hover:text-[#F6F4EF]'
                  }`}
                >
                  {done && <Check className="h-3.5 w-3.5" />}
                  <span>{skill}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
