import { Award, Check, Minus, Plus } from 'lucide-react';
import type {
  DashboardActivityItem,
  DashboardSkillItem,
} from '../../services/storageService';
import {
  LearningVelocityChart,
  SkillDistributionBars,
} from './DashboardCharts';

interface DashboardProgressTabProps {
  skills: DashboardSkillItem[];
  activities: DashboardActivityItem[];
  savedOpportunitiesCount: number;
  registeredEventsCount: number;
  joinedInitiativesCount: number;
  communityPostsLikedOrCreated: number;
  onUpdateSkillSessions: (skillId: string, delta: number) => void;
}

export function DashboardProgressTab({
  skills,
  activities,
  savedOpportunitiesCount,
  registeredEventsCount,
  joinedInitiativesCount,
  communityPostsLikedOrCreated,
  onUpdateSkillSessions,
}: DashboardProgressTabProps) {
  const totalSessions = skills.reduce((sum, sk) => sum + sk.sessionsCompleted, 0);
  const totalTarget = skills.reduce((sum, sk) => sum + sk.targetSessions, 0);
  const overallMastery = Math.min(
    100,
    Math.round((totalSessions / Math.max(1, totalTarget)) * 100)
  );

  const achievements = [
    {
      id: 'ach-member',
      title: 'INTERACTUP Community Member',
      criteria: 'Completed student registration & entered dashboard',
      unlocked: true,
    },
    {
      id: 'ach-scout',
      title: 'Opportunity Scout',
      criteria: 'Save at least 1 opportunity to your shortlist',
      unlocked: savedOpportunitiesCount >= 1,
    },
    {
      id: 'ach-event',
      title: 'Live Room Participant',
      criteria: 'Register for an upcoming workshop, sprint, or circle',
      unlocked: registeredEventsCount >= 1,
    },
    {
      id: 'ach-initiative',
      title: 'Initiative Builder',
      criteria: 'Join at least 1 student-led initiative',
      unlocked: joinedInitiativesCount >= 1,
    },
    {
      id: 'ach-skills',
      title: 'Consistent Skill Momentum',
      criteria: 'Log 14 or more total practice sessions across tracks',
      unlocked: totalSessions >= 14,
    },
    {
      id: 'ach-voice',
      title: 'Active Community Voice',
      criteria: 'Like, comment, or start a discussion in the feed',
      unlocked: communityPostsLikedOrCreated >= 1,
    },
  ];

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-8">
      {/* Progress KPI Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5">
          <p className="text-xs text-[#F6F4EF]/60">Overall Skill Mastery</p>
          <p className="font-mono-tabular mt-2 text-3xl font-bold text-[#C7F36B]">
            {overallMastery}%
          </p>
          <p className="font-mono-tabular mt-1 text-xs text-[#F6F4EF]/52">
            {totalSessions} of {totalTarget} target sessions
          </p>
        </div>

        <div className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5">
          <p className="text-xs text-[#F6F4EF]/60">Activities Completed</p>
          <p className="font-mono-tabular mt-2 text-3xl font-bold text-[#F6F4EF]">
            {activities.length}
          </p>
          <p className="mt-1 text-xs text-[#F6F4EF]/52">
            Tracked in local demo session
          </p>
        </div>

        <div className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5">
          <p className="text-xs text-[#F6F4EF]/60">Achievements Unlocked</p>
          <p className="font-mono-tabular mt-2 text-3xl font-bold text-[#375CFF]">
            {unlockedCount}/{achievements.length}
          </p>
          <p className="mt-1 text-xs text-[#F6F4EF]/52">
            Updates live with your actions
          </p>
        </div>
      </div>

      {/* Responsive Visualizations Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-6 xl:col-span-6">
          <div className="border-b border-[#F6F4EF]/10 pb-4">
            <h2 className="font-display text-lg font-bold text-[#F6F4EF]">
              Weekly Learning Momentum
            </h2>
            <p className="mt-0.5 text-xs text-[#F6F4EF]/58">
              Activity index across the last 6 weeks · Responds live as you log sessions
            </p>
          </div>
          <div className="mt-6">
            <LearningVelocityChart
              totalSkillSessions={totalSessions}
              eventsCount={registeredEventsCount}
              initiativesCount={joinedInitiativesCount}
            />
          </div>
        </section>

        <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-6 xl:col-span-6">
          <div className="border-b border-[#F6F4EF]/10 pb-4">
            <h2 className="font-display text-lg font-bold text-[#F6F4EF]">
              Skill Progress Distribution
            </h2>
            <p className="mt-0.5 text-xs text-[#F6F4EF]/58">
              Completion percentage across your five core student competencies
            </p>
          </div>
          <div className="mt-5">
            <SkillDistributionBars skills={skills} />
          </div>
        </section>
      </div>

      {/* Interactive Skills Development Tracker */}
      <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F6F4EF]/10 pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F6F4EF]">
              Skills Development Tracker
            </h2>
            <p className="mt-0.5 text-xs text-[#F6F4EF]/58">
              Log completed speaking drills, case sprints, or build sessions to update your progress
            </p>
          </div>
        </div>

        <div className="mt-4 divide-y divide-[#F6F4EF]/10">
          {skills.map((skill) => {
            const pct = Math.min(
              100,
              Math.round((skill.sessionsCompleted / Math.max(1, skill.targetSessions)) * 100)
            );
            return (
              <div
                key={skill.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#F6F4EF]/55">
                    {skill.category} · Last practiced: {skill.lastPracticed}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#F6F4EF]">{skill.name}</p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-mono-tabular text-xs font-semibold text-[#C7F36B]">
                    {skill.sessionsCompleted}/{skill.targetSessions} ({pct}%)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdateSkillSessions(skill.id, -1)}
                      disabled={skill.sessionsCompleted <= 0}
                      aria-label={`Decrease session count for ${skill.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center border border-[#F6F4EF]/18 text-[#F6F4EF]/80 transition-colors hover:border-[#F6F4EF]/50 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSkillSessions(skill.id, 1)}
                      disabled={skill.sessionsCompleted >= skill.targetSessions}
                      aria-label={`Log session for ${skill.name}`}
                      className="inline-flex h-8 items-center gap-1 bg-[#375CFF] px-3 text-xs font-semibold text-[#F6F4EF] transition-colors hover:bg-[#C7F36B] hover:text-[#0B1220] disabled:opacity-35 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Log Session</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievements & Completed Activities Split */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-6 xl:col-span-7">
          <div className="border-b border-[#F6F4EF]/10 pb-4">
            <h2 className="font-display text-lg font-bold text-[#F6F4EF]">Achievements</h2>
            <p className="mt-0.5 text-xs text-[#F6F4EF]/58">
              Milestones unlocked by participating across opportunities, events, and circles
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={`border p-4 ${
                  ach.unlocked
                    ? 'border-[#C7F36B]/40 bg-[#C7F36B]/[0.06]'
                    : 'border-[#F6F4EF]/10 bg-[#0B1220]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Award
                    className={`h-4 w-4 shrink-0 ${
                      ach.unlocked ? 'text-[#C7F36B]' : 'text-[#F6F4EF]/35'
                    }`}
                  />
                  <span
                    className={`font-mono-tabular text-[11px] font-semibold ${
                      ach.unlocked ? 'text-[#C7F36B]' : 'text-[#F6F4EF]/45'
                    }`}
                  >
                    {ach.unlocked ? 'Unlocked' : 'In Progress'}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-bold text-[#F6F4EF]">{ach.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#F6F4EF]/62">{ach.criteria}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-6 xl:col-span-5">
          <div className="border-b border-[#F6F4EF]/10 pb-4">
            <h2 className="font-display text-lg font-bold text-[#F6F4EF]">
              Activities Completed
            </h2>
            <p className="mt-0.5 text-xs text-[#F6F4EF]/58">
              Chronological log of your verified demo session actions
            </p>
          </div>

          <ol className="mt-4 divide-y divide-[#F6F4EF]/10">
            {activities.slice(0, 8).map((item) => (
              <li key={item.id} className="flex items-start gap-2.5 py-3 first:pt-1 last:pb-0">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C7F36B]" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-xs font-semibold text-[#F6F4EF]">{item.action}</p>
                    <span className="font-mono-tabular shrink-0 text-[11px] text-[#F6F4EF]/45">
                      {item.timestamp}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#F6F4EF]/65">{item.target}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
