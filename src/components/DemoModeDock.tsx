import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Compass,
  LayoutDashboard,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  DEMO_PERSONA_PRESETS,
  type DemoPersonaPreset,
} from '../data/demoPresets';

interface DemoModeDockProps {
  activePresetId: string | null;
  hasMemberProfile?: boolean;
  onOpenDashboard?: () => void;
  onSelectPreset: (preset: DemoPersonaPreset) => void;
  onResetDemo: () => void;
  onJumpToSection: (sectionId: string) => void;
}

const JUDGE_TOUR_STOPS = [
  { id: 'impact-journey', step: '01', label: 'Impact Journey' },
  { id: 'opportunities', step: '02', label: 'Match Engine' },
  { id: 'events', step: '03', label: 'Events RSVP' },
  { id: 'studio', step: '04', label: 'Studio Work' },
  { id: 'community', step: '05', label: 'Community' },
];

export function DemoModeDock({
  activePresetId,
  hasMemberProfile = false,
  onOpenDashboard,
  onSelectPreset,
  onResetDemo,
  onJumpToSection,
}: DemoModeDockProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const activePreset =
    DEMO_PERSONA_PRESETS.find((preset) => preset.id === activePresetId) ?? null;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const handleLoadPersona = (preset: DemoPersonaPreset) => {
    onSelectPreset(preset);
    setFeedbackMessage(
      `Loaded demo persona: ${preset.name} — roadmap, Match Engine, RSVP, Studio artifact, and circles updated.`
    );
  };

  const handleReset = () => {
    onResetDemo();
    setFeedbackMessage('Cleared all local demo data and restored default platform state.');
  };

  const handleJump = (sectionId: string) => {
    setIsOpen(false);
    onJumpToSection(sectionId);
  };

  return (
    <>
      {/* Compact Swiss Editorial Bottom-Left Trigger */}
      <div className="fixed bottom-4 left-4 z-40 sm:bottom-5 sm:left-5">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className="group inline-flex items-center gap-2.5 border border-[#C7F36B]/45 bg-[#0B1220]/95 px-3.5 py-2.5 font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F6F4EF] shadow-[0_14px_34px_rgba(11,18,32,0.45)] backdrop-blur-md transition-all hover:border-[#C7F36B] hover:bg-[#0B1220] hover:text-[#C7F36B]"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#C7F36B]" />
          <span>{activePreset ? `Demo · ${activePreset.shortLabel}` : 'Demo Mode'}</span>
        </button>
      </div>

      {/* Accessible Judge Demo Mode Dialog */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-end justify-start bg-[#0B1220]/70 p-4 backdrop-blur-sm sm:items-center sm:justify-center sm:p-6"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="demo-mode-title"
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#F6F4EF]/20 bg-[#0B1220] p-6 text-[#F6F4EF] shadow-[0_28px_70px_rgba(0,0,0,0.65)] sm:p-8"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 border-b border-[#F6F4EF]/15 pb-5">
                <div>
                  <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#C7F36B]">
                    Hackathon Evaluation Sandbox
                  </span>
                  <h2
                    id="demo-mode-title"
                    className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#F6F4EF] sm:text-3xl"
                  >
                    Judge Demo Mode
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#F6F4EF]/75">
                    Explore every interactive workflow without creating an account. Selecting a
                    persona seeds clearly marked <strong className="text-[#F6F4EF]">demonstration data</strong>{' '}
                    in local browser storage across Impact Journey, Match Engine, Events, Studio,
                    and Community.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Judge Demo Mode"
                  className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#F6F4EF]/20 text-[#F6F4EF]/80 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Feedback Banner */}
              {feedbackMessage && (
                <div
                  role="status"
                  className="mt-5 flex items-start gap-2.5 border border-[#C7F36B]/40 bg-[#C7F36B]/10 px-4 py-3 text-xs leading-relaxed text-[#C7F36B]"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{feedbackMessage}</span>
                </div>
              )}

              {/* Persona Selector */}
              <div className="mt-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#F6F4EF]/65">
                    1 · Load Sample Student Persona (Demo Data)
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#F6F4EF]/45">
                    Stored in localStorage
                  </span>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {DEMO_PERSONA_PRESETS.map((preset) => {
                    const isActive = activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleLoadPersona(preset)}
                        aria-pressed={isActive}
                        className={`flex flex-col justify-between border p-4 text-left transition-all ${
                          isActive
                            ? 'border-[#C7F36B] bg-[#C7F36B]/12'
                            : 'border-[#F6F4EF]/15 bg-[#121D33]/75 hover:border-[#F6F4EF]/45 hover:bg-[#16233D]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="font-mono text-[10px] font-semibold tracking-[0.16em] uppercase"
                              style={{ color: preset.accent }}
                            >
                              {isActive ? 'Active Persona' : 'Sample Profile'}
                            </span>
                            {isActive && <Check className="h-3.5 w-3.5 text-[#C7F36B]" />}
                          </div>
                          <p className="mt-2 font-display text-lg font-bold text-[#F6F4EF]">
                            {preset.name}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-[#F6F4EF]/60">
                            {preset.profile.campus}
                          </p>
                          <p className="mt-2.5 text-xs leading-relaxed text-[#F6F4EF]/75">
                            {preset.tagline}
                          </p>
                        </div>

                        <div className="mt-4 border-t border-[#F6F4EF]/10 pt-3 font-mono text-[10px] tracking-[0.1em] uppercase text-[#F6F4EF]/60">
                          Seeds: Roadmap · 2 Roles · 1 RSVP · 1 Studio Project
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Judge Walkthrough Jumps */}
              <div className="mt-6 border-t border-[#F6F4EF]/15 pt-5">
                <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase text-[#F6F4EF]/65">
                  <Compass className="h-3.5 w-3.5 text-[#C7F36B]" />
                  <span>2 · Jump Directly to Key Features</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {JUDGE_TOUR_STOPS.map((stop) => (
                    <button
                      key={stop.id}
                      type="button"
                      onClick={() => handleJump(stop.id)}
                      className="inline-flex items-center gap-1.5 border border-[#F6F4EF]/20 bg-[#121D33]/80 px-3 py-2 font-mono text-[11px] tracking-[0.1em] uppercase text-[#F6F4EF] transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B]"
                    >
                      <span className="text-[#C7F36B]">{stop.step}</span>
                      <span>{stop.label}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Footer Controls */}
              <div className="mt-6 flex flex-col gap-3 border-t border-[#F6F4EF]/15 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-2 border border-[#FF8066]/45 bg-[#FF8066]/10 px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[#FF8066] transition-colors hover:border-[#FF8066] hover:bg-[#FF8066]/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset / Clear Demo Data</span>
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  {hasMemberProfile && onOpenDashboard && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        onOpenDashboard();
                      }}
                      className="inline-flex items-center justify-center gap-2 border border-[#375CFF] bg-[#375CFF] px-4 py-2.5 font-mono text-[11px] font-bold tracking-[0.14em] uppercase text-[#F6F4EF] transition-colors hover:bg-[#2547D8] cursor-pointer"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5" />
                      <span>Open Student Dashboard</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="inline-flex items-center justify-center bg-[#C7F36B] px-5 py-2.5 font-mono text-[11px] font-bold tracking-[0.14em] uppercase text-[#0B1220] transition-colors hover:bg-[#d8fa8c] cursor-pointer"
                  >
                    Continue Exploring
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
