import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ArrowUpRight,
  Award,
  BarChart3,
  Calendar,
  Check,
  Clock,
  Compass,
  FolderGit2,
  Lock,
  Search,
  Sparkles,
  Target,
  Users,
  X,
} from 'lucide-react';
import type {
  ComputedImpactDashboard,
  TimelineCategory,
} from '../../utils/impactMetrics';
import { ImpactAnalyticsSection } from './ImpactAnalyticsSection';
import type { DashboardTabId } from './StudentDashboard';

export type ImpactSubView = 'all' | 'analytics' | 'achievements' | 'timeline';

interface DashboardImpactTabProps {
  studentName: string;
  impact: ComputedImpactDashboard;
  onNavigateTab: (tab: DashboardTabId) => void;
}

const TIMELINE_CATEGORIES: Array<'All' | TimelineCategory> = [
  'All',
  'Registration',
  'Learning',
  'Community',
  'Project',
  'Opportunity',
];

function formatUnlockedTimestamp(iso: string | null): string {
  if (!iso) return 'Not yet unlocked';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return 'Unlocked in session';
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function DashboardImpactTab({
  studentName,
  impact,
  onNavigateTab,
}: DashboardImpactTabProps) {
  const [activeView, setActiveView] = useState<ImpactSubView>('all');
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [timelineCategory, setTimelineCategory] = useState<'All' | TimelineCategory>('All');
  const [timelineSearch, setTimelineSearch] = useState('');

  const filteredBadges = useMemo(() => {
    return impact.badges.filter((b) => {
      if (badgeFilter === 'unlocked') return b.unlocked;
      if (badgeFilter === 'locked') return !b.unlocked;
      return true;
    });
  }, [badgeFilter, impact.badges]);

  const unlockedHistory = useMemo(() => {
    return impact.badges
      .filter((b) => b.unlocked)
      .sort((a, b) => {
        const ta = a.unlockedAt ? new Date(a.unlockedAt).getTime() : 0;
        const tb = b.unlockedAt ? new Date(b.unlockedAt).getTime() : 0;
        return tb - ta;
      });
  }, [impact.badges]);

  const filteredTimeline = useMemo(() => {
    const q = timelineSearch.trim().toLowerCase();
    return impact.timeline.filter((item) => {
      if (timelineCategory !== 'All' && item.category !== timelineCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [impact.timeline, timelineCategory, timelineSearch]);

  const overviewCards: Array<{
    id: string;
    label: string;
    value: number;
    subtitle: string;
    accent: string;
    icon: typeof Compass;
    targetTab: DashboardTabId;
  }> = [
    {
      id: 'kpi-opps',
      label: 'Opportunities Explored',
      value: impact.overview.opportunitiesExplored,
      subtitle: `${impact.overview.opportunitiesSaved} saved · ${impact.overview.opportunityActionsLogged} logged`,
      accent: '#C7F36B',
      icon: Compass,
      targetTab: 'opportunities',
    },
    {
      id: 'kpi-events',
      label: 'Events Registered',
      value: impact.overview.eventsRegistered,
      subtitle: `${impact.overview.eventsSaved} bookmarked for later`,
      accent: '#375CFF',
      icon: Calendar,
      targetTab: 'events',
    },
    {
      id: 'kpi-skills',
      label: 'Skills Completed',
      value: impact.overview.skillsCompleted,
      subtitle: `${impact.overview.weeklyLearningTasksCompleted} weekly tasks · ${impact.overview.skillSessionsLogged} sessions`,
      accent: '#C7F36B',
      icon: Sparkles,
      targetTab: 'ai-career',
    },
    {
      id: 'kpi-community',
      label: 'Community Contributions',
      value: impact.overview.communityContributions,
      subtitle: `${impact.overview.ownPostsCount} posts · ${impact.overview.ownCommentsAndRepliesCount} replies · ${impact.overview.collaborationRequestsCount} invites`,
      accent: '#6FA3FF',
      icon: Users,
      targetTab: 'community',
    },
    {
      id: 'kpi-projects',
      label: 'Projects Created',
      value: impact.overview.projectsCreated,
      subtitle: `${impact.overview.studioProjectsCount} studio · ${impact.overview.trackedPortfolioProjectsCount} tracked builds`,
      accent: '#FF8066',
      icon: FolderGit2,
      targetTab: 'ai-career',
    },
  ];

  const renderAchievementSystem = () => (
    <div className="space-y-6">
      {/* Badges Grid */}
      <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#C7F36B]">Achievement System</p>
            <h3 className="font-display mt-0.5 text-lg font-extrabold text-[#F6F4EF]">
              Earned Badges & Unlock Progress
            </h3>
            <p className="mt-1 text-xs text-[#F6F4EF]/62">
              Every badge unlocks automatically from real recorded activity in your workspace — no pre-awarded mock badges.
            </p>
          </div>

          <div
            className="flex shrink-0 items-center gap-1.5"
            role="tablist"
            aria-label="Filter achievement badges"
          >
            {(
              [
                { id: 'all', label: `All (${impact.badges.length})` },
                { id: 'unlocked', label: `Unlocked (${impact.unlockedBadgesCount})` },
                {
                  id: 'locked',
                  label: `In Progress (${impact.badges.length - impact.unlockedBadgesCount})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={badgeFilter === tab.id}
                onClick={() => setBadgeFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  badgeFilter === tab.id
                    ? 'bg-[#C7F36B] text-[#0B1220]'
                    : 'border border-[#F6F4EF]/16 bg-[#0B1220] text-[#F6F4EF]/75 hover:border-[#C7F36B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {filteredBadges.map((badge) => {
            const pct = Math.min(
              100,
              Math.round((badge.currentValue / Math.max(1, badge.targetValue)) * 100)
            );
            return (
              <article
                key={badge.id}
                className={`flex flex-col justify-between border transition-colors ${
                  badge.unlocked
                    ? 'border-[#C7F36B]/45 bg-[#142038]'
                    : 'border-[#F6F4EF]/12 bg-[#0B1220]/75'
                }`}
              >
                <div>
                  <div
                    className="h-[2px] w-full"
                    style={{
                      backgroundColor: badge.unlocked
                        ? badge.accentColor
                        : 'rgba(246, 244, 239, 0.14)',
                    }}
                    aria-hidden="true"
                  />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex h-9 w-9 items-center justify-center border"
                        style={{
                          borderColor: badge.unlocked
                            ? badge.accentColor
                            : 'rgba(246, 244, 239, 0.16)',
                          color: badge.unlocked
                            ? badge.accentColor
                            : 'rgba(246, 244, 239, 0.35)',
                        }}
                      >
                        {badge.unlocked ? (
                          <Award className="h-4 w-4" />
                        ) : (
                          <Lock className="h-4 w-4" />
                        )}
                      </span>
                      <span
                        className={`font-mono-tabular text-[11px] font-bold ${
                          badge.unlocked ? 'text-[#C7F36B]' : 'text-[#F6F4EF]/48'
                        }`}
                      >
                        {badge.unlocked ? 'UNLOCKED' : `${badge.currentValue}/${badge.targetValue}`}
                      </span>
                    </div>

                    <p className="mt-3 text-[11px] font-semibold text-[#6FA3FF]">
                      {badge.pillar}
                    </p>
                    <h4 className="font-display mt-0.5 text-sm font-bold text-[#F6F4EF]">
                      {badge.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F6F4EF]/68">
                      {badge.description}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#F6F4EF]/10 px-4 py-3">
                  <div className="h-1.5 w-full bg-[#0B1220]">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: badge.unlocked ? badge.accentColor : '#375CFF',
                      }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-[#F6F4EF]/52">
                    {badge.unlocked
                      ? `Earned ${formatUnlockedTimestamp(badge.unlockedAt)}`
                      : badge.criteria}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Milestone Cards + Achievement History Split */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Milestone Cards */}
        <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6 xl:col-span-7">
          <p className="text-xs font-semibold text-[#6FA3FF]">Milestone Cards</p>
          <h3 className="font-display mt-0.5 text-base font-bold text-[#F6F4EF]">
            Next Concrete Milestones Across INTERACTUP
          </h3>

          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {impact.milestoneCards.map((ms) => (
              <div
                key={ms.id}
                className="flex flex-col justify-between border border-[#F6F4EF]/12 bg-[#0B1220] p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-[#F6F4EF]/58">{ms.pillar}</span>
                    <span
                      className="font-mono-tabular font-bold"
                      style={{ color: ms.completed ? '#C7F36B' : '#6FA3FF' }}
                    >
                      {ms.current}/{ms.target} · {ms.percent}%
                    </span>
                  </div>
                  <h4 className="font-display mt-1.5 text-sm font-bold text-[#F6F4EF]">
                    {ms.title}
                  </h4>
                  <div className="mt-3 h-1.5 w-full bg-[#111B2E]">
                    <div
                      className="h-full transition-all duration-300"
                      style={{ width: `${ms.percent}%`, backgroundColor: ms.accentColor }}
                    />
                  </div>
                </div>

                <div className="mt-3.5 flex items-center justify-between pt-1 text-xs">
                  <span className="text-[11px] text-[#F6F4EF]/52">
                    {ms.completed ? 'Milestone achieved' : 'In progress'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigateTab(ms.targetTab)}
                    className="inline-flex items-center gap-1 font-semibold text-[#C7F36B] hover:text-[#6FA3FF] cursor-pointer"
                  >
                    <span>{ms.nextStepLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Achievement History */}
        <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6 xl:col-span-5">
          <p className="text-xs font-semibold text-[#FF8066]">Achievement History</p>
          <h3 className="font-display mt-0.5 text-base font-bold text-[#F6F4EF]">
            Chronological Badge Log
          </h3>
          <p className="mt-1 text-xs text-[#F6F4EF]/58">
            Persisted unlock timestamps for {studentName}.
          </p>

          {unlockedHistory.length === 0 ? (
            <div className="mt-5 border border-dashed border-[#F6F4EF]/16 bg-[#0B1220] p-6 text-center text-xs text-[#F6F4EF]/58">
              No badges unlocked yet. Save an opportunity, register for an event, or run your AI Skill Assessment to earn your first badge.
            </div>
          ) : (
            <ol className="mt-4 divide-y divide-[#F6F4EF]/10">
              {unlockedHistory.map((item) => (
                <li key={item.id} className="flex items-start gap-3 py-3.5 first:pt-1">
                  <span
                    className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center bg-[#C7F36B]/15 text-[#C7F36B]"
                    aria-hidden="true"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xs font-bold text-[#F6F4EF]">{item.title}</p>
                      <span className="font-mono-tabular shrink-0 text-[11px] text-[#C7F36B]">
                        {formatUnlockedTimestamp(item.unlockedAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#F6F4EF]/62">{item.criteria}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );

  const renderImpactTimeline = () => (
    <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#C7F36B]">Impact Timeline</p>
          <h3 className="font-display mt-0.5 text-lg font-extrabold text-[#F6F4EF]">
            Chronological Student Activity Record
          </h3>
          <p className="mt-1 text-xs text-[#F6F4EF]/62">
            Every registration, completed learning task, community contribution, tracked build, and saved opportunity recorded in your local INTERACTUP workspace.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#F6F4EF]/45"
            aria-hidden="true"
          />
          <input
            type="search"
            value={timelineSearch}
            onChange={(e) => setTimelineSearch(e.target.value)}
            placeholder="Filter timeline events..."
            aria-label="Search impact timeline"
            className="h-10 w-full border border-[#F6F4EF]/18 bg-[#0B1220] pr-8 pl-9 text-xs text-[#F6F4EF] placeholder-[#F6F4EF]/40 focus:border-[#C7F36B] focus:outline-none"
          />
          {timelineSearch && (
            <button
              type="button"
              onClick={() => setTimelineSearch('')}
              aria-label="Clear timeline search"
              className="absolute top-1/2 right-2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center text-[#F6F4EF]/55 hover:text-[#C7F36B] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Strip */}
      <div
        className="mt-4 flex flex-wrap items-center gap-2 border-y border-[#F6F4EF]/10 py-3.5"
        role="tablist"
        aria-label="Filter impact timeline by category"
      >
        {TIMELINE_CATEGORIES.map((cat) => {
          const active = timelineCategory === cat;
          const count =
            cat === 'All'
              ? impact.timeline.length
              : impact.timeline.filter((i) => i.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTimelineCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#375CFF] text-[#F6F4EF]'
                  : 'border border-[#F6F4EF]/15 bg-[#0B1220] text-[#F6F4EF]/75 hover:border-[#C7F36B]'
              }`}
            >
              {cat} <span className="font-mono-tabular opacity-80">({count})</span>
            </button>
          );
        })}
      </div>

      {filteredTimeline.length === 0 ? (
        <div className="mt-5 border border-dashed border-[#F6F4EF]/16 bg-[#0B1220] p-10 text-center">
          <Clock className="mx-auto h-6 w-6 text-[#F6F4EF]/40" />
          <p className="mt-3 text-sm font-bold text-[#F6F4EF]">
            No matching activities recorded yet
          </p>
          <p className="mt-1 text-xs text-[#F6F4EF]/60">
            {timelineCategory === 'All'
              ? 'Explore opportunities, register for events, or complete learning tasks to populate your chronological timeline.'
              : `No ${timelineCategory.toLowerCase()} activities match your current filter.`}
          </p>
        </div>
      ) : (
        <ol className="mt-5 space-y-3">
          {filteredTimeline.map((entry) => (
            <li
              key={entry.id}
              className="flex flex-col gap-2 border border-[#F6F4EF]/10 bg-[#0B1220] p-4 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex items-start gap-3 min-w-0">
                <span
                  className="mt-1 h-2.5 w-2.5 shrink-0"
                  style={{ backgroundColor: entry.accentColor }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold" style={{ color: entry.accentColor }}>
                    {entry.category.toUpperCase()}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#F6F4EF]">{entry.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#F6F4EF]/68">
                    {entry.detail}
                  </p>
                </div>
              </div>

              <span className="font-mono-tabular shrink-0 text-[11px] text-[#F6F4EF]/50 sm:text-right">
                {entry.displayDate}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );

  return (
    <div className="space-y-6">
      {/* Impact Dashboard Header & Sub-View Navigation */}
      <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold">
              <span className="text-[#C7F36B]">INTERACTUP IMPACT DASHBOARD</span>
              <span className="hidden text-[#F6F4EF]/30 sm:inline" aria-hidden="true">·</span>
              <span className="text-[#6FA3FF]">Live Student Workspace Metrics</span>
            </p>
            <h2 className="font-display mt-1 text-xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-2xl">
              Personal Growth & Verified Participation Impact
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#F6F4EF]/70">
              Every figure, badge, chart, and timeline item below is calculated directly from your real actions saved in this browser — zero invented user stats or fabricated milestones.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <div className="border border-[#F6F4EF]/14 bg-[#0B1220] px-4 py-2.5 text-right">
              <p className="text-[11px] text-[#F6F4EF]/55">Badges Earned</p>
              <p className="font-mono-tabular text-xl font-extrabold text-[#C7F36B]">
                {impact.unlockedBadgesCount}/{impact.badges.length}
              </p>
            </div>
            <div className="border border-[#F6F4EF]/14 bg-[#0B1220] px-4 py-2.5 text-right">
              <p className="text-[11px] text-[#F6F4EF]/55">Impact Index</p>
              <p className="font-mono-tabular text-xl font-extrabold text-[#6FA3FF]">
                {impact.overallImpactPercent}%
              </p>
            </div>
          </div>
        </div>

        {/* Section Focus Switcher */}
        <div
          className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#F6F4EF]/10 pt-5"
          role="tablist"
          aria-label="Impact Dashboard views"
        >
          {(
            [
              { id: 'all', label: 'Full Impact View', icon: Activity },
              { id: 'analytics', label: 'Personal Analytics', icon: BarChart3 },
              {
                id: 'achievements',
                label: `Achievements (${impact.unlockedBadgesCount}/${impact.badges.length})`,
                icon: Award,
              },
              {
                id: 'timeline',
                label: `Impact Timeline (${impact.timeline.length})`,
                icon: Target,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeView === tab.id;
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
                    : 'border border-[#F6F4EF]/16 bg-[#0B1220] text-[#F6F4EF]/82 hover:border-[#C7F36B] hover:text-[#C7F36B]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 1. IMPACT OVERVIEW — 5 Live KPI Cards */}
      <section aria-label="Impact Overview metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {overviewCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigateTab(card.targetTab)}
                className="group flex flex-col justify-between border border-[#F6F4EF]/12 bg-[#111B2E] text-left transition-colors hover:border-[#C7F36B]/55 hover:bg-[#142038] cursor-pointer"
              >
                <div
                  className="h-[2px] w-full opacity-85"
                  style={{ backgroundColor: card.accent }}
                  aria-hidden="true"
                />
                <div className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#F6F4EF]/65">{card.label}</span>
                    <Icon
                      className="h-4 w-4 shrink-0"
                      style={{ color: card.accent }}
                      aria-hidden="true"
                    />
                  </div>
                  <p
                    className="font-mono-tabular mt-2.5 text-3xl font-extrabold"
                    style={{ color: card.value > 0 ? card.accent : '#F6F4EF' }}
                  >
                    {card.value}
                  </p>
                  <p className="mt-1.5 text-[11px] leading-snug text-[#F6F4EF]/55">
                    {card.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Focused View */}
      <AnimatePresence mode="wait">
        {activeView === 'all' && (
          <motion.div
            key="impact-all"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <ImpactAnalyticsSection impact={impact} onNavigateTab={onNavigateTab} />
            {renderAchievementSystem()}
            {renderImpactTimeline()}
          </motion.div>
        )}

        {activeView === 'analytics' && (
          <motion.div
            key="impact-analytics"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <ImpactAnalyticsSection impact={impact} onNavigateTab={onNavigateTab} />
          </motion.div>
        )}

        {activeView === 'achievements' && (
          <motion.div
            key="impact-achievements"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {renderAchievementSystem()}
          </motion.div>
        )}

        {activeView === 'timeline' && (
          <motion.div
            key="impact-timeline"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {renderImpactTimeline()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
