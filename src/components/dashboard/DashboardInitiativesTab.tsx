import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import {
  DASHBOARD_INITIATIVES,
  type DashboardInitiative,
} from '../../data/dashboardData';

interface DashboardInitiativesTabProps {
  joinedInitiativeIds: string[];
  onToggleJoinInitiative: (initiativeId: string, initiativeTitle: string) => void;
}

export function DashboardInitiativesTab({
  joinedInitiativeIds,
  onToggleJoinInitiative,
}: DashboardInitiativesTabProps) {
  const [exploring, setExploring] = useState<DashboardInitiative | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#F6F4EF]/12 bg-[#111B2E] px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-[#F6F4EF]">
            Student-Led Initiatives & Cohorts
          </p>
          <p className="mt-0.5 text-xs text-[#F6F4EF]/58">
            Explore peer circles, speaking rooms, and collaborative build pods · Demo workspace
          </p>
        </div>
        <span className="font-mono-tabular text-xs font-semibold text-[#C7F36B]">
          {joinedInitiativeIds.length} of {DASHBOARD_INITIATIVES.length} joined
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {DASHBOARD_INITIATIVES.map((init) => {
          const isJoined = joinedInitiativeIds.includes(init.id);
          return (
            <article
              key={init.id}
              className="flex flex-col justify-between border border-[#F6F4EF]/12 bg-[#111B2E] p-6 transition-colors hover:border-[#F6F4EF]/28"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono-tabular text-[#F6F4EF]/52">
                    {init.code} · {init.focus}
                  </span>
                  {isJoined && (
                    <span className="font-semibold text-[#C7F36B]">Joined</span>
                  )}
                </div>

                <h3 className="font-display mt-3 text-xl font-bold text-[#F6F4EF]">
                  {init.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[#F6F4EF]/75">
                  {init.description}
                </p>

                <p className="mt-4 border-t border-[#F6F4EF]/10 pt-3.5 text-xs text-[#F6F4EF]/60">
                  {init.cadence} · {init.format}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#F6F4EF]/10 pt-4">
                <button
                  type="button"
                  onClick={() => setExploring(init)}
                  className="inline-flex items-center gap-1.5 border border-[#F6F4EF]/20 px-4 py-2 text-xs font-semibold text-[#F6F4EF] transition-colors hover:border-[#375CFF] hover:text-[#C7F36B] whitespace-nowrap cursor-pointer"
                >
                  <span>Explore</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleJoinInitiative(init.id, init.title)}
                  aria-pressed={isJoined}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    isJoined
                      ? 'border border-[#C7F36B]/55 bg-[#C7F36B]/14 text-[#C7F36B] hover:border-[#FF8066] hover:text-[#FF8066]'
                      : 'bg-[#C7F36B] text-[#0B1220] hover:bg-[#375CFF] hover:text-[#F6F4EF]'
                  }`}
                >
                  {isJoined && <Check className="h-3.5 w-3.5" />}
                  <span>{isJoined ? 'Joined Initiative' : 'Join Initiative'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Explore Initiative Detail Modal */}
      <AnimatePresence>
        {exploring && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExploring(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#060A14]/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dash-init-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto border border-[#F6F4EF]/18 bg-[#0B1220] p-6 text-[#F6F4EF] sm:p-7"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#F6F4EF]/12 pb-4">
                <div>
                  <p className="font-mono-tabular text-xs text-[#C7F36B]">
                    {exploring.code} · {exploring.focus}
                  </p>
                  <h3
                    id="dash-init-modal-title"
                    className="font-display mt-1.5 text-2xl font-bold text-[#F6F4EF]"
                  >
                    {exploring.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setExploring(null)}
                  aria-label="Close initiative details"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#F6F4EF]/18 text-[#F6F4EF]/80 hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-4">
                <p className="text-sm leading-relaxed text-[#F6F4EF]/80">
                  {exploring.description}
                </p>

                <p className="text-xs text-[#F6F4EF]/60">
                  Cadence: <strong className="text-[#F6F4EF]">{exploring.cadence}</strong> · Format:{' '}
                  <strong className="text-[#F6F4EF]">{exploring.format}</strong>
                </p>

                <div className="border-t border-[#F6F4EF]/10 pt-4">
                  <p className="text-xs font-semibold text-[#C7F36B]">What Members Build</p>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#F6F4EF]/80">
                    {exploring.outcomes.map((outcome) => (
                      <li key={outcome} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C7F36B]" />
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#F6F4EF]/12 pt-4">
                <button
                  type="button"
                  onClick={() => setExploring(null)}
                  className="border border-[#F6F4EF]/20 px-4 py-2 text-xs font-semibold text-[#F6F4EF]/80 hover:text-[#F6F4EF] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => onToggleJoinInitiative(exploring.id, exploring.title)}
                  className="inline-flex items-center gap-1.5 bg-[#C7F36B] px-5 py-2 text-xs font-bold text-[#0B1220] hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                >
                  {joinedInitiativeIds.includes(exploring.id) ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Joined</span>
                    </>
                  ) : (
                    <span>Join Initiative</span>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
