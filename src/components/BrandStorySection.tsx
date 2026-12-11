import { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ASSETS, BRAND_STORY_ACTS } from '../data/interactupData';
import { EditorialImage } from './EditorialImage';

interface BrandStorySectionProps {
  onJumpToCircle: () => void;
}

const ACT_QUOTES = [
  '“Real growth starts when you stop rehearsing who you think rooms want you to be—and start speaking honestly with peers who listen.”',
  '“Stage confidence is rarely born in silence; it is built ten minutes at a time inside rooms where everyone wants you to land your point.”',
  '“The distance between college theory and real leadership shrinks the moment you frame a problem and defend your thinking live.”',
];

export function BrandStorySection({ onJumpToCircle }: BrandStorySectionProps) {
  const [activeActIndex, setActiveActIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const imageShiftY = useTransform(scrollYProgress, [0, 1], [-18, 18]);

  const currentAct = BRAND_STORY_ACTS[activeActIndex];

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveActIndex((idx + 1) % BRAND_STORY_ACTS.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveActIndex((idx - 1 + BRAND_STORY_ACTS.length) % BRAND_STORY_ACTS.length);
    }
  };

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative w-full max-w-full overflow-x-clip border-b border-[#0B1220]/12 bg-[#F6F4EF] py-20 text-[#0B1220] sm:py-28 lg:py-36"
    >
      <div className="swiss-grid-light pointer-events-none absolute inset-0 opacity-65" aria-hidden="true" />

      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-14">
        {/* Editorial Chapter Header with Oversized Serif-Italic Contrast */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 gap-6 border-b border-[#0B1220]/14 pb-10 lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3">
              <span className="font-editorial italic text-2xl font-semibold text-[#375CFF]">01</span>
              <span className="h-px w-8 bg-[#0B1220]/25" aria-hidden="true" />
              <p className="font-mono-tabular text-xs font-semibold tracking-widest text-[#0B1220]/65 uppercase">
                The Brand Story
              </p>
            </div>
            <h2 className="font-display mt-4 max-w-3xl text-balance text-3xl font-extrabold leading-[1.02] tracking-[-0.035em] text-[#0B1220] sm:text-5xl lg:text-[3.5rem]">
              Beyond connections. Built for the rooms that{' '}
              <span className="font-editorial italic font-semibold text-[#375CFF]">
                actually change you.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <p className="text-sm leading-relaxed text-[#0B1220]/70 lg:ml-auto lg:max-w-sm">
              InteractUp exists because academic transcripts rarely build vocal conviction, emotional clarity, or peers who challenge you honestly.
            </p>
          </div>
        </motion.div>

        {/* Asymmetric 12-column interactive story spread */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:mt-20 lg:grid-cols-12 lg:items-start">
          {/* Left 5 columns: Layered Editorial Portrait + Offset Documentary Inset */}
          <div className="min-w-0 lg:col-span-5">
            <motion.div style={{ y: imageShiftY }} className="relative pb-6 pr-0 sm:pb-12 sm:pr-8">
              <div
                data-cursor="STAGE FLOOR"
                className="group border border-[#0B1220] bg-[#0B1220] p-3 text-[#F6F4EF]"
              >
                <div className="mb-2.5 flex items-center justify-between font-mono-tabular text-[10px] tracking-wider text-[#F6F4EF]/60">
                  <span>FIG. 02 / SPEAKING SANCTUARY</span>
                  <span className="text-[#C7F36B]">35MM ARCHIVE</span>
                </div>
                <EditorialImage
                  src={ASSETS.storyStage}
                  alt="A poised young South Asian speaker holding a microphone on an intimate contemporary stage under dramatic warm spotlight"
                  aspectClassName="aspect-[3/4]"
                  className="group-hover:[&_img]:scale-[1.03]"
                  fallbackTitle="SPEAKING PRESENCE"
                />
              </div>

              {/* Overlapping editorial secondary amphitheater crop */}
              <div className="mt-4 border-2 border-[#0B1220] bg-[#F6F4EF] p-2 sm:absolute sm:right-0 sm:bottom-0 sm:mt-0 sm:w-52 sm:shadow-xl">
                <EditorialImage
                  src={ASSETS.indianYouthSpeaking}
                  alt="Young Indian student leaders conversing intently in a warm concrete amphitheater circle"
                  aspectClassName="aspect-square"
                  fallbackTitle="PEER CIRCLE"
                />
                <p className="mt-1.5 font-mono-tabular text-[10px] font-semibold text-[#0B1220]/70">
                  EVENING PEER DIALOGUE · 10–12 SEATS
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right 7 columns: Interactive 3-Act Manifesto + High-Contrast Serif Pull Quote */}
          <div className="flex min-w-0 flex-col justify-between lg:col-span-7 lg:pl-8">
            {/* Chapter Selector Tabs */}
            <div
              role="tablist"
              aria-label="InteractUp brand story chapters"
              className="grid grid-cols-1 gap-2.5 border-b border-[#0B1220]/14 pb-6 sm:grid-cols-3"
            >
              {BRAND_STORY_ACTS.map((act, idx) => {
                const isActive = idx === activeActIndex;
                return (
                  <button
                    key={act.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setActiveActIndex(idx)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`flex flex-col items-start border px-4 py-4 text-left transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'border-[#0B1220] bg-[#0B1220] text-[#F6F4EF]'
                        : 'border-[#0B1220]/15 bg-white/75 text-[#0B1220]/75 hover:border-[#0B1220] hover:text-[#0B1220]'
                    }`}
                  >
                    <span
                      className="font-mono-tabular text-[11px] font-semibold"
                      style={{
                        color: isActive
                          ? act.accentColor === '#375CFF'
                            ? '#C7F36B'
                            : act.accentColor
                          : '#375CFF',
                      }}
                    >
                      Act {act.index}
                    </span>
                    <span className="mt-1.5 text-sm font-bold leading-snug">
                      {act.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Chapter Narrative */}
            <div className="min-h-[260px] py-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentAct.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="flex items-center gap-3 text-xs font-mono-tabular text-[#0B1220]/55">
                    <span className="font-semibold text-[#375CFF]">CHAPTER {currentAct.index}</span>
                    <span aria-hidden="true">/</span>
                    <span>{currentAct.label.toUpperCase()}</span>
                  </div>

                  <h3 className="font-display mt-4 text-balance text-2xl font-extrabold leading-tight tracking-[-0.025em] text-[#0B1220] sm:text-4xl">
                    {currentAct.headline}
                  </h3>

                  <p className="mt-5 max-w-2xl text-base leading-[1.8] text-[#0B1220]/78 sm:text-lg">
                    {currentAct.body}
                  </p>

                  <p className="mt-5 inline-block border-b-2 border-[#C7F36B] pb-0.5 text-sm font-semibold text-[#0B1220]">
                    {currentAct.detail}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* High-Contrast Fraunces Editorial Pull Quote */}
            <div className="border-y border-[#0B1220]/18 bg-[#EAE6DC]/45 px-6 py-8 sm:px-8">
              <AnimatePresence mode="wait">
                <motion.blockquote
                  key={activeActIndex}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="font-editorial italic text-xl font-normal leading-snug tracking-tight text-[#0B1220] sm:text-2xl lg:text-[1.7rem]"
                >
                  {ACT_QUOTES[activeActIndex]}
                </motion.blockquote>
              </AnimatePresence>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#0B1220]/12 pt-4">
                <span className="font-mono-tabular text-[11px] text-[#0B1220]/55">
                  INTERACTUP MANIFESTO · DISCOVER. CONNECT. CREATE IMPACT.
                </span>
                <button
                  type="button"
                  onClick={onJumpToCircle}
                  data-cursor="MATCH"
                  className="group inline-flex shrink-0 whitespace-nowrap items-center gap-2 text-sm font-bold text-[#375CFF] transition-colors hover:text-[#0B1220] cursor-pointer"
                >
                  <span>Match with your circle</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
