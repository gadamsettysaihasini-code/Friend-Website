import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, CheckCircle2, TrendingUp } from 'lucide-react';
import type { ComputedImpactDashboard } from '../../utils/impactMetrics';
import type { DashboardTabId } from './StudentDashboard';

interface ImpactAnalyticsSectionProps {
  impact: ComputedImpactDashboard;
  onNavigateTab: (tab: DashboardTabId) => void;
}

export function ImpactAnalyticsSection({
  impact,
  onNavigateTab,
}: ImpactAnalyticsSectionProps) {
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly');
  const activeSeries = timeframe === 'weekly' ? impact.weeklySeries : impact.monthlySeries;

  const totalActionsInRange = activeSeries.reduce((sum, pt) => sum + pt.actions, 0);

  return (
    <div className="space-y-6">
      {/* Row 1: Weekly / Monthly Activity Trend + Participation Pillars */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Weekly & Monthly Activity Chart */}
        <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6 xl:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-[#C7F36B]">
                Personal Activity Trend
              </p>
              <h3 className="font-display mt-0.5 text-base font-bold text-[#F6F4EF]">
                {timeframe === 'weekly'
                  ? 'Weekly Recorded Activity (Last 6 Weeks)'
                  : 'Monthly Recorded Activity (Last 4 Months)'}
              </h3>
              <p className="mt-1 text-xs text-[#F6F4EF]/58">
                Derived strictly from your real timestamped registrations, learning tasks, community posts, and builds ({totalActionsInRange} recorded in window).
              </p>
            </div>

            <div
              className="flex shrink-0 items-center border border-[#F6F4EF]/16 bg-[#0B1220] p-0.5"
              role="tablist"
              aria-label="Activity chart timeframe"
            >
              <button
                type="button"
                role="tab"
                aria-selected={timeframe === 'weekly'}
                onClick={() => setTimeframe('weekly')}
                className={`px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  timeframe === 'weekly'
                    ? 'bg-[#C7F36B] text-[#0B1220]'
                    : 'text-[#F6F4EF]/70 hover:text-[#F6F4EF]'
                }`}
              >
                Weekly
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={timeframe === 'monthly'}
                onClick={() => setTimeframe('monthly')}
                className={`px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  timeframe === 'monthly'
                    ? 'bg-[#375CFF] text-[#F6F4EF]'
                    : 'text-[#F6F4EF]/70 hover:text-[#F6F4EF]'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          <div className="mt-5 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={activeSeries}
                margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="impactTotalFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C7F36B" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#C7F36B" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="impactCommFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#375CFF" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#375CFF" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(246, 244, 239, 0.08)" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'rgba(246, 244, 239, 0.72)', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(246, 244, 239, 0.14)' }}
                />
                <YAxis
                  allowDecimals={false}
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
                <Area
                  type="monotone"
                  dataKey="actions"
                  name="Total Actions"
                  stroke="#C7F36B"
                  strokeWidth={2}
                  fill="url(#impactTotalFill)"
                />
                <Area
                  type="monotone"
                  dataKey="communityAndEvents"
                  name="Events & Community"
                  stroke="#375CFF"
                  strokeWidth={2}
                  fill="url(#impactCommFill)"
                />
                <Area
                  type="monotone"
                  dataKey="learningTasks"
                  name="Learning Tasks"
                  stroke="#FF8066"
                  strokeWidth={1.75}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-[#F6F4EF]/65">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 bg-[#C7F36B]" aria-hidden="true" />
              Total Actions
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 bg-[#375CFF]" aria-hidden="true" />
              Events & Community
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 bg-[#FF8066]" aria-hidden="true" />
              Learning Tasks
            </span>
          </div>
        </section>

        {/* Participation Trends across 5 Pillars */}
        <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6 xl:col-span-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#6FA3FF]">Participation Trends</p>
              <h3 className="font-display mt-0.5 text-base font-bold text-[#F6F4EF]">
                Engagement by INTERACTUP Pillar
              </h3>
              <p className="mt-1 text-xs text-[#F6F4EF]/58">
                Active in{' '}
                <strong className="font-mono-tabular text-[#C7F36B]">
                  {impact.activePillarsCount}/5
                </strong>{' '}
                student growth pillars.
              </p>
            </div>
            <TrendingUp className="h-4 w-4 shrink-0 text-[#375CFF]" aria-hidden="true" />
          </div>

          <div className="mt-5 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={impact.participationData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(246, 244, 239, 0.08)" />
                <XAxis
                  dataKey="pillar"
                  tick={{ fill: 'rgba(246, 244, 239, 0.72)', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(246, 244, 239, 0.14)' }}
                />
                <YAxis
                  allowDecimals={false}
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
                <Bar dataKey="count" name="Recorded Activities" radius={[2, 2, 0, 0]}>
                  {impact.participationData.map((entry) => (
                    <Cell key={entry.pillar} fill={entry.accent} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 text-[11px] text-[#F6F4EF]/52">
            Pillars showing 0 reflect areas you have not logged yet in this local workspace.
          </p>
        </section>
      </div>

      {/* Row 2: Skill Development Progress Chart + Learning Milestones */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6 xl:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#C7F36B]">
                Skill Development Progress
              </p>
              <h3 className="font-display mt-0.5 text-base font-bold text-[#F6F4EF]">
                Core Tracks & Career Readiness Domains (%)
              </h3>
              <p className="mt-1 text-xs text-[#F6F4EF]/58">
                Combines your logged skill practice sessions with AI Skill Intelligence domain scores.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('progress')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6FA3FF] hover:text-[#C7F36B] cursor-pointer"
            >
              <span>Log Sessions</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-5 h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={impact.skillProgressData}
                layout="vertical"
                margin={{ top: 4, right: 18, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(246, 244, 239, 0.08)" />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: 'rgba(246, 244, 239, 0.55)', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(246, 244, 239, 0.14)' }}
                />
                <YAxis
                  type="category"
                  dataKey="shortName"
                  width={126}
                  tick={{ fill: '#F6F4EF', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(246, 244, 239, 0.14)' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1220',
                    border: '1px solid rgba(246, 244, 239, 0.2)',
                    color: '#F6F4EF',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value ?? 0}%`, 'Completion / Readiness']}
                />
                <Bar dataKey="progressPercent" name="Progress %" radius={[0, 2, 2, 0]}>
                  {impact.skillProgressData.map((entry, idx) => (
                    <Cell
                      key={`${entry.name}-${idx}`}
                      fill={entry.source === 'AI Career Domain' ? '#375CFF' : '#C7F36B'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Learning Milestones Panel */}
        <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6 xl:col-span-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#FF8066]">Learning Milestones</p>
              <h3 className="font-display mt-0.5 text-base font-bold text-[#F6F4EF]">
                Active Growth Targets
              </h3>
            </div>
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C7F36B]" aria-hidden="true" />
          </div>

          <div className="mt-4 space-y-3.5">
            {impact.milestoneCards.slice(0, 4).map((ms) => (
              <div
                key={ms.id}
                className="border border-[#F6F4EF]/10 bg-[#0B1220] p-3.5"
              >
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <p className="font-bold text-[#F6F4EF]">{ms.title}</p>
                  <span
                    className="font-mono-tabular shrink-0 font-bold"
                    style={{ color: ms.completed ? '#C7F36B' : '#6FA3FF' }}
                  >
                    {ms.current}/{ms.target} ({ms.percent}%)
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full bg-[#111B2E]">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${ms.percent}%`,
                      backgroundColor: ms.accentColor,
                    }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px]">
                  <span className="text-[#F6F4EF]/52">{ms.pillar}</span>
                  <button
                    type="button"
                    onClick={() => onNavigateTab(ms.targetTab)}
                    className="font-semibold text-[#C7F36B] hover:underline cursor-pointer"
                  >
                    {ms.nextStepLabel} →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
