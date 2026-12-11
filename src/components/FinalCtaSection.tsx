import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

interface FinalCtaSectionProps {
  onOpenJoinModal: () => void;
  onExploreJourney?: () => void;
}

export function FinalCtaSection({
  onOpenJoinModal,
  onExploreJourney,
}: FinalCtaSectionProps) {
  return (
    <section className="relative w-full max-w-full overflow-x-clip border-t border-[#F6F4EF]/14 bg-[#375CFF] py-24 text-[#F6F4EF] sm:py-32 lg:py-36">
      <div className="swiss-grid-dark pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      {/* Bold Lime architectural corner accent stripe */}
      <div className="pointer-events-none absolute top-0 right-0 h-2 w-1/3 bg-[#C7F36B]" aria-hidden="true" />

      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end"
        >
          <div className="min-w-0 lg:col-span-9">
            <p className="font-mono-tabular text-xs font-semibold tracking-widest text-[#C7F36B] uppercase">
              INTERACTUP — BEYOND CONNECTIONS
            </p>

            <h2 className="font-display mt-5 break-words text-[clamp(2rem,7.2vw,3.4rem)] font-extrabold leading-[0.96] tracking-[-0.038em] text-[#F6F4EF] sm:text-[clamp(2.8rem,5.2vw,4.9rem)]">
              YOUR NEXT OPPORTUNITY STARTS WITH{' '}
              <span className="font-editorial italic font-semibold text-[#C7F36B]">
                one connection.
              </span>
            </h2>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#F6F4EF]/88 sm:text-lg">
              Step into a curated 10–12 member Connect Circle, take your first live speaking floor, or join the next STRAT-X sprint.
            </p>

            <div className="mt-10 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={onOpenJoinModal}
                data-cursor="JOIN NOW"
                className="group inline-flex min-h-[54px] w-full shrink-0 items-center justify-center gap-3 bg-[#0B1220] px-7 py-4 text-sm font-bold tracking-wide text-[#F6F4EF] uppercase transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#C7F36B] hover:text-[#0B1220] sm:w-auto sm:px-8 cursor-pointer"
              >
                <span>Join InteractUp Community</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>

              {onExploreJourney && (
                <button
                  type="button"
                  onClick={onExploreJourney}
                  className="inline-flex min-h-[54px] w-full shrink-0 items-center justify-center gap-2 border border-[#F6F4EF]/50 bg-transparent px-6 py-4 text-sm font-semibold text-[#F6F4EF] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F6F4EF] hover:bg-[#F6F4EF] hover:text-[#0B1220] sm:w-auto sm:px-7 cursor-pointer"
                >
                  <span>Build Your Impact Journey</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" />
                </button>
              )}
            </div>
          </div>

          <div className="min-w-0 border-t border-[#F6F4EF]/25 pt-6 lg:col-span-3 lg:border-t-0 lg:border-l lg:pl-8">
            <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#C7F36B]">
              Official Coordination
            </p>
            <p className="mt-2 font-display text-lg font-bold text-[#F6F4EF]">
              Discover. Connect. Create Impact.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#F6F4EF]/78">
              Open to college students, MBA & CA aspirants, and early-career builders across India.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
