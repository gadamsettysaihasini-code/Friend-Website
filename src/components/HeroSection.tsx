import { useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Compass, Sparkles } from 'lucide-react';
import { HERO_COLLAGE_FRAMES } from '../data/interactupData';
import { EditorialImage } from './EditorialImage';

interface HeroSectionProps {
  onLaunchImpactJourney: () => void;
  onExploreInitiatives: () => void;
  onFindCommunity: () => void;
  onSelectInitiative: (initiativeId: string) => void;
}

const MARQUEE_ITEMS = [
  'BEYOND CONNECTIONS',
  'DISCOVER. CONNECT. CREATE IMPACT.',
  '10–12 PEER CONNECT CIRCLES',
  'SPEAKING SANCTUARIES',
  'STRAT-X NATIONAL SPRINTS',
  'LINKEDIN PORTFOLIO STUDIO',
  'STUDENT-LED YOUTH NGO',
];

const HERO_TRACK_INDEX = [
  { id: 'connect-circles', num: '01', label: 'Connect Circles', note: '10–12 Peer Rings' },
  { id: 'speaking-sanctuaries', num: '02', label: 'Speaking Sanctuaries', note: 'Live Fluency & Debates' },
  { id: 'strat-x-labs', num: '03', label: 'STRAT-X Labs', note: 'National Case Sprints' },
  { id: 'career-branding-studio', num: '04', label: 'Career & Branding', note: 'LinkedIn Portfolio Labs' },
];

