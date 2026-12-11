import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, RotateCcw } from 'lucide-react';
import {
  MATCHER_FORMATS,
  MATCHER_GOALS,
  MATCHER_INTERESTS,
} from '../data/interactupData';
import {
  storageService,
  type CircleOnboardingState,
} from '../services/storageService';

interface FindYourCircleSectionProps {
  onApplyRecommendation: (trackName: string) => void;
  onCompleteOnboarding?: (state: CircleOnboardingState) => void;
  onJumpToCommunity?: () => void;
}

interface CircleRecommendation {
  primaryCircle: string;
  secondaryTrack: string;
  firstSession: string;
  cadence: string;
  whyItFits: string;
  actionChecklist: string[];
  accentHex: string;
}

function buildRecommendation(
  interests: string[],
  goal: string,
  format: string
): CircleRecommendation {
  const scores = {
    speaking: 0,
    circles: 0,
    stratx: 0,
    branding: 0,
  };

  if (interests.includes('speaking')) scores.speaking += 3;
  if (interests.includes('wellness')) scores.circles += 3;
  if (interests.includes('strategy')) scores.stratx += 3;
  if (interests.includes('branding')) scores.branding += 3;
  if (interests.includes('leadership')) {
    scores.circles += 1.5;
    scores.stratx += 1.5;
  }

  if (goal === 'stage-confidence') scores.speaking += 3.5;
  if (goal === 'real-network') scores.circles += 3.5;
  if (goal === 'win-cases') scores.stratx += 3.5;
  if (goal === 'career-presence') scores.branding += 3.5;

  if (format === 'live-stage') scores.speaking += 2.5;
  if (format === 'intimate-circle') scores.circles += 2.5;
  if (format === 'team-sprint') scores.stratx += 2.5;
  if (format === 'studio-clinic') scores.branding += 2.5;

  const ranked = (Object.entries(scores) as Array<[keyof typeof scores, number]>).sort(
    (a, b) => b[1] - a[1]
  );
  const topKey = ranked[0][0];
  const secondKey = ranked[1][0];

  const catalog: Record<
    keyof typeof scores,
    {
      name: string;
      session: string;
      cadence: string;
      why: string;
      steps: string[];
      accent: string;
    }
  > = {
    speaking: {
      name: 'Speaking & Fluency Sanctuary',
      session: 'Weekend Fluency Arena: Impromptu & Debate Night',
      cadence: 'Weekly 90-Min Live Speaking Floor',
      why: 'Your focus on vocal presence and live composure points directly to our low-judgment speaking cohorts, where structured peer rubrics turn hesitation into poised delivery.',
      steps: [
        'Join your first 90-second impromptu floor without scripted notes',
        'Pair with a weekly peer listener for pacing and structure notes',
        'Graduate to moderating a weekend debate round in Week 4',
      ],
      accent: '#FF8066',
    },
    circles: {
      name: 'Connect Circle (10–12 Peer Ring)',
      session: 'Connect Circle Open Room: Beyond Small Talk',
      cadence: 'Bi-Weekly Curated Small-Group Dialogue',
      why: 'You prioritize genuine, non-transactional peers and intimate dialogue. Connect Circles cap seating at 10–12 members so trust builds naturally across campuses.',
      steps: [
        'Enter an open seating with zero elevator pitches or title labels',
        'Commit to four bi-weekly sessions with the same peer ring',
        'Optionally train as a Circle Host once you complete your first cycle',
      ],
      accent: '#375CFF',
    },
    stratx: {
      name: 'STRAT-X & Strategy Case Labs',
      session: 'STRAT-X National Strategy Case Sprint',
      cadence: 'Seasonal 48-Hour Sprints + Live Pitch Finale',
      why: 'Your analytical drive and appetite for collaborative sprints align cleanly with STRAT-X—putting structured thinking and executive pitching under realistic time pressure.',
      steps: [
        'Form or get matched into a cross-campus team of 2–4 builders',
        'Synthesize a crisp 6-slide strategy deck during the weekend sprint',
        'Present live and collect direct structural critique for your portfolio',
      ],
      accent: '#C7F36B',
    },
    branding: {
      name: 'Career & Personal Branding Lab',
      session: 'LinkedIn Portfolio Clinic: Write Without Clichés',
      cadence: 'Bi-Weekly Studio Clinics & Peer Critiques',
      why: 'You want your real work and learning streaks to translate into visible opportunities. Our branding clinics focus on honest, sharp storytelling over generic career posts.',
      steps: [
        'Audit your current LinkedIn headline and featured proof points',
        'Draft one honest reflection post using the Portfolio Builder below',
        'Join a live peer clinic to sharpen clarity before publishing',
      ],
      accent: '#375CFF',
    },
  };

  const primary = catalog[topKey];
  const secondary = catalog[secondKey];

  return {
    primaryCircle: primary.name,
    secondaryTrack: secondary.name,
    firstSession: primary.session,
    cadence: primary.cadence,
    whyItFits: primary.why,
    actionChecklist: primary.steps,
    accentHex: primary.accent,
  };
}

