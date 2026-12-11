import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check, X } from 'lucide-react';
import {
  ASSETS,
  INITIATIVES,
  type Initiative,
  type InitiativeFilterCategory,
} from '../data/interactupData';
import { EditorialImage } from './EditorialImage';

interface InitiativesSectionProps {
  highlightedId: string | null;
  onApplyTrack: (trackTitle: string) => void;
  onJumpToPortfolio: () => void;
  onNavigateSection: (sectionId: string) => void;
}

const FILTER_CATEGORIES: InitiativeFilterCategory[] = [
  'All',
  'Peer Circles',
  'Public Speaking',
  'Strategy & Cases',
  'Career & Branding',
];

export function InitiativesSection({
  highlightedId,
  onApplyTrack,
  onJumpToPortfolio,
  onNavigateSection,
}: InitiativesSectionProps) {
  const [selectedInitiative, setSelectedInitiative] = useState<Initiative | null>(null);
  const [activeFilter, setActiveFilter] = useState<InitiativeFilterCategory>('All');

  // If hero jump highlights an initiative while filtered out, auto-reset to All
  useEffect(() => {
    if (highlightedId) {
      setActiveFilter('All');
    }
  }, [highlightedId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedInitiative(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!selectedInitiative) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [selectedInitiative]);

  const filteredInitiatives = useMemo(() => {
    if (activeFilter === 'All') return INITIATIVES;
    return INITIATIVES.filter((item) => item.filterKey === activeFilter);
  }, [activeFilter]);

  const [circleInit, speakingInit, stratInit, careerInit] = INITIATIVES;

  return (
    <section
      id="initiatives"
      className="relative w-full max-w-full overflow-x-clip border-b border-[#0B1220]/12 bg-[#0B1220] py-20 text-[#F6F4EF] sm:py-28 lg:py-36"
    >
      <div className="swiss-grid-dark pointer-events-none absolute inset-0 opacity-35" aria-hidden="true" />

      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-14">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 gap-6 border-b border-[#F6F4EF]/14 pb-10 lg:grid-cols-12 lg:items-end"
        >
          <div className="min-w-0 lg:col-span-8">
            <div className="flex items-center gap-3">
              <span className="font-editorial italic text-2xl font-semibold text-[#C7F36B]">04</span>
              <span className="h-px w-8 bg-[#F6F4EF]/25" aria-hidden="true" />
              <p className="font-mono-tabular text-xs font-semibold tracking-widest text-[#F6F4EF]/65 uppercase">
                Core Initiatives Explorer
              </p>
            </div>
            <h2 className="font-display mt-4 max-w-3xl text-balance text-3xl font-extrabold leading-[1.02] tracking-[-0.035em] text-[#F6F4EF] sm:text-5xl lg:text-[3.5rem]">
              Four distinct rooms.{' '}
              <span className="font-editorial italic font-semibold text-[#C7F36B]">
                One shared trajectory.
              </span>
            </h2>
          </div>
          <div className="min-w-0 lg:col-span-4 lg:text-right">
            <p className="text-sm leading-relaxed tracking-[0.01em] text-[#F6F4EF]/70 lg:ml-auto lg:max-w-sm">
              Filter by discipline to inspect each InteractUp room—crafted around small-group candor, live speaking reps, and applied national strategy.
            </p>
          </div>
        </motion.div>

        {/* Interactive Initiative Category Filter Bar + Index Quick Jump */}
        <div className="mt-8 flex flex-col gap-4 border-b border-[#F6F4EF]/12 pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter InteractUp initiatives by track"
            className="flex flex-wrap items-center gap-2"
          >
            {FILTER_CATEGORIES.map((cat) => {
              const isActive = activeFilter === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(cat)}
                  className={`relative shrink-0 whitespace-nowrap px-4 py-2 text-xs font-bold tracking-wide transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#0B1220]'
                      : 'border border-[#F6F4EF]/18 bg-[#141D30]/60 text-[#F6F4EF]/75 hover:border-[#C7F36B]/70 hover:text-[#F6F4EF]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="initiative-filter-bg"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-[#C7F36B]"
                    />
                  )}
                  <span className="relative z-10">{cat === 'All' ? 'All Rooms (04)' : cat}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono-tabular text-[11px] text-[#F6F4EF]/55">
            <span>VIEWING {String(filteredInitiatives.length).padStart(2, '0')} OF 04</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigateSection('find-your-circle')}
              className="inline-flex items-center gap-1.5 font-semibold text-[#C7F36B] transition-colors hover:text-[#F6F4EF] cursor-pointer"
            >
              <span>Not sure where to start? Take Matcher</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Non-repetitive Editorial Composition (All View) OR Deep Focused Editorial Spread (Filtered View) */}
        <AnimatePresence mode="wait">
          {activeFilter !== 'All' ? (
            <motion.div
              key={activeFilter}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 space-y-8"
            >
              {filteredInitiatives.map((init) => (
                <article
                  key={init.id}
                  id={`initiative-${init.id}`}
                  className="grid grid-cols-1 items-stretch border border-[#C7F36B]/55 bg-[#141D30] text-[#F6F4EF] lg:grid-cols-12"
                >
                  <div className="min-w-0 overflow-hidden lg:col-span-6">
                    <EditorialImage
                      src={init.image ?? ASSETS.indianYouthLeadership}
                      alt={init.imageAlt ?? init.title}
                      aspectClassName="aspect-[16/10] lg:h-full lg:aspect-auto"
                      fallbackTitle={init.title}
                    />
                  </div>
                  <div className="flex min-w-0 flex-col justify-between p-6 sm:p-10 lg:col-span-6">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3 font-mono-tabular text-xs">
                        <span className="font-semibold text-[#C7F36B]">
                          {init.index} · {init.category}
                        </span>
                        <span className="text-[#F6F4EF]/60">{init.cadence}</span>
                      </div>

                      <h3 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-4xl">
                        {init.title}
                      </h3>
                      <p className="font-editorial italic mt-3 text-lg leading-snug text-[#F6F4EF]/85">
                        {init.subtitle}
                      </p>
                      <p className="mt-4 text-sm leading-relaxed text-[#F6F4EF]/75">
                        {init.description}
                      </p>

                      <div className="mt-6 border-t border-[#F6F4EF]/14 pt-5">
                        <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#C7F36B]">
                          What You Build Here
                        </p>
                        <ul className="mt-3 space-y-2">
                          {init.outcomes.map((outcome) => (
                            <li
                              key={outcome}
                              className="flex items-start gap-2.5 text-xs leading-relaxed text-[#F6F4EF]/82 sm:text-sm"
                            >
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C7F36B]" />
                              <span>{outcome}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#F6F4EF]/14 pt-6">
                      <button
                        type="button"
                        onClick={() => onApplyTrack(init.title)}
                        className="inline-flex shrink-0 items-center gap-2 bg-[#C7F36B] px-5 py-3 text-xs font-bold tracking-wide text-[#0B1220] uppercase transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                      >
                        <span>Join {init.title}</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigateSection(init.relatedSectionId)}
                        className="inline-flex shrink-0 items-center gap-2 border border-[#F6F4EF]/30 px-5 py-3 text-xs font-semibold text-[#F6F4EF] transition-colors hover:border-[#F6F4EF] hover:bg-[#F6F4EF] hover:text-[#0B1220] cursor-pointer"
                      >
                        <span>{init.relatedSectionLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveFilter('All')}
                        className="ml-auto text-xs font-medium text-[#F6F4EF]/60 underline underline-offset-4 hover:text-[#C7F36B] cursor-pointer"
                      >
                        View all 4 rooms
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="all-rooms"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="mt-12 space-y-8 lg:mt-14"
            >
              {/* INITIATIVE 01: Wide Asymmetric Editorial Spread on Warm Cream Contrast */}
              <motion.article
                id={`initiative-${circleInit.id}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className={`group grid grid-cols-1 items-stretch border bg-[#F6F4EF] text-[#0B1220] transition-colors duration-200 lg:grid-cols-12 ${
                  highlightedId === circleInit.id
                    ? 'border-[#C7F36B] ring-2 ring-[#C7F36B]'
                    : 'border-[#F6F4EF]/15'
                }`}
              >
                <div
                  onClick={() => setSelectedInitiative(circleInit)}
                  data-cursor="INSPECT"
                  className="min-w-0 cursor-pointer overflow-hidden lg:col-span-7"
                >
                  <EditorialImage
                    src={ASSETS.indianYouthLeadership}
                    alt="Three young Indian university leaders collaborating energetically over sketches in a sunlit studio courtyard"
                    aspectClassName="aspect-[16/10] lg:h-full lg:aspect-auto"
                    className="group-hover:[&_img]:scale-[1.035]"
                    fallbackTitle={circleInit.title}
                  />
                </div>
                <div className="flex min-w-0 flex-col justify-between p-6 sm:p-10 lg:col-span-5">
                  <div>
                    <div className="flex items-center justify-between gap-4 text-xs text-[#0B1220]/60">
                      <span className="font-mono-tabular font-semibold text-[#375CFF]">
                        {circleInit.index} · {circleInit.category}
                      </span>
                      <span className="font-mono-tabular shrink-0">{circleInit.cadence}</span>
                    </div>
                    <h3 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-[#0B1220] sm:text-4xl">
                      {circleInit.title}
                    </h3>
                    <p className="font-editorial italic mt-3 text-lg leading-snug text-[#0B1220]/85">
                      {circleInit.subtitle}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-[#0B1220]/70">
                      {circleInit.description}
                    </p>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#0B1220]/12 pt-5">
                    <button
                      type="button"
                      onClick={() => onNavigateSection(circleInit.relatedSectionId)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#375CFF] underline decoration-[#375CFF]/40 underline-offset-4 transition-colors hover:text-[#0B1220] cursor-pointer"
                    >
                      <span>{circleInit.relatedSectionLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedInitiative(circleInit)}
                        className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 border border-[#0B1220]/25 px-4 py-2.5 text-xs font-bold tracking-wide text-[#0B1220] uppercase transition-colors hover:border-[#0B1220] cursor-pointer"
                      >
                        <span>Inspect Format</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onApplyTrack(circleInit.title)}
                        data-cursor="REGISTER"
                        className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 bg-[#0B1220] px-4 py-2.5 text-xs font-bold tracking-wide text-[#F6F4EF] uppercase transition-colors hover:bg-[#375CFF] cursor-pointer"
                      >
                        <span>Register</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>

              {/* ROW 2: Asymmetric 5 / 7 Split — Coral-Trimmed Speaking Sanctuary + Electric Blue STRAT-X */}
              <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
                {/* INITIATIVE 02: Vertical Editorial Portrait Spread */}
                <motion.article
                  id={`initiative-${speakingInit.id}`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className={`group flex min-w-0 flex-col justify-between border bg-[#141D30] text-[#F6F4EF] transition-all duration-200 hover:-translate-y-0.5 lg:col-span-5 ${
                    highlightedId === speakingInit.id
                      ? 'border-[#C7F36B] ring-2 ring-[#C7F36B]'
                      : 'border-[#F6F4EF]/15 hover:border-[#FF8066]'
                  }`}
                >
                  <div className="p-6 pb-5 sm:p-8 sm:pb-6">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-mono-tabular font-semibold text-[#FF8066]">
                        {speakingInit.index} · {speakingInit.category}
                      </span>
                      <span className="font-mono-tabular text-[#F6F4EF]/55">{speakingInit.cadence}</span>
                    </div>
                    <h3 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-3xl">
                      {speakingInit.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#F6F4EF]/72">
                      {speakingInit.subtitle}
                    </p>
                  </div>

                  <div
                    onClick={() => setSelectedInitiative(speakingInit)}
                    data-cursor="CURRICULUM"
                    className="cursor-pointer px-6 sm:px-8"
                  >
                    <EditorialImage
                      src={ASSETS.indianYouthSpeaking}
                      alt="A charismatic young Indian student leader addressing an attentive circle of peers in an evening architectural amphitheater"
                      aspectClassName="aspect-[4/3]"
                      className="group-hover:[&_img]:scale-[1.035]"
                      fallbackTitle={speakingInit.title}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 p-6 pt-5 sm:px-8">
                    <button
                      type="button"
                      onClick={() => setSelectedInitiative(speakingInit)}
                      className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 text-xs font-bold text-[#FF8066] underline decoration-[#FF8066] decoration-2 underline-offset-4 transition-colors hover:text-[#C7F36B] hover:decoration-[#C7F36B] cursor-pointer"
                    >
                      <span>View Curriculum</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onApplyTrack(speakingInit.title)}
                      data-cursor="REGISTER"
                      className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 bg-[#FF8066] px-4 py-2 text-xs font-bold tracking-wide text-[#0B1220] uppercase transition-colors hover:bg-[#C7F36B] cursor-pointer"
                    >
                      <span>Join Track</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.article>

                {/* INITIATIVE 03: Bold Electric Blue Feature Spread */}
                <motion.article
                  id={`initiative-${stratInit.id}`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className={`group flex min-w-0 flex-col justify-between border bg-[#375CFF] text-[#F6F4EF] transition-all duration-200 hover:-translate-y-0.5 lg:col-span-7 ${
                    highlightedId === stratInit.id
                      ? 'border-[#C7F36B] ring-2 ring-[#C7F36B]'
                      : 'border-[#375CFF]'
                  }`}
                >
                  <div
                    onClick={() => setSelectedInitiative(stratInit)}
                    data-cursor="STRAT-X"
                    className="cursor-pointer overflow-hidden p-3 pb-0 sm:p-4 sm:pb-0"
                  >
                    <EditorialImage
                      src={ASSETS.indianYouthInnovation}
                      alt="Diverse young Indian strategists and student innovators collaborating over strategy charts and laptops in a sunlit loft"
                      aspectClassName="aspect-[16/9]"
                      className="group-hover:[&_img]:scale-[1.035]"
                      fallbackTitle={stratInit.title}
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-9">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                        <span className="font-mono-tabular font-semibold text-[#C7F36B]">
                          {stratInit.index} · {stratInit.category}
                        </span>
                        <span className="font-mono-tabular text-[#F6F4EF]/75">{stratInit.cadence}</span>
                      </div>
                      <h3 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-4xl">
                        {stratInit.title}
                      </h3>
                      <p className="mt-3 max-w-xl text-sm leading-relaxed tracking-[0.01em] text-[#F6F4EF]/88 sm:text-base">
                        {stratInit.description}
                      </p>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#F6F4EF]/20 pt-5">
                      <button
                        type="button"
                        onClick={() => setSelectedInitiative(stratInit)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F6F4EF]/90 underline decoration-[#C7F36B] underline-offset-4 transition-colors hover:text-[#C7F36B] cursor-pointer"
                      >
                        <span>Inspect Format</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onApplyTrack(stratInit.title)}
                        data-cursor="REGISTER"
                        className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 bg-[#C7F36B] px-5 py-2.5 text-xs font-bold tracking-wide text-[#0B1220] uppercase transition-colors hover:bg-[#0B1220] hover:text-[#F6F4EF] cursor-pointer"
                      >
                        <span>Register STRAT-X</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              </div>

              {/* INITIATIVE 04: Typographic Swiss Architectural Studio Band */}
              <motion.article
                id={`initiative-${careerInit.id}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className={`grid grid-cols-1 gap-8 border bg-[#F6F4EF] p-6 text-[#0B1220] sm:p-10 lg:grid-cols-12 lg:items-center ${
                  highlightedId === careerInit.id
                    ? 'border-[#C7F36B] ring-2 ring-[#C7F36B]'
                    : 'border-[#F6F4EF]/20'
                }`}
              >
                <div className="min-w-0 lg:col-span-5">
                  <span className="font-mono-tabular text-xs font-semibold text-[#375CFF]">
                    {careerInit.index} · {careerInit.category}
                  </span>
                  <h3 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#0B1220] sm:text-4xl">
                    {careerInit.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#0B1220]/72">
                    {careerInit.description}
                  </p>
                </div>

                <div className="grid min-w-0 grid-cols-1 gap-4 border-y border-[#0B1220]/12 py-6 sm:grid-cols-3 lg:col-span-5 lg:border-x lg:border-y-0 lg:px-8 lg:py-2">
                  {careerInit.outcomes.map((outcome, i) => (
                    <div key={outcome}>
                      <span className="font-mono-tabular text-[11px] text-[#0B1220]/45">
                        0{i + 1}
                      </span>
                      <p className="mt-1 text-xs leading-relaxed font-medium text-[#0B1220]/85">
                        {outcome}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex min-w-0 flex-col gap-2.5 lg:col-span-2">
                  <button
                    type="button"
                    onClick={() => onApplyTrack(careerInit.title)}
                    data-cursor="REGISTER"
                    className="inline-flex w-full shrink-0 whitespace-nowrap items-center justify-center gap-2 bg-[#0B1220] px-4 py-3 text-xs font-bold text-[#C7F36B] uppercase transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                  >
                    <span>Join Track</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={onJumpToPortfolio}
                    className="inline-flex w-full shrink-0 whitespace-nowrap items-center justify-center gap-1.5 border border-[#375CFF] px-4 py-2.5 text-xs font-semibold text-[#375CFF] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                  >
                    <span>Open Studio</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedInitiative(careerInit)}
                    className="inline-flex w-full shrink-0 whitespace-nowrap items-center justify-center border border-[#0B1220]/20 px-4 py-2 text-xs font-semibold text-[#0B1220] transition-colors hover:border-[#0B1220] cursor-pointer"
                  >
                    <span>Read Brief</span>
                  </button>
                </div>
              </motion.article>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Accessible Initiative Dossier Modal */}
      <AnimatePresence>
        {selectedInitiative && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1220]/75 p-4 backdrop-blur-sm"
            onClick={() => setSelectedInitiative(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="initiative-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#0B1220]/20 bg-[#F6F4EF] p-6 text-[#0B1220] sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#0B1220]/12 pb-5">
                <div>
                  <p className="font-mono-tabular text-xs font-semibold text-[#375CFF]">
                    INITIATIVE {selectedInitiative.index} · {selectedInitiative.category}
                  </p>
                  <h3
                    id="initiative-modal-title"
                    className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl"
                  >
                    {selectedInitiative.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedInitiative(null)}
                  aria-label="Close initiative details"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#0B1220]/15 text-[#0B1220] transition-colors hover:bg-[#0B1220] hover:text-[#F6F4EF] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 space-y-6">
                <p className="text-base leading-relaxed text-[#0B1220]/85">
                  {selectedInitiative.description}
                </p>

                <dl className="grid grid-cols-1 gap-4 border-y border-[#0B1220]/12 py-5 sm:grid-cols-2">
                  <div>
                    <dt className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#0B1220]/50">
                      Session Format
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#0B1220]">
                      {selectedInitiative.format}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#0B1220]/50">
                      Cadence
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#0B1220]">
                      {selectedInitiative.cadence}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#0B1220]/50">
                      Who It Is Designed For
                    </dt>
                    <dd className="mt-1 text-sm text-[#0B1220]/80">
                      {selectedInitiative.idealFor}
                    </dd>
                  </div>
                </dl>

                <div>
                  <h4 className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#0B1220]/60">
                    What You Build Inside This Track
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {selectedInitiative.outcomes.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-sm text-[#0B1220]/85">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#375CFF]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const targetId = selectedInitiative.relatedSectionId;
                      setSelectedInitiative(null);
                      onNavigateSection(targetId);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#375CFF] underline underline-offset-4 hover:text-[#0B1220] cursor-pointer"
                  >
                    <span>{selectedInitiative.relatedSectionLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedInitiative(null)}
                      className="border border-[#0B1220]/20 px-5 py-2.5 text-sm font-medium text-[#0B1220] transition-colors hover:border-[#0B1220] cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const title = selectedInitiative.title;
                        setSelectedInitiative(null);
                        onApplyTrack(title);
                      }}
                      className="inline-flex items-center gap-2 bg-[#375CFF] px-6 py-2.5 text-sm font-semibold text-[#F6F4EF] transition-colors hover:bg-[#0B1220] cursor-pointer"
                    >
                      <span>Join {selectedInitiative.title}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
