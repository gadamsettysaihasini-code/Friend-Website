import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import {
  IMPACT_ARCHITECTURE_VIEWS,
  VERIFIED_IMPACT_PILLARS,
} from '../data/interactupData';

const FLYWHEEL_STAGES = [
  {
    id: 'discover',
    num: '01',
    label: 'Discover',
    color: '#375CFF',
    title: 'Find rooms beyond your immediate campus bubble.',
    body: 'Students enter through open speaking arenas, national strategy briefs on Unstop, or campus chapter invitations—meeting peers from diverse colleges and disciplines.',
  },
  {
    id: 'connect',
    num: '02',
    label: 'Connect',
    color: '#C7F36B',
    title: 'Build genuine trust inside 10–12 member Connect Circles.',
    body: 'Instead of transactional networking cards, small-group circles create lasting emotional safety, accountability, and cross-campus friendships.',
  },
  {
    id: 'practice',
    num: '03',
    label: 'Practice',
    color: '#FF8066',
    title: 'Turn hesitation into executive composure through live reps.',
    body: 'Weekend debates, impromptu speaking floors, and 48-hour STRAT-X case sprints sharpen voice, structured thinking, and calm delivery under pressure.',
  },
  {
    id: 'impact',
    num: '04',
    label: 'Create Impact',
    color: '#F6F4EF',
    title: 'Step up as a facilitator, chapter host, and confident builder.',
    body: 'Members articulate their journey clearly on LinkedIn, mentor incoming peers, and host new campus rooms—compounding community impact organically.',
  },
];

function AnimatedCounter({
  target,
  prefix = '',
  suffix = '',
}: {
  target: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayValue(target);
      return;
    }

    let rafId = 0;
    const duration = 900;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {prefix}
      {displayValue}
      {suffix}
    </span>
  );
}

interface ImpactStorySectionProps {
  onOpenJoinModal?: () => void;
}