export function FindYourCircleSection({
  onApplyRecommendation,
  onCompleteOnboarding,
  onJumpToCommunity,
}: FindYourCircleSectionProps) {
  const initialSaved = useMemo(() => storageService.getCircleOnboarding(), []);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(initialSaved?.completed ? 4 : 1);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    initialSaved?.interests?.length ? initialSaved.interests : ['speaking', 'wellness']
  );
  const [selectedGoal, setSelectedGoal] = useState<string>(
    initialSaved?.goal || 'stage-confidence'
  );
  const [selectedFormat, setSelectedFormat] = useState<string>(
    initialSaved?.format || 'intimate-circle'
  );

  const toggleInterest = (id: string) => {
    setSelectedInterests((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const recommendation = useMemo(
    () => buildRecommendation(selectedInterests, selectedGoal, selectedFormat),
    [selectedInterests, selectedGoal, selectedFormat]
  );

  // Persist onboarding state & notify parent whenever choices or completion change
  useEffect(() => {
    const nextState: CircleOnboardingState = {
      completed: step === 4,
      interests: selectedInterests,
      goal: selectedGoal,
      format: selectedFormat,
      recommendedCircle: recommendation.primaryCircle,
      updatedAt: new Date().toISOString(),
    };
    storageService.saveCircleOnboarding(nextState);
    if (step === 4 && onCompleteOnboarding) {
      onCompleteOnboarding(nextState);
    }
  }, [step, selectedInterests, selectedGoal, selectedFormat, recommendation.primaryCircle, onCompleteOnboarding]);

  const resetMatcher = () => {
    setStep(1);
    setSelectedInterests(['speaking', 'wellness']);
    setSelectedGoal('stage-confidence');
    setSelectedFormat('intimate-circle');
  };

  return (
    <section
      id="find-your-circle"
      className="relative w-full max-w-full overflow-x-clip bg-[#0B1220] py-20 text-[#F6F4EF] sm:py-28 lg:py-32"
    >
      <div className="swiss-grid-dark pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />

      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-14">
        {/* Header */}
        <div className="grid grid-cols-1 gap-6 border-b border-[#F6F4EF]/14 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3">
              <span className="font-editorial italic text-2xl font-semibold text-[#C7F36B]">11</span>
              <span className="h-px w-8 bg-[#F6F4EF]/25" aria-hidden="true" />
              <p className="font-mono-tabular text-xs font-semibold tracking-widest text-[#F6F4EF]/65 uppercase">
                Find Your Circle · 3-Step Onboarding
              </p>
            </div>
            <h2 className="font-display mt-4 text-balance text-3xl font-extrabold leading-[1.02] tracking-[-0.035em] text-[#F6F4EF] sm:text-5xl lg:text-[3.5rem]">
              Three questions.{' '}
              <span className="font-editorial italic font-semibold text-[#C7F36B]">
                Your right room.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <p className="text-sm leading-relaxed tracking-[0.01em] text-[#F6F4EF]/70 lg:ml-auto lg:max-w-sm">
              Tell us what you are curious about, what you want to shift next, and how you learn best—we will map your recommended InteractUp entry point.
            </p>
          </div>
        </div>

        {/* Interactive Matching Studio Canvas */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 4 columns: Progress Rail */}
          <div className="flex min-w-0 flex-col justify-between border border-[#F6F4EF]/14 bg-[#141D30] p-6 lg:col-span-4">
            <div>
              <p className="font-mono-tabular text-xs text-[#F6F4EF]/55">MATCHING SEQUENCE</p>
              <ol className="mt-5 space-y-3">
                {[
                  { num: 1, title: 'Your Interests', desc: 'Pick up to 3 areas' },
                  { num: 2, title: 'Your Current Goal', desc: 'Choose your main shift' },
                  { num: 3, title: 'Preferred Format', desc: 'How you thrive in rooms' },
                  { num: 4, title: 'Your Circle Match', desc: 'Tailored entry blueprint' },
                ].map((item) => {
                  const isCurrent = step === item.num;
                  const isComplete = step > item.num;
                  return (
                    <li key={item.num}>
                      <button
                        type="button"
                        onClick={() => setStep(item.num as 1 | 2 | 3 | 4)}
                        className={`flex w-full items-start gap-3.5 border p-3.5 text-left transition-colors cursor-pointer ${
                          isCurrent
                            ? 'border-[#C7F36B] bg-[#0B1220] text-[#F6F4EF]'
                            : isComplete
                              ? 'border-[#F6F4EF]/20 bg-transparent text-[#F6F4EF]/85 hover:border-[#F6F4EF]/45'
                              : 'border-[#F6F4EF]/10 bg-transparent text-[#F6F4EF]/45 hover:border-[#F6F4EF]/25'
                        }`}
                      >
                        <span
                          className={`font-mono-tabular flex h-6 w-6 shrink-0 items-center justify-center text-xs font-semibold ${
                            isCurrent
                              ? 'bg-[#C7F36B] text-[#0B1220]'
                              : isComplete
                                ? 'bg-[#375CFF] text-[#F6F4EF]'
                                : 'border border-[#F6F4EF]/25 text-[#F6F4EF]/60'
                          }`}
                        >
                          {isComplete ? <Check className="h-3.5 w-3.5" /> : `0${item.num}`}
                        </span>
                        <div>
                          <p className="text-sm font-semibold">{item.title}</p>
                          <p className="text-xs text-[#F6F4EF]/55">{item.desc}</p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="mt-8 border-t border-[#F6F4EF]/12 pt-5 text-xs text-[#F6F4EF]/60">
              <p className="font-mono-tabular text-[11px] text-[#C7F36B]">ACTIVE SELECTIONS</p>
              <p className="mt-1.5 leading-relaxed">
                {selectedInterests.length} interest{selectedInterests.length > 1 ? 's' : ''} ·{' '}
                {MATCHER_GOALS.find((g) => g.id === selectedGoal)?.label}
              </p>
            </div>
          </div>

          {/* Right 8 columns: Active Step Interactive Area */}
          <div className="flex min-w-0 flex-col justify-between border border-[#F6F4EF]/14 bg-[#141D30]/70 p-6 sm:p-9 lg:col-span-8">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                >
                  <p className="font-mono-tabular text-xs text-[#C7F36B]">STEP 01 OF 03</p>
                  <h3 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                    Which areas excite you most right now?
                  </h3>
                  <p className="mt-2 text-sm text-[#F6F4EF]/65">
                    Select 1 to 3 interests so we can calibrate your primary and secondary tracks.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {MATCHER_INTERESTS.map((item) => {
                      const active = selectedInterests.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleInterest(item.id)}
                          className={`flex items-start justify-between gap-3 border p-4 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#C7F36B] bg-[#0B1220] text-[#F6F4EF]'
                              : 'border-[#F6F4EF]/15 bg-transparent text-[#F6F4EF]/80 hover:border-[#F6F4EF]/45'
                          }`}
                        >
                          <div>
                            <p className="text-sm font-semibold">{item.label}</p>
                            <p className="mt-1 text-xs text-[#F6F4EF]/55">{item.sublabel}</p>
                          </div>
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border ${
                              active
                                ? 'border-[#C7F36B] bg-[#C7F36B] text-[#0B1220]'
                                : 'border-[#F6F4EF]/30'
                            }`}
                          >
                            {active && <Check className="h-3.5 w-3.5" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                >
                  <p className="font-mono-tabular text-xs text-[#C7F36B]">STEP 02 OF 03</p>
                  <h3 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                    What outcome matters most over the next 90 days?
                  </h3>
                  <p className="mt-2 text-sm text-[#F6F4EF]/65">
                    Pick the single shift you want InteractUp to unlock first.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {MATCHER_GOALS.map((item) => {
                      const active = selectedGoal === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSelectedGoal(item.id)}
                          className={`flex items-start justify-between gap-3 border p-4 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#375CFF] bg-[#0B1220] text-[#F6F4EF]'
                              : 'border-[#F6F4EF]/15 bg-transparent text-[#F6F4EF]/80 hover:border-[#F6F4EF]/45'
                          }`}
                        >
                          <div>
                            <p className="text-sm font-semibold">{item.label}</p>
                            <p className="mt-1 text-xs text-[#F6F4EF]/55">{item.sublabel}</p>
                          </div>
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              active ? 'border-[#375CFF] bg-[#375CFF]' : 'border-[#F6F4EF]/30'
                            }`}
                          >
                            {active && <span className="h-2 w-2 rounded-full bg-[#F6F4EF]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step-3"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                >
                  <p className="font-mono-tabular text-xs text-[#C7F36B]">STEP 03 OF 03</p>
                  <h3 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                    Which room format brings out your best energy?
                  </h3>
                  <p className="mt-2 text-sm text-[#F6F4EF]/65">
                    Every member starts stronger in a setting that fits their rhythm.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {MATCHER_FORMATS.map((item) => {
                      const active = selectedFormat === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSelectedFormat(item.id)}
                          className={`flex items-start justify-between gap-3 border p-4 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#C7F36B] bg-[#0B1220] text-[#F6F4EF]'
                              : 'border-[#F6F4EF]/15 bg-transparent text-[#F6F4EF]/80 hover:border-[#F6F4EF]/45'
                          }`}
                        >
                          <div>
                            <p className="text-sm font-semibold">{item.label}</p>
                            <p className="mt-1 text-xs text-[#F6F4EF]/55">{item.sublabel}</p>
                          </div>
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              active ? 'border-[#C7F36B] bg-[#C7F36B]' : 'border-[#F6F4EF]/30'
                            }`}
                          >
                            {active && <span className="h-2 w-2 rounded-full bg-[#0B1220]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="step-4"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.26 }}
                  className="space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F6F4EF]/14 pb-5">
                    <div>
                      <p className="font-mono-tabular text-xs text-[#C7F36B]">
                        YOUR RECOMMENDED COMMUNITY BLUEPRINT
                      </p>
                      <h3 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#F6F4EF] sm:text-4xl">
                        {recommendation.primaryCircle}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={resetMatcher}
                      className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#F6F4EF]/65 transition-colors hover:text-[#F6F4EF] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Adjust Answers</span>
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed tracking-[0.01em] text-[#F6F4EF]/80 sm:text-base">
                    {recommendation.whyItFits}
                  </p>

                  <dl className="grid grid-cols-1 gap-4 border-y border-[#F6F4EF]/14 py-5 sm:grid-cols-3">
                    <div>
                      <dt className="font-mono-tabular text-[11px] uppercase text-[#F6F4EF]/50">
                        Suggested First Room
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-[#F6F4EF]">
                        {recommendation.firstSession}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono-tabular text-[11px] uppercase text-[#F6F4EF]/50">
                        Rhythm
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-[#C7F36B]">
                        {recommendation.cadence}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono-tabular text-[11px] uppercase text-[#F6F4EF]/50">
                        Secondary Pairing
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-[#F6F4EF]">
                        {recommendation.secondaryTrack}
                      </dd>
                    </div>
                  </dl>

                  <div>
                    <h4 className="font-mono-tabular text-xs uppercase tracking-wider text-[#F6F4EF]/55">
                      Recommended First 30 Days
                    </h4>
                    <ol className="mt-3 space-y-2.5">
                      {recommendation.actionChecklist.map((action, i) => (
                        <li key={action} className="flex items-baseline gap-3 text-sm text-[#F6F4EF]/85">
                          <span className="font-mono-tabular text-xs font-semibold text-[#C7F36B]">
                            0{i + 1}
                          </span>
                          <span>{action}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <span className="text-xs text-[#F6F4EF]/65">
                      Saved locally & synced to your Community Circle highlights above.
                    </span>
                    <div className="flex flex-wrap items-center gap-3">
                      {onJumpToCommunity && (
                        <button
                          type="button"
                          onClick={onJumpToCommunity}
                          className="inline-flex shrink-0 items-center gap-2 border border-[#F6F4EF]/25 px-5 py-3 text-xs font-bold text-[#F6F4EF] transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
                        >
                          <span>View Matched Circles</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onApplyRecommendation(recommendation.primaryCircle)}
                        className="inline-flex shrink-0 items-center justify-center gap-2 bg-[#C7F36B] px-6 py-3 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                      >
                        <span>Join {recommendation.primaryCircle}</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation Footer for Steps 1–3 */}
            {step < 4 && (
              <div className="mt-8 flex items-center justify-between border-t border-[#F6F4EF]/14 pt-6">
                <button
                  type="button"
                  onClick={() => setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3) : prev))}
                  disabled={step === 1}
                  className="inline-flex items-center gap-2 border border-[#F6F4EF]/20 px-4 py-2.5 text-xs font-semibold text-[#F6F4EF] transition-colors hover:border-[#F6F4EF] disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep((prev) => (prev + 1) as 2 | 3 | 4)}
                  className="inline-flex items-center gap-2 bg-[#375CFF] px-6 py-2.5 text-xs font-semibold text-[#F6F4EF] transition-colors hover:bg-[#C7F36B] hover:text-[#0B1220] cursor-pointer"
                >
                  <span>{step === 3 ? 'Generate My Recommendation' : 'Continue'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