export function HeroSection({
  onLaunchImpactJourney,
  onExploreInitiatives,
  onFindCommunity,
  onSelectInitiative,
}: HeroSectionProps) {
  const [activeFrameIdx, setActiveFrameIdx] = useState(0);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const layerFrontX = useSpring(mouseX, { stiffness: 160, damping: 26 });
  const layerFrontY = useSpring(mouseY, { stiffness: 160, damping: 26 });

  const handleCollagePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx * 10);
    mouseY.set(ny * 8);
  };

  const handleCollagePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const primaryFrame = HERO_COLLAGE_FRAMES[activeFrameIdx];
  const secondaryFrame = HERO_COLLAGE_FRAMES[(activeFrameIdx + 1) % HERO_COLLAGE_FRAMES.length];
  const tertiaryFrame = HERO_COLLAGE_FRAMES[(activeFrameIdx + 2) % HERO_COLLAGE_FRAMES.length];

  return (
    <section
      id="top"
      className="relative w-full max-w-full overflow-x-clip bg-[#0B1220] pt-16 text-[#F6F4EF]"
    >
      {/* Swiss Architectural Grid & Strictly Contained Atmospheric Glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="swiss-grid-dark absolute inset-0 opacity-60" />
        <div
          className="absolute -top-24 right-[-8%] h-[520px] w-[520px] rounded-full opacity-25 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(55, 92, 255, 0.72) 0%, rgba(11, 18, 32, 0) 70%)',
          }}
        />
        <div
          className="absolute bottom-24 left-[-6%] h-[360px] w-[360px] rounded-full opacity-15 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 128, 102, 0.65) 0%, rgba(11, 18, 32, 0) 70%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-6 pt-8 pb-12 sm:px-10 sm:pt-10 lg:px-14 lg:pt-12 lg:pb-16">
        {/* Top Magazine Masthead Strip */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-[#F6F4EF]/14 pb-4 text-xs text-[#F6F4EF]/68"
        >
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-mono-tabular font-semibold text-[#C7F36B]">INTERACTUP</span>
            <span aria-hidden="true">/</span>
            <span>Beyond Connections</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline">Pan-India Youth Leadership Collective</span>
          </div>
          <div className="font-mono-tabular hidden items-center gap-3 text-[11px] tracking-widest text-[#F6F4EF]/58 md:flex">
            <span>DISCOVER</span>
            <span aria-hidden="true" className="text-[#375CFF]">/</span>
            <span>CONNECT</span>
            <span aria-hidden="true" className="text-[#FF8066]">/</span>
            <span>CREATE IMPACT</span>
          </div>
        </motion.div>

        {/* Main Unconventional Asymmetric Editorial Poster Composition */}
        <div className="mt-8 grid grid-cols-1 items-center gap-12 lg:mt-11 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* LEFT 7 COLUMNS: Monumental Mixed-Type Sculptural Statement */}
          <div className="flex min-w-0 flex-col justify-between lg:col-span-7">
            <div className="min-w-0">
              <h1 className="font-display text-[clamp(2.35rem,9.2vw,3.45rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-[#F6F4EF] sm:text-[clamp(3.2rem,6.8vw,4.5rem)] lg:text-[clamp(3.25rem,4.9vw,5.4rem)]">
                <motion.span
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-wrap items-center gap-x-4 gap-y-2"
                >
                  <span>MAKE YOUR</span>
                  {/* Inline editorial documentary film-crop embedded inside headline on wide viewports */}
                  <motion.span
                    initial={{ scale: 0.88, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.55, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="hidden h-[0.68em] w-[1.35em] shrink-0 overflow-hidden border border-[#C7F36B]/75 bg-[#141D30] align-middle xl:inline-block"
                  >
                    <img
                      src={secondaryFrame.image}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </motion.span>
                </motion.span>

                <motion.span
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-1 block"
                >
                  NEXT MOVE
                </motion.span>

                <motion.span
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-2 pb-1"
                >
                  <span className="font-editorial italic pr-1.5 font-semibold tracking-[-0.025em] text-[#C7F36B]">
                    matter.
                  </span>
                  <span
                    className="hidden h-[0.11em] w-20 bg-[#375CFF] sm:inline-block lg:w-24"
                    aria-hidden="true"
                  />
                </motion.span>
              </h1>

              {/* Editorial Deck & Live Frame Caption */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="mt-7 grid grid-cols-1 gap-6 border-t border-[#F6F4EF]/14 pt-6 sm:grid-cols-12"
              >
                <div className="min-w-0 sm:col-span-7">
                  <p className="text-base font-medium leading-snug text-[#F6F4EF] sm:text-lg lg:text-xl">
                    Discover opportunities. Build skills. Connect with people. Create impact.
                  </p>
                  <p className="mt-3 max-w-[48ch] text-sm leading-relaxed tracking-[0.01em] text-[#F6F4EF]/72">
                    Built by Indian youth for students and early-career builders trading transactional networking for curated 10–12 peer circles, live speaking floors, and STRAT-X strategy sprints.
                  </p>
                </div>

                {/* Live Active Collage Story Note */}
                <div
                  className="flex min-w-0 flex-col justify-between border border-[#F6F4EF]/14 border-t-2 bg-[#141D30]/85 p-4 transition-colors duration-200 sm:col-span-5"
                  style={{ borderTopColor: primaryFrame.accent }}
                >
                  <div className="flex items-center justify-between gap-2 font-mono-tabular text-[10px] tracking-wider uppercase">
                    <span style={{ color: primaryFrame.accent }}>FRAME {primaryFrame.code}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveFrameIdx((prev) => (prev + 1) % HERO_COLLAGE_FRAMES.length)
                      }
                      className="text-[#F6F4EF]/65 transition-colors hover:text-[#C7F36B] cursor-pointer"
                    >
                      NEXT FRAME →
                    </button>
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={primaryFrame.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22 }}
                      className="mt-2.5"
                    >
                      <p className="font-display text-sm font-bold text-[#F6F4EF]">
                        {primaryFrame.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#F6F4EF]/70">
                        {primaryFrame.caption}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* Signature High-Contrast CTAs + Direct Community Link */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8 flex flex-col gap-4"
              >
                <div className="flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">
                  <button
                    type="button"
                    onClick={onLaunchImpactJourney}
                    data-cursor="ROADMAP"
                    className="group inline-flex min-h-[52px] w-full shrink-0 items-center justify-center gap-3 bg-[#C7F36B] px-7 py-3.5 text-sm font-extrabold tracking-wide text-[#0B1220] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#375CFF] hover:text-[#F6F4EF] sm:w-auto sm:px-8 cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span>Build Your Impact Journey</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>

                  <button
                    type="button"
                    onClick={onExploreInitiatives}
                    data-cursor="EXPLORE"
                    className="group inline-flex min-h-[52px] w-full shrink-0 items-center justify-center gap-3 bg-[#375CFF] px-6 py-3.5 text-sm font-semibold text-[#F6F4EF] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F6F4EF] hover:text-[#0B1220] sm:w-auto sm:px-7 cursor-pointer"
                  >
                    <span>Explore Initiatives</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#F6F4EF]/70">
                  <button
                    type="button"
                    onClick={onFindCommunity}
                    className="group inline-flex items-center gap-2 font-semibold text-[#F6F4EF] underline decoration-[#C7F36B]/70 decoration-2 underline-offset-4 transition-colors hover:text-[#C7F36B] cursor-pointer"
                  >
                    <Compass className="h-3.5 w-3.5 text-[#C7F36B] transition-transform duration-300 group-hover:rotate-45" />
                    <span>Find Your Community & Student Circles</span>
                  </button>
                  <span className="hidden text-[#F6F4EF]/30 sm:inline" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono-tabular text-[11px] text-[#F6F4EF]/55">
                    INTERACTIVE ROADMAP + 5 OPPORTUNITY TRACKS
                  </span>
                </div>
              </motion.div>

              {/* Interactive Collage Story Selector Tabs */}
              <div
                role="tablist"
                aria-label="Highlight youth documentary frames"
                className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs"
              >
                {HERO_COLLAGE_FRAMES.map((frame, idx) => {
                  const active = idx === activeFrameIdx;
                  return (
                    <button
                      key={frame.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setActiveFrameIdx(idx)}
                      className={`group relative inline-flex items-center gap-2 pb-1.5 font-mono-tabular transition-colors cursor-pointer ${
                        active
                          ? 'text-[#C7F36B] font-semibold'
                          : 'text-[#F6F4EF]/52 hover:text-[#F6F4EF]'
                      }`}
                    >
                      <span>{frame.code}</span>
                      <span
                        className={`font-sans text-xs ${
                          active
                            ? 'text-[#F6F4EF] font-semibold'
                            : 'text-[#F6F4EF]/65 group-hover:text-[#F6F4EF]'
                        }`}
                      >
                        {frame.title.split(' ')[0]}
                      </span>
                      {active && (
                        <motion.span
                          layoutId="hero-frame-tab-underline"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C7F36B]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT 5 COLUMNS: Art-Directed Interactive 3-Photo Indian Youth Collage */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onMouseMove={handleCollagePointerMove}
            onMouseLeave={handleCollagePointerLeave}
            className="relative min-w-0 lg:col-span-5"
          >
            {/* Contained Collage Stage with Safe Margin for Rotated Layers */}
            <div className="relative mx-auto w-full max-w-[440px] sm:max-w-[500px] sm:px-6 sm:pt-7 sm:pb-12 lg:px-4">
              {/* Architectural Blueprint Backdrop Frame */}
              <div
                className="pointer-events-none absolute top-10 right-3 hidden h-[74%] w-[80%] border border-[#375CFF]/50 bg-[#141D30]/55 sm:block"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute top-10 right-3 hidden h-3 w-3 bg-[#C7F36B] sm:block"
                aria-hidden="true"
              />

              {/* LAYER 1: Centerpiece Primary Contact-Sheet Portrait */}
              <motion.div
                style={{ x: layerFrontX, y: layerFrontY }}
                className="relative z-20 mx-auto w-full border border-[#F6F4EF]/90 bg-[#F6F4EF] p-2.5 text-[#0B1220] shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:w-[82%] sm:-rotate-[1deg] sm:p-3"
              >
                <div className="mb-2 flex items-center justify-between gap-2 font-mono-tabular text-[10px] font-semibold tracking-wider text-[#0B1220]/70">
                  <span>INTERACTUP / {primaryFrame.code}</span>
                  <span className="text-[#375CFF]">INDIA YOUTH</span>
                </div>
                <div
                  onClick={() => onSelectInitiative(primaryFrame.trackId)}
                  data-cursor="OPEN TRACK"
                  className="group relative cursor-pointer overflow-hidden"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={primaryFrame.id}
                      initial={{ opacity: 0.35, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.35, scale: 0.98 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <EditorialImage
                        src={primaryFrame.image}
                        alt={primaryFrame.alt}
                        aspectClassName="aspect-[4/5] sm:aspect-[3/4]"
                        className="group-hover:[&_img]:scale-[1.04]"
                        fallbackTitle={primaryFrame.title}
                        priority
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="truncate font-display text-xs font-bold text-[#0B1220]">
                    {primaryFrame.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectInitiative(primaryFrame.trackId)}
                    className="inline-flex shrink-0 items-center gap-1 font-mono-tabular text-[10px] font-semibold text-[#375CFF] transition-colors hover:text-[#0B1220] cursor-pointer"
                  >
                    <span>TRACK</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </motion.div>

              {/* LAYER 2: Overlapping Lower-Left Landscape Frame (Electric Blue Trim, sm+) */}
              <motion.button
                type="button"
                onClick={() =>
                  setActiveFrameIdx((activeFrameIdx + 1) % HERO_COLLAGE_FRAMES.length)
                }
                whileHover={{ y: -6, scale: 1.02, rotate: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                data-cursor="SWITCH"
                aria-label={`Focus ${secondaryFrame.title}`}
                className="group absolute bottom-1 left-1 z-30 hidden w-[44%] rotate-[1.8deg] border-2 border-[#375CFF] bg-[#0B1220] p-1.5 text-left shadow-[0_18px_40px_rgba(0,0,0,0.5)] sm:block cursor-pointer"
              >
                <EditorialImage
                  src={secondaryFrame.image}
                  alt={secondaryFrame.alt}
                  aspectClassName="aspect-[4/3]"
                  className="group-hover:[&_img]:scale-[1.06]"
                  fallbackTitle={secondaryFrame.title}
                />
                <div className="mt-1.5 flex items-center justify-between gap-1 px-1 font-mono-tabular text-[10px] text-[#C7F36B]">
                  <span>{secondaryFrame.code}</span>
                  <span className="truncate text-[#F6F4EF]/85">{secondaryFrame.title.split(' ')[0]}</span>
                </div>
              </motion.button>

              {/* LAYER 3: Overlapping Top-Right Square Amphitheater Frame (Coral Trim, sm+) */}
              <motion.button
                type="button"
                onClick={() =>
                  setActiveFrameIdx((activeFrameIdx + 2) % HERO_COLLAGE_FRAMES.length)
                }
                whileHover={{ y: -5, scale: 1.02, rotate: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                data-cursor="SWITCH"
                aria-label={`Focus ${tertiaryFrame.title}`}
                className="group absolute top-0 right-1 z-30 hidden w-[32%] rotate-[2.2deg] border-2 border-[#FF8066] bg-[#0B1220] p-1.5 text-left shadow-[0_18px_40px_rgba(0,0,0,0.5)] sm:block cursor-pointer"
              >
                <EditorialImage
                  src={tertiaryFrame.image}
                  alt={tertiaryFrame.alt}
                  aspectClassName="aspect-square"
                  className="group-hover:[&_img]:scale-[1.06]"
                  fallbackTitle={tertiaryFrame.title}
                />
                <div className="mt-1 flex items-center justify-between px-1 font-mono-tabular text-[10px] text-[#FF8066]">
                  <span>{tertiaryFrame.code}</span>
                  <span className="text-[#F6F4EF]/85">LIVE</span>
                </div>
              </motion.button>

              {/* Floating Rotating Swiss Editorial Compass Seal (sm+) */}
              <div
                className="pointer-events-none absolute right-2 bottom-2 z-30 hidden h-16 w-16 items-center justify-center rounded-full border border-[#C7F36B]/75 bg-[#0B1220]/95 text-[#C7F36B] shadow-lg backdrop-blur-sm sm:flex"
                aria-hidden="true"
              >
                <motion.svg
                  animate={{ rotate: 360 }}
                  transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
                  viewBox="0 0 80 80"
                  className="h-12 w-12"
                >
                  <circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />
                  <path d="M40 12V68M12 40H68" stroke="currentColor" strokeWidth="0.9" opacity="0.45" />
                  <rect x="32" y="32" width="16" height="16" fill="#375CFF" stroke="#C7F36B" strokeWidth="1.25" />
                </motion.svg>
              </div>
            </div>

            {/* Mobile Clean 3-Frame Documentary Filmstrip Selector (<sm) */}
            <div className="mx-auto mt-4 grid w-full max-w-[440px] grid-cols-3 gap-2.5 sm:hidden">
              {HERO_COLLAGE_FRAMES.map((frame, idx) => {
                const isSelected = idx === activeFrameIdx;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => setActiveFrameIdx(idx)}
                    aria-pressed={isSelected}
                    className={`border p-1.5 text-left transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? 'border-[#C7F36B] bg-[#141D30]'
                        : 'border-[#F6F4EF]/18 bg-[#141D30]/40 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <EditorialImage
                      src={frame.image}
                      alt={frame.alt}
                      aspectClassName="aspect-[4/3]"
                      fallbackTitle={frame.code}
                    />
                    <div className="mt-1.5 flex items-center justify-between gap-1">
                      <span className="font-mono-tabular text-[10px] font-semibold text-[#C7F36B]">
                        {frame.code}
                      </span>
                      <span className="truncate text-[10px] text-[#F6F4EF]/75">
                        {frame.title.split(' ')[0]}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Kinetic Lime Green Editorial Ticker Ribbon */}
      <div
        className="relative z-20 w-full max-w-full overflow-hidden border-y border-[#0B1220] bg-[#C7F36B] py-3 text-[#0B1220]"
        aria-label="InteractUp core pillars"
      >
        <div className="animate-editorial-marquee items-center gap-8">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <div key={`${text}-${idx}`} className="flex shrink-0 items-center gap-8">
              <span
                className={
                  idx % 2 === 1
                    ? 'font-editorial italic text-base font-semibold tracking-tight sm:text-lg'
                    : 'font-display text-xs font-extrabold tracking-[0.14em] uppercase sm:text-sm'
                }
              >
                {text}
              </span>
              <span className="text-[#375CFF]" aria-hidden="true">
                /
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Full-width 4-Column Track Index Strip Bridging Hero to Editorial Canvas */}
      <div className="relative z-10 w-full border-b border-[#0B1220]/12 bg-[#F6F4EF] text-[#0B1220]">
        <div className="mx-auto grid w-full max-w-[1380px] grid-cols-1 divide-y divide-[#0B1220]/12 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {HERO_TRACK_INDEX.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectInitiative(item.id)}
              data-cursor="GO TO TRACK"
              className="group flex min-w-0 items-center justify-between gap-4 px-6 py-5 text-left transition-colors duration-200 hover:bg-[#0B1220] hover:text-[#F6F4EF] sm:px-8 cursor-pointer"
            >
              <div className="min-w-0">
                <span className="font-editorial italic text-sm font-semibold text-[#375CFF] group-hover:text-[#C7F36B]">
                  {item.num}.
                </span>
                <p className="font-display mt-0.5 truncate text-base font-bold tracking-tight text-[#0B1220] group-hover:text-[#F6F4EF]">
                  {item.label}
                </p>
                <p className="truncate text-xs text-[#0B1220]/60 group-hover:text-[#F6F4EF]/70">
                  {item.note}
                </p>
              </div>
              <ArrowDownRight className="h-4 w-4 shrink-0 text-[#0B1220]/45 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-[#C7F36B]" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