export function ImpactStorySection({ onOpenJoinModal }: ImpactStorySectionProps) {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [activeViewId, setActiveViewId] = useState(IMPACT_ARCHITECTURE_VIEWS[0].id);

  const currentStage = FLYWHEEL_STAGES[activeStageIdx];
  const currentView =
    IMPACT_ARCHITECTURE_VIEWS.find((v) => v.id === activeViewId) ?? IMPACT_ARCHITECTURE_VIEWS[0];

  return (
    <section
      id="impact"
      className="relative w-full max-w-full overflow-x-clip border-b border-[#F6F4EF]/12 bg-[#0B1220] py-20 text-[#F6F4EF] sm:py-28 lg:py-36"
    >
      <div className="swiss-grid-dark pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />

      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-14">
        {/* Editorial Header */}
        <div className="grid grid-cols-1 gap-6 border-b border-[#F6F4EF]/14 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-8">
            <div className="flex items-center gap-3">
              <span className="font-editorial italic text-2xl font-semibold text-[#C7F36B]">09</span>
              <span className="h-px w-8 bg-[#F6F4EF]/25" aria-hidden="true" />
              <p className="font-mono-tabular text-xs font-semibold tracking-widest text-[#F6F4EF]/65 uppercase">
                Impact Dashboard & Architecture
              </p>
            </div>
            <h2 className="font-display mt-4 text-balance text-3xl font-extrabold leading-[1.02] tracking-[-0.035em] text-[#F6F4EF] sm:text-5xl lg:text-[3.5rem]">
              Engineered for depth,{' '}
              <span className="font-editorial italic font-semibold text-[#C7F36B]">
                not vanity numbers.
              </span>
            </h2>
          </div>
          <div className="min-w-0 lg:col-span-4 lg:text-right">
            <p className="text-sm leading-relaxed tracking-[0.01em] text-[#F6F4EF]/70 lg:ml-auto lg:max-w-sm">
              Zero inflated headlines or fabricated partner badges. Every counter below reflects InteractUp’s documented room specifications and peer-led NGO model.
            </p>
          </div>
        </div>

        {/* Animated Scroll-Triggered Structural Counters Strip */}
        <div className="mt-12 grid grid-cols-1 divide-y divide-[#F6F4EF]/14 border border-[#F6F4EF]/16 bg-[#141D30]/75 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {VERIFIED_IMPACT_PILLARS.map((pillar, i) => (
            <motion.div
              key={pillar.index}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.45, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="group flex min-w-0 flex-col justify-between p-6 transition-colors hover:bg-[#141D30] sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs font-semibold" style={{ color: pillar.accent }}>
                    {pillar.index}
                  </span>
                  <span
                    className="h-1.5 w-8"
                    style={{ backgroundColor: pillar.accent }}
                    aria-hidden="true"
                  />
                </div>
                <p className="font-display font-mono-tabular mt-6 text-4xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-5xl">
                  <AnimatedCounter
                    target={pillar.targetNumber}
                    prefix={pillar.prefix}
                    suffix={pillar.suffix}
                  />
                </p>
                <p
                  className="mt-2 font-mono-tabular text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: pillar.accent === '#F6F4EF' ? '#C7F36B' : pillar.accent }}
                >
                  {pillar.unit}
                </p>
              </div>
              <div className="mt-8 border-t border-[#F6F4EF]/12 pt-4">
                <h3 className="font-display text-lg font-bold tracking-tight text-[#F6F4EF]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed tracking-[0.01em] text-[#F6F4EF]/72">
                  {pillar.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Interactive Visual Architecture Dashboard + Animated Orbital Flywheel */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 6 Columns: Interactive Design Blueprint Telemetry Bars */}
          <div className="flex min-w-0 flex-col justify-between border border-[#F6F4EF]/16 bg-[#141D30]/70 p-6 sm:p-8 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F6F4EF]/12 pb-5">
                <span className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#C7F36B] uppercase">
                  Design Blueprint Visualizer
                </span>
                <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Impact architecture views">
                  {IMPACT_ARCHITECTURE_VIEWS.map((view) => {
                    const active = view.id === activeViewId;
                    return (
                      <button
                        key={view.id}
                        role="tab"
                        type="button"
                        aria-selected={active}
                        onClick={() => setActiveViewId(view.id)}
                        className={`px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#375CFF] text-[#F6F4EF]'
                            : 'border border-[#F6F4EF]/18 text-[#F6F4EF]/70 hover:border-[#F6F4EF] hover:text-[#F6F4EF]'
                        }`}
                      >
                        {view.tabLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentView.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-6"
                >
                  <h3 className="font-display text-xl font-bold tracking-tight text-[#F6F4EF] sm:text-2xl">
                    {currentView.headline}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#F6F4EF]/68 sm:text-sm">
                    {currentView.caption}
                  </p>

                  <div className="mt-7 space-y-5">
                    {currentView.bars.map((bar, idx) => (
                      <div key={bar.label}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#F6F4EF]">{bar.label}</span>
                          <span className="font-mono-tabular text-[11px] text-[#F6F4EF]/65">
                            {bar.detail}
                          </span>
                        </div>
                        <div className="mt-2 h-2.5 w-full overflow-hidden bg-[#0B1220]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${bar.pct}%` }}
                            transition={{
                              duration: 0.6,
                              delay: idx * 0.08,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="h-full"
                            style={{ backgroundColor: bar.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-8 border-t border-[#F6F4EF]/12 pt-4 text-[11px] text-[#F6F4EF]/52">
              Visual proportions reflect InteractUp’s documented curriculum & room design principles.
            </div>
          </div>

          {/* Right 6 Columns: Interactive 4-Stage Orbital Flywheel Storytelling */}
          <div className="flex min-w-0 flex-col justify-between border border-[#F6F4EF]/16 bg-[#0B1220] p-6 sm:p-8 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#C7F36B] uppercase">
                  The InteractUp Flywheel · Click a Stage
                </p>
                <span className="font-mono-tabular text-[11px] text-[#F6F4EF]/50">
                  STAGE {currentStage.num} / 04
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
                {/* Architectural Geometric SVG Flywheel */}
                <div className="flex items-center justify-center sm:col-span-5">
                  <svg
                    viewBox="0 0 320 320"
                    className="h-56 w-56 sm:h-60 sm:w-60"
                    role="img"
                    aria-label="InteractUp community impact cycle: Discover, Connect, Practice, Create Impact"
                  >
                    <circle
                      cx="160"
                      cy="160"
                      r="122"
                      fill="none"
                      stroke="rgba(246, 244, 239, 0.16)"
                      strokeWidth="1.25"
                      strokeDasharray="4 6"
                    />
                    <motion.circle
                      cx="160"
                      cy="160"
                      r="122"
                      fill="none"
                      stroke={currentStage.color}
                      strokeWidth="2.75"
                      strokeDasharray={2 * Math.PI * 122}
                      initial={false}
                      animate={{
                        strokeDashoffset:
                          2 * Math.PI * 122 * (1 - (activeStageIdx + 1) / FLYWHEEL_STAGES.length),
                      }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      transform="rotate(-90 160 160)"
                    />
                    <circle
                      cx="160"
                      cy="160"
                      r="72"
                      fill="none"
                      stroke="rgba(246, 244, 239, 0.12)"
                      strokeWidth="1"
                    />
                    <line x1="160" y1="24" x2="160" y2="296" stroke="rgba(246, 244, 239, 0.08)" strokeWidth="1" />
                    <line x1="24" y1="160" x2="296" y2="160" stroke="rgba(246, 244, 239, 0.08)" strokeWidth="1" />

                    {/* Center core */}
                    <circle cx="160" cy="160" r="42" fill="#141D30" stroke="#C7F36B" strokeWidth="1.5" />
                    <text
                      x="160"
                      y="156"
                      textAnchor="middle"
                      fill="#F6F4EF"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      INTERACTUP
                    </text>
                    <text
                      x="160"
                      y="172"
                      textAnchor="middle"
                      fill="#C7F36B"
                      fontSize="9"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      STAGE {currentStage.num}
                    </text>

                    {[
                      { idx: 0, cx: 160, cy: 38, label: 'Stage 01: Discover' },
                      { idx: 1, cx: 282, cy: 160, label: 'Stage 02: Connect' },
                      { idx: 2, cx: 160, cy: 282, label: 'Stage 03: Practice' },
                      { idx: 3, cx: 38, cy: 160, label: 'Stage 04: Create Impact' },
                    ].map((node) => {
                      const isActive = activeStageIdx === node.idx;
                      const stage = FLYWHEEL_STAGES[node.idx];
                      return (
                        <g
                          key={node.label}
                          role="button"
                          tabIndex={0}
                          aria-label={node.label}
                          aria-pressed={isActive}
                          onClick={() => setActiveStageIdx(node.idx)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setActiveStageIdx(node.idx);
                            }
                          }}
                          className="cursor-pointer outline-none"
                        >
                          <circle
                            cx={node.cx}
                            cy={node.cy}
                            r={isActive ? 22 : 16}
                            fill={isActive ? stage.color : '#141D30'}
                            stroke={stage.color}
                            strokeWidth="1.75"
                            className="transition-all duration-200"
                          />
                          <text
                            x={node.cx}
                            y={node.cy + 4}
                            textAnchor="middle"
                            fill={
                              isActive && (stage.color === '#C7F36B' || stage.color === '#F6F4EF')
                                ? '#0B1220'
                                : '#F6F4EF'
                            }
                            fontSize="10"
                            fontWeight="700"
                            fontFamily="IBM Plex Mono, monospace"
                          >
                            {stage.num}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Stage Selector & Animated Narrative */}
                <div className="min-w-0 sm:col-span-7">
                  <div className="flex flex-wrap gap-1.5">
                    {FLYWHEEL_STAGES.map((stage, idx) => {
                      const active = idx === activeStageIdx;
                      return (
                        <button
                          key={stage.id}
                          type="button"
                          onClick={() => setActiveStageIdx(idx)}
                          className={`shrink-0 whitespace-nowrap px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#C7F36B] text-[#0B1220]'
                              : 'border border-[#F6F4EF]/20 text-[#F6F4EF]/75 hover:border-[#F6F4EF]'
                          }`}
                        >
                          {stage.num}. {stage.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-5 min-h-[130px]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentStage.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22 }}
                      >
                        <h3 className="font-display text-xl font-bold tracking-tight text-[#F6F4EF] sm:text-2xl">
                          {currentStage.title}
                        </h3>
                        <p className="mt-2.5 text-xs leading-relaxed tracking-[0.01em] text-[#F6F4EF]/78 sm:text-sm">
                          {currentStage.body}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#F6F4EF]/14 pt-4 text-xs text-[#F6F4EF]/55">
              <span>Verified peer-led youth community model.</span>
              {onOpenJoinModal && (
                <button
                  type="button"
                  onClick={onOpenJoinModal}
                  className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#C7F36B] hover:underline cursor-pointer"
                >
                  <span>Join INTERACTUP Community</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
