import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Check, RotateCcw } from 'lucide-react';
import { SKILL_JOURNEY_TRACKS } from '../data/interactupData';
import { storageService } from '../services/storageService';

interface SkillJourneySectionProps {
  onSendMilestoneToBuilder: (milestoneTitle: string, trackName: string) => void;
}

export function SkillJourneySection({ onSendMilestoneToBuilder }: SkillJourneySectionProps) {
  const [activeTrackId, setActiveTrackId] = useState(SKILL_JOURNEY_TRACKS[0].id);

  // Interactive completion map initialized from storageService over sample demo defaults
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const track of SKILL_JOURNEY_TRACKS) {
      for (const m of track.milestones) {
        initial[m.id] = m.defaultCompleted;
      }
    }
    const saved = storageService.getSkillProgress();
    return saved ? { ...initial, ...saved } : initial;
  });

  useEffect(() => {
    storageService.saveSkillProgress(completedMap);
  }, [completedMap]);

  const activeTrack =
    SKILL_JOURNEY_TRACKS.find((t) => t.id === activeTrackId) ?? SKILL_JOURNEY_TRACKS[0];

  const stats = useMemo(() => {
    const totalMilestones = activeTrack.milestones.length;
    const completedMilestones = activeTrack.milestones.filter((m) => completedMap[m.id]);
    const completedCount = completedMilestones.length;
    const totalXp = activeTrack.milestones.reduce((acc, m) => acc + m.xp, 0);
    const earnedXp = completedMilestones.reduce((acc, m) => acc + m.xp, 0);
    const pct = totalMilestones > 0 ? Math.round((completedCount / totalMilestones) * 100) : 0;
    const latestCompleted = completedMilestones[completedMilestones.length - 1] ?? activeTrack.milestones[0];
    return { totalMilestones, completedCount, totalXp, earnedXp, pct, latestCompleted };
  }, [activeTrack, completedMap]);

  const toggleMilestone = (id: string) => {
    setCompletedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetDemoTrack = () => {
    setCompletedMap((prev) => {
      const next = { ...prev };
      for (const m of activeTrack.milestones) {
        next[m.id] = m.defaultCompleted;
      }
      return next;
    });
  };

  // SVG Ring Math
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (stats.pct / 100) * circumference;

  return (
    <section
      id="skill-journey"
      className="w-full max-w-full overflow-x-clip border-b border-[#0B1220]/12 bg-[#F6F4EF] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-14">
        {/* Header with explicit demonstration data notice */}
        <div className="grid grid-cols-1 gap-6 border-b border-[#0B1220]/14 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3">
              <span className="font-editorial italic text-2xl font-semibold text-[#375CFF]">07</span>
              <span className="h-px w-8 bg-[#0B1220]/25" aria-hidden="true" />
              <p className="font-mono-tabular text-xs font-semibold tracking-widest text-[#0B1220]/65 uppercase">
                Skill Journey · Interactive Demo
              </p>
            </div>
            <h2 className="font-display mt-4 text-balance text-3xl font-extrabold leading-[1.02] tracking-[-0.035em] text-[#0B1220] sm:text-5xl lg:text-[3.5rem]">
              Watch consistency turn into{' '}
              <span className="font-editorial italic font-semibold text-[#375CFF]">
                credentials.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <p className="text-xs leading-relaxed text-[#0B1220]/70 lg:ml-auto lg:max-w-sm">
              <strong className="font-semibold text-[#0B1220]">Demonstration Data Notice:</strong>{' '}
              The progress rings, XP totals, and badges below use illustrative sample member records. Click any milestone to simulate progression live.
            </p>
          </div>
        </div>

        {/* Track Selector Bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Sample Skill Journey Tracks"
            className="flex flex-wrap items-center gap-1.5"
          >
            {SKILL_JOURNEY_TRACKS.map((track) => {
              const isSelected = track.id === activeTrack.id;
              return (
                <button
                  key={track.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setActiveTrackId(track.id)}
                  className={`shrink-0 whitespace-nowrap px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B1220] text-[#F6F4EF]'
                      : 'border border-[#0B1220]/15 bg-white text-[#0B1220]/75 hover:border-[#0B1220]'
                  }`}
                >
                  {track.name}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={resetDemoTrack}
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#0B1220]/65 transition-colors hover:text-[#0B1220] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Sample Data</span>
          </button>
        </div>

        {/* Main Studio Grid */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 4 columns: Progress Visualization Ring + Sample Profile Summary */}
          <div className="flex min-w-0 flex-col justify-between border border-[#0B1220]/15 bg-[#0B1220] p-6 text-[#F6F4EF] sm:p-8 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#C7F36B]">
                <span>DEMO PROFILE</span>
                <span>SAMPLE DATA</span>
              </div>

              <p className="font-display mt-3 text-xl font-bold tracking-tight">
                {activeTrack.name}
              </p>
              <p className="mt-1 text-xs text-[#F6F4EF]/65">{activeTrack.personaLabel}</p>

              {/* Radial SVG Progress Meter */}
              <div className="my-8 flex flex-wrap items-center gap-6">
                <div className="relative h-36 w-36 shrink-0">
                  <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke="rgba(246, 244, 239, 0.14)"
                      strokeWidth="9"
                    />
                    <motion.circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke={activeTrack.accentColor}
                      strokeWidth="9"
                      strokeLinecap="butt"
                      strokeDasharray={circumference}
                      initial={false}
                      animate={{ strokeDashoffset }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display font-mono-tabular text-3xl font-bold text-[#F6F4EF]">
                      {stats.pct}%
                    </span>
                    <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#F6F4EF]/55">
                      Complete
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="font-mono-tabular block text-[11px] uppercase text-[#F6F4EF]/50">
                      Milestones
                    </span>
                    <span className="font-mono-tabular text-lg font-semibold text-[#F6F4EF]">
                      {stats.completedCount} / {stats.totalMilestones}
                    </span>
                  </div>
                  <div>
                    <span className="font-mono-tabular block text-[11px] uppercase text-[#F6F4EF]/50">
                      Sample Track XP
                    </span>
                    <span className="font-mono-tabular text-lg font-semibold text-[#C7F36B]">
                      {stats.earnedXp} / {stats.totalXp}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#F6F4EF]/75">{activeTrack.summary}</p>

              {/* Live Milestone Trajectory Chart (Sample Data) */}
              <div className="mt-6 border-t border-[#F6F4EF]/14 pt-5">
                <div className="flex items-center justify-between font-mono-tabular text-[10px] uppercase tracking-wider text-[#F6F4EF]/50">
                  <span>Milestone Trajectory</span>
                  <span>{stats.completedCount} Active Steps</span>
                </div>
                <div className="mt-3 grid grid-cols-5 items-end gap-2 h-14">
                  {activeTrack.milestones.map((m, idx) => {
                    const done = !!completedMap[m.id];
                    const heightPct = Math.round(((idx + 1) / activeTrack.milestones.length) * 100);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleMilestone(m.id)}
                        title={`Toggle ${m.title}`}
                        className="group flex h-full flex-col justify-end gap-1.5 cursor-pointer"
                      >
                        <div className="relative flex w-full flex-1 items-end bg-[#F6F4EF]/8">
                          <motion.div
                            initial={false}
                            animate={{
                              scaleY: done ? heightPct / 100 : 0.16,
                              backgroundColor: done ? activeTrack.accentColor : 'rgba(246, 244, 239, 0.2)',
                            }}
                            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                            className="h-full w-full origin-bottom"
                          />
                        </div>
                        <span className="font-mono-tabular text-center text-[9px] text-[#F6F4EF]/55 group-hover:text-[#F6F4EF]">
                          S0{idx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bridge to Portfolio Builder */}
            <div className="mt-8 border-t border-[#F6F4EF]/14 pt-6">
              <button
                type="button"
                onClick={() =>
                  onSendMilestoneToBuilder(stats.latestCompleted.title, activeTrack.name)
                }
                className="flex w-full items-center justify-between bg-[#375CFF] px-4 py-3 text-xs font-semibold text-[#F6F4EF] transition-colors hover:bg-[#C7F36B] hover:text-[#0B1220] cursor-pointer"
              >
                <span>Draft LinkedIn Post From Milestone</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>

          {/* Right 8 columns: Interactive Milestone Checklist + Geometric Badges */}
          <div className="flex min-w-0 flex-col justify-between gap-8 lg:col-span-8">
            {/* Interactive Milestones */}
            <div className="border border-[#0B1220]/15 bg-white">
              <div className="flex items-center justify-between border-b border-[#0B1220]/12 px-6 py-4">
                <span className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#0B1220]">
                  Interactive Milestones (Click to Toggle)
                </span>
                <span className="font-mono-tabular text-xs text-[#0B1220]/55">
                  Demo Progression
                </span>
              </div>

              <div className="divide-y divide-[#0B1220]/10">
                {activeTrack.milestones.map((m) => {
                  const done = !!completedMap[m.id];
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleMilestone(m.id)}
                      aria-pressed={done}
                      className="flex w-full items-start justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-[#F6F4EF] cursor-pointer"
                    >
                      <div className="flex items-start gap-4">
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border transition-colors ${
                            done
                              ? 'border-[#375CFF] bg-[#375CFF] text-[#F6F4EF]'
                              : 'border-[#0B1220]/25 bg-white text-transparent'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono-tabular font-semibold text-[#375CFF]">
                              {m.phase}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular text-[#0B1220]/55">
                              {done ? 'Completed' : 'Upcoming'}
                            </span>
                          </div>
                          <p
                            className={`font-display mt-0.5 text-base font-bold tracking-tight ${
                              done ? 'text-[#0B1220]' : 'text-[#0B1220]/70'
                            }`}
                          >
                            {m.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#0B1220]/65">
                            {m.description}
                          </p>
                        </div>
                      </div>

                      <span className="font-mono-tabular shrink-0 text-xs font-semibold text-[#0B1220]/60">
                        +{m.xp} XP
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Geometric Swiss Badges Strip */}
            <div>
              <div className="mb-3 flex items-center justify-between text-xs">
                <span className="font-mono-tabular font-semibold uppercase tracking-wider text-[#0B1220]">
                  Milestone Insignias (Sample Badges)
                </span>
                <span className="font-mono-tabular text-[#0B1220]/55">
                  {stats.completedCount} Unlocked
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                {activeTrack.milestones.map((m, i) => {
                  const unlocked = !!completedMap[m.id];
                  return (
                    <div
                      key={m.badgeCode}
                      className={`flex flex-col justify-between border p-4 transition-colors ${
                        unlocked
                          ? 'border-[#0B1220] bg-[#EAE6DC]/75 text-[#0B1220]'
                          : 'border-[#0B1220]/12 bg-white/60 text-[#0B1220]/45'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular text-[10px] font-semibold">
                          {m.badgeCode}
                        </span>
                        {/* Custom geometric Swiss insignia mark */}
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                          <rect
                            x="2"
                            y="2"
                            width="16"
                            height="16"
                            stroke="currentColor"
                            strokeWidth="1.25"
                            fill={unlocked ? activeTrack.accentColor : 'none'}
                            fillOpacity={unlocked ? 0.28 : 0}
                          />
                          {i % 2 === 0 ? (
                            <circle cx="10" cy="10" r="4" fill={unlocked ? '#0B1220' : 'currentColor'} />
                          ) : (
                            <path
                              d="M10 5L15 10L10 15L5 10Z"
                              fill={unlocked ? '#0B1220' : 'currentColor'}
                            />
                          )}
                        </svg>
                      </div>
                      <div className="mt-4">
                        <p className="font-display text-sm font-bold leading-tight">
                          {m.badgeTitle}
                        </p>
                        <p className="font-mono-tabular mt-1 text-[10px] uppercase">
                          {unlocked ? 'Unlocked' : 'Locked'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
