import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CalendarClock,
  Check,
  Copy,
  ExternalLink,
  Gauge,
  LayoutGrid,
  Rows3,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  OPPORTUNITIES,
  type Opportunity,
  type OpportunityCategory,
  type OpportunityCycle,
} from '../data/interactupData';
import type { JourneyProfileSync } from './ImpactJourneySection';
import {
  CANONICAL_GOALS,
  CANONICAL_INTERESTS,
  CANONICAL_SKILLS,
  getTopLearningPriorities,
  rankOpportunitiesForStudent,
  type OpportunityMatchResult,
} from '../services/opportunityMatchEngine';
import { storageService } from '../services/storageService';

interface OpportunitiesSectionProps {
  onApplyOpportunity: (roleTitle: string) => void;
  journeyProfile: JourneyProfileSync;
  onUpdateProfile: (profile: JourneyProfileSync) => void;
  focusedOpportunityId: string | null;
  onJumpToSection: (sectionId: string) => void;
}

const OPP_CATEGORIES: OpportunityCategory[] = [
  'All',
  'Internships',
  'Hackathons',
  'Scholarships',
  'Competitions',
  'Volunteering',
];

const CYCLE_FILTERS: OpportunityCycle[] = ['All', 'Rolling Intake', 'Cohort / Seasonal'];

type RhythmFilter = 'All' | 'Weekend' | 'Light (2–3 hrs)' | 'Core (3–6 hrs)';
const RHYTHM_FILTERS: RhythmFilter[] = ['All', 'Weekend', 'Light (2–3 hrs)', 'Core (3–6 hrs)'];

function matchesRhythm(commitment: string, rhythm: RhythmFilter): boolean {
  const lower = commitment.toLowerCase();
  if (rhythm === 'All') return true;
  if (rhythm === 'Weekend') return lower.includes('weekend') || lower.includes('36-hour');
  if (rhythm === 'Light (2–3 hrs)')
    return lower.includes('2–3') || lower.includes('12-week') || lower.startsWith('3 hrs');
  return (
    lower.includes('3–4') ||
    lower.includes('4–5') ||
    lower.includes('6–8') ||
    lower.includes('10–12')
  );
}

export function OpportunitiesSection({
  onApplyOpportunity,
  journeyProfile,
  onUpdateProfile,
  focusedOpportunityId,
  onJumpToSection,
}: OpportunitiesSectionProps) {
  const [category, setCategory] = useState<OpportunityCategory>('All');
  const [cycle, setCycle] = useState<OpportunityCycle>('All');
  const [rhythm, setRhythm] = useState<RhythmFilter>('All');
  const [viewLayout, setViewLayout] = useState<'dossier' | 'grid'>('dossier');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [strongMatchesOnly, setStrongMatchesOnly] = useState(false);
  const [showMatchControls, setShowMatchControls] = useState(false);
  const [copiedOppId, setCopiedOppId] = useState<string | null>(null);
  const dossierRef = useRef<HTMLDivElement>(null);

  const [savedIds, setSavedIds] = useState<string[]>(() =>
    storageService.getSavedOpportunityIds()
  );
  const [selectedOppId, setSelectedOppId] = useState<string>(OPPORTUNITIES[0].id);

  useEffect(() => {
    storageService.saveOpportunityIds(savedIds);
  }, [savedIds]);

  // Deep-link focus when clicking an opportunity from Impact Journey or Match Engine
  useEffect(() => {
    if (!focusedOpportunityId) return;
    setCategory('All');
    setCycle('All');
    setRhythm('All');
    setSearchQuery('');
    setShowSavedOnly(false);
    setStrongMatchesOnly(false);
    setViewLayout('dossier');
    setSelectedOppId(focusedOpportunityId);
  }, [focusedOpportunityId]);

  // Transparent rule-based ranking across all 7 opportunities
  const rankedMatches = useMemo(
    () =>
      rankOpportunitiesForStudent(
        journeyProfile.interests,
        journeyProfile.skills,
        journeyProfile.goalId,
        OPPORTUNITIES
      ),
    [journeyProfile.interests, journeyProfile.skills, journeyProfile.goalId]
  );

  const matchById = useMemo(() => {
    const map = new Map<string, OpportunityMatchResult>();
    for (const res of rankedMatches) {
      map.set(res.opportunity.id, res);
    }
    return map;
  }, [rankedMatches]);

  const topLearningPriorities = useMemo(
    () => getTopLearningPriorities(rankedMatches),
    [rankedMatches]
  );

  const filteredResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rankedMatches.filter((res) => {
      const opp = res.opportunity;
      const matchCat = category === 'All' || opp.category === category;
      const matchCycle = cycle === 'All' || opp.cycleType === cycle;
      const matchRhythm = matchesRhythm(opp.commitment, rhythm);
      const matchSaved = !showSavedOnly || savedIds.includes(opp.id);
      const matchStrong = !strongMatchesOnly || res.matchPercentage >= 60;
      const matchSearch =
        !q ||
        opp.title.toLowerCase().includes(q) ||
        opp.summary.toLowerCase().includes(q) ||
        opp.category.toLowerCase().includes(q) ||
        opp.deadlineLabel.toLowerCase().includes(q) ||
        opp.mode.toLowerCase().includes(q) ||
        opp.trackLabel.toLowerCase().includes(q) ||
        res.matchedSkillLabels.some((s) => s.toLowerCase().includes(q)) ||
        res.missingSkillLabels.some((s) => s.toLowerCase().includes(q));
      return matchCat && matchCycle && matchRhythm && matchSaved && matchStrong && matchSearch;
    });
  }, [rankedMatches, category, cycle, rhythm, searchQuery, showSavedOnly, strongMatchesOnly, savedIds]);

  const activeResult: OpportunityMatchResult | null =
    filteredResults.find((r) => r.opportunity.id === selectedOppId) ??
    filteredResults[0] ??
    null;

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleEngineInterest = (id: string) => {
    const prev = journeyProfile.interests;
    let next: string[];
    if (prev.includes(id)) {
      if (prev.length === 1) return;
      next = prev.filter((i) => i !== id);
    } else if (prev.length >= 3) {
      next = [...prev.slice(1), id];
    } else {
      next = [...prev, id];
    }
    onUpdateProfile({ ...journeyProfile, interests: next });
  };

  const toggleEngineSkill = (id: string) => {
    const prev = journeyProfile.skills;
    const next = prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id];
    onUpdateProfile({ ...journeyProfile, skills: next });
  };

  const handleSelectOpp = (id: string) => {
    setSelectedOppId(id);
    if (viewLayout === 'grid') {
      setViewLayout('dossier');
    }
    window.setTimeout(() => {
      dossierRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
  };

  const handleCopySummary = async (opp: Opportunity, matchPct: number) => {
    const text = `INTERACTUP Opportunity: ${opp.title} (${opp.category}) — ${matchPct}% Match\nIntake / Deadline: ${opp.deadlineLabel}\nCommitment: ${opp.commitment} | Mode: ${opp.mode}\n${opp.summary}\nOfficial link: ${opp.applicationUrl}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedOppId(opp.id);
    window.setTimeout(() => setCopiedOppId((cur) => (cur === opp.id ? null : cur)), 2200);
  };

  const resetAllFilters = () => {
    setCategory('All');
    setCycle('All');
    setRhythm('All');
    setSearchQuery('');
    setShowSavedOnly(false);
    setStrongMatchesOnly(false);
  };

  const topMatch = rankedMatches[0];

  return (
    <section
      id="opportunities"
      className="w-full max-w-full overflow-x-clip border-b border-[#0B1220]/12 bg-[#F6F4EF] py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-14">
        {/* Editorial Chapter Header */}
        <div className="grid grid-cols-1 gap-6 border-b border-[#0B1220]/14 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-8">
            <div className="flex items-center gap-3">
              <span className="font-editorial italic text-2xl font-semibold text-[#375CFF]">03</span>
              <span className="h-px w-8 bg-[#0B1220]/25" aria-hidden="true" />
              <p className="font-mono-tabular text-xs font-semibold tracking-widest text-[#0B1220]/65 uppercase">
                Discover · Opportunity Match Engine
              </p>
            </div>
            <h2 className="font-display mt-4 text-balance text-3xl font-extrabold leading-[1.02] tracking-[-0.035em] text-[#0B1220] sm:text-5xl lg:text-[3.5rem]">
              Internships, hackathons, grants &{' '}
              <span className="font-editorial italic font-semibold text-[#375CFF]">
                transparent fit.
              </span>
            </h2>
          </div>
          <div className="min-w-0 lg:col-span-4 lg:text-right">
            <p className="text-sm leading-relaxed text-[#0B1220]/70 lg:ml-auto lg:max-w-sm">
              Every listing is scored transparently against your interests, skills, and 90-day goal so you know exactly why it fits—and what skill to sharpen next.
            </p>
          </div>
        </div>

        {/* PHASE 4 SIGNATURE WOW FEATURE: OPPORTUNITY MATCH ENGINE PANEL */}
        <div
          id="match-engine"
          className="mt-8 scroll-mt-24 border border-[#0B1220] bg-[#0B1220] text-[#F6F4EF]"
        >
          {/* Engine Top Bar */}
          <div className="flex flex-col gap-4 border-b border-[#F6F4EF]/14 p-5 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 bg-[#C7F36B] px-2.5 py-0.5 font-mono-tabular text-[10px] font-extrabold tracking-wider text-[#0B1220] uppercase">
                  <Gauge className="h-3 w-3" />
                  Opportunity Match Engine
                </span>
                <span className="font-mono-tabular text-[11px] text-[#F6F4EF]/65">
                  RULE-BASED FORMULA: 45% INTERESTS + 35% SKILLS + 20% GOAL
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#F6F4EF]/80 sm:text-sm">
                {journeyProfile.studentName.trim()
                  ? `Calibrated for ${journeyProfile.studentName.trim()}: `
                  : 'Calibrated live: '}
                <strong className="text-[#C7F36B]">{topMatch.matchPercentage}% top fit</strong> with{' '}
                <button
                  type="button"
                  onClick={() => handleSelectOpp(topMatch.opportunity.id)}
                  className="font-semibold text-[#F6F4EF] underline decoration-[#C7F36B] underline-offset-4 hover:text-[#C7F36B] cursor-pointer"
                >
                  {topMatch.opportunity.title}
                </button>
                .
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowMatchControls((prev) => !prev)}
                aria-expanded={showMatchControls}
                className={`inline-flex max-w-full shrink-0 items-center gap-2 px-4 py-2.5 text-xs font-bold tracking-wide uppercase transition-colors cursor-pointer ${
                  showMatchControls
                    ? 'bg-[#C7F36B] text-[#0B1220]'
                    : 'border border-[#F6F4EF]/25 bg-[#141D30] text-[#F6F4EF] hover:border-[#C7F36B]'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
                <span>{showMatchControls ? 'Hide Calibration' : 'Calibrate My Skills & Interests'}</span>
              </button>
            </div>
          </div>

          {/* Expandable Live Calibration Controls */}
          <AnimatePresence initial={false}>
            {showMatchControls && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden border-b border-[#F6F4EF]/14 bg-[#141D30]/80"
              >
                <div className="grid grid-cols-1 gap-6 p-5 sm:p-7 lg:grid-cols-12">
                  <div className="min-w-0 lg:col-span-4">
                    <p className="font-mono-tabular text-[10px] font-bold tracking-wider text-[#C7F36B] uppercase">
                      Your Interests (1–3) · 45% Weight
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {CANONICAL_INTERESTS.map((opt) => {
                        const active = journeyProfile.interests.includes(opt.id);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleEngineInterest(opt.id)}
                            className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#C7F36B] text-[#0B1220]'
                                : 'border border-[#F6F4EF]/20 text-[#F6F4EF]/75 hover:border-[#F6F4EF]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="min-w-0 lg:col-span-5">
                    <p className="font-mono-tabular text-[10px] font-bold tracking-wider text-[#375CFF] uppercase">
                      Skills You Already Have · 35% Weight
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {CANONICAL_SKILLS.map((sk) => {
                        const active = journeyProfile.skills.includes(sk.id);
                        return (
                          <button
                            key={sk.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleEngineSkill(sk.id)}
                            className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#375CFF] text-[#F6F4EF]'
                                : 'border border-[#F6F4EF]/20 text-[#F6F4EF]/75 hover:border-[#F6F4EF]'
                            }`}
                          >
                            {sk.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="min-w-0 lg:col-span-3">
                    <p className="font-mono-tabular text-[10px] font-bold tracking-wider text-[#FF8066] uppercase">
                      90-Day Goal · 20% Weight
                    </p>
                    <select
                      aria-label="Select 90-day goal for opportunity matching"
                      value={journeyProfile.goalId}
                      onChange={(e) =>
                        onUpdateProfile({ ...journeyProfile, goalId: e.target.value })
                      }
                      className="mt-2.5 h-10 w-full border border-[#F6F4EF]/25 bg-[#0B1220] px-3 text-xs font-semibold text-[#F6F4EF] focus:border-[#C7F36B]"
                    >
                      {CANONICAL_GOALS.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                    <p className="mt-2 text-[11px] text-[#F6F4EF]/55">
                      Changes sync instantly with Your Impact Journey above.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Top 3 Ranked Matches + What To Learn Next Strip */}
          <div className="grid grid-cols-1 divide-y divide-[#F6F4EF]/14 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Ranked Top 3 Cards (8 cols) */}
            <div className="grid min-w-0 grid-cols-1 divide-y divide-[#F6F4EF]/12 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-8">
              {rankedMatches.slice(0, 3).map((res, idx) => (
                <div
                  key={res.opportunity.id}
                  className="flex min-w-0 flex-col justify-between p-5 transition-colors hover:bg-[#141D30]/75"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono-tabular text-[10px]">
                      <span className="text-[#F6F4EF]/55">RANK #0{idx + 1}</span>
                      <span
                        className={`px-1.5 py-0.5 font-bold ${
                          res.matchPercentage >= 72
                            ? 'bg-[#C7F36B] text-[#0B1220]'
                            : 'bg-[#375CFF] text-[#F6F4EF]'
                        }`}
                      >
                        {res.matchPercentage}% FIT
                      </span>
                    </div>

                    {/* Visual Match Bar */}
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden bg-[#F6F4EF]/12">
                      <motion.div
                        initial={false}
                        animate={{ width: `${res.matchPercentage}%` }}
                        transition={{ duration: 0.35 }}
                        className="h-full"
                        style={{
                          backgroundColor:
                            res.matchPercentage >= 72 ? '#C7F36B' : '#375CFF',
                        }}
                      />
                    </div>

                    <p className="font-display mt-3 text-sm font-bold leading-snug text-[#F6F4EF]">
                      {res.opportunity.title}
                    </p>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#F6F4EF]/70">
                      {res.reasons[0]}
                    </p>

                    <div className="mt-3 space-y-1 text-[10px] font-mono-tabular">
                      <p className="text-[#F6F4EF]/55">
                        SCORE: {res.breakdown.interestScore}/45 INT · {res.breakdown.skillScore}/35 SKL · {res.breakdown.goalScore}/20 GOAL
                      </p>
                      {res.missingSkillLabels.length > 0 ? (
                        <p className="text-[#FF8066]">
                          MISSING: {res.missingSkillLabels.join(', ')}
                        </p>
                      ) : (
                        <p className="text-[#C7F36B]">READY: ALL CORE SKILLS MATCHED</p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectOpp(res.opportunity.id)}
                    className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#C7F36B] hover:underline cursor-pointer"
                  >
                    <span>Open Match Breakdown</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* What To Learn Next Panel (4 cols) */}
            <div className="flex min-w-0 flex-col justify-between bg-[#141D30]/55 p-5 sm:p-6 lg:col-span-4">
              <div>
                <p className="font-mono-tabular text-[10px] font-bold tracking-wider text-[#FF8066] uppercase">
                  Recommended Next Skills To Learn
                </p>
                <p className="mt-1 text-xs text-[#F6F4EF]/68">
                  Closing these gaps unlocks higher match scores across your top roles:
                </p>

                {topLearningPriorities.length === 0 ? (
                  <div className="mt-4 border border-[#C7F36B]/40 bg-[#C7F36B]/10 p-3.5 text-xs text-[#C7F36B]">
                    Your current skill set already covers all core skills for your top 4 matches! Focus on applying and publishing proof in Studio.
                  </div>
                ) : (
                  <ul className="mt-3.5 space-y-2.5">
                    {topLearningPriorities.map((item) => (
                      <li
                        key={item.skillId}
                        className="border border-[#F6F4EF]/14 bg-[#0B1220]/70 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#F6F4EF]">
                            {item.skillLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() => onJumpToSection(item.sectionId)}
                            className="shrink-0 font-mono-tabular text-[10px] font-bold text-[#C7F36B] hover:underline cursor-pointer"
                          >
                            {item.roomName} →
                          </button>
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#F6F4EF]/65">
                          {item.action}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Multi-Dimensional Discovery Controls */}
        <div className="mt-8 space-y-4 border-b border-[#0B1220]/12 pb-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Real-time Search */}
            <div className="relative w-full lg:max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#0B1220]/45"
                aria-hidden="true"
              />
              <label htmlFor="opportunity-search" className="sr-only">
                Search opportunities by title, category, or skill
              </label>
              <input
                id="opportunity-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search internships, hackathons, skills..."
                className="h-11 w-full border border-[#0B1220]/20 bg-white pr-9 pl-10 text-sm text-[#0B1220] placeholder:text-[#0B1220]/40 focus:border-[#375CFF]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-[#0B1220]/50 hover:text-[#0B1220] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* 5 Opportunity Categories + Strong Match + Saved */}
            <div className="flex flex-wrap items-center gap-1.5">
              {OPP_CATEGORIES.map((cat) => {
                const isActive = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`shrink-0 whitespace-nowrap px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#0B1220] text-[#F6F4EF]'
                        : 'border border-[#0B1220]/15 bg-white text-[#0B1220]/75 hover:border-[#0B1220]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setStrongMatchesOnly((prev) => !prev)}
                aria-pressed={strongMatchesOnly}
                className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  strongMatchesOnly
                    ? 'bg-[#0B1220] text-[#C7F36B]'
                    : 'border border-[#0B1220]/15 bg-white text-[#0B1220] hover:border-[#0B1220]'
                }`}
              >
                <span>60%+ Fit</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSavedOnly((prev) => !prev)}
                aria-pressed={showSavedOnly}
                className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  showSavedOnly
                    ? 'bg-[#375CFF] text-[#F6F4EF]'
                    : 'border border-[#0B1220]/15 bg-[#EAE6DC]/75 text-[#0B1220] hover:border-[#0B1220]'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span className="font-mono-tabular">Saved ({savedIds.length})</span>
              </button>
            </div>
          </div>

          {/* Secondary Deadline Cycle + Time Rhythm Filters & Layout Mode Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#0B1220]/50">
                  Intake:
                </span>
                {CYCLE_FILTERS.map((cf) => {
                  const active = cycle === cf;
                  return (
                    <button
                      key={cf}
                      type="button"
                      onClick={() => setCycle(cf)}
                      className={`shrink-0 whitespace-nowrap px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0B1220] font-semibold text-[#C7F36B]'
                          : 'text-[#0B1220]/65 hover:text-[#0B1220]'
                      }`}
                    >
                      {cf}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#0B1220]/50">
                  Rhythm:
                </span>
                {RHYTHM_FILTERS.map((rf) => {
                  const active = rhythm === rf;
                  return (
                    <button
                      key={rf}
                      type="button"
                      onClick={() => setRhythm(rf)}
                      className={`shrink-0 whitespace-nowrap px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#C7F36B] font-semibold text-[#0B1220]'
                          : 'text-[#0B1220]/65 hover:text-[#0B1220]'
                      }`}
                    >
                      {rf}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono-tabular text-xs text-[#0B1220]/55">
                {filteredResults.length} of {OPPORTUNITIES.length} ranked
              </span>
              <div className="flex items-center border border-[#0B1220]/15 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setViewLayout('dossier')}
                  aria-pressed={viewLayout === 'dossier'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    viewLayout === 'dossier'
                      ? 'bg-[#0B1220] text-[#F6F4EF]'
                      : 'text-[#0B1220]/65 hover:text-[#0B1220]'
                  }`}
                >
                  <Rows3 className="h-3.5 w-3.5" />
                  <span>Dossier</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewLayout('grid')}
                  aria-pressed={viewLayout === 'grid'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    viewLayout === 'grid'
                      ? 'bg-[#0B1220] text-[#F6F4EF]'
                      : 'text-[#0B1220]/65 hover:text-[#0B1220]'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>Cards</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filteredResults.length === 0 ? (
          <div className="mt-10 border border-[#0B1220]/15 bg-[#EAE6DC]/40 p-10 text-center">
            <p className="font-display text-xl font-bold text-[#0B1220]">
              No opportunities match this exact filter combination.
            </p>
            <p className="mt-2 text-sm text-[#0B1220]/65">
              Reset your search, saved toggle, or 60%+ fit threshold to inspect all ranked opportunities.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-5 bg-[#0B1220] px-5 py-2.5 text-xs font-semibold text-[#F6F4EF] hover:bg-[#375CFF] cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : viewLayout === 'grid' ? (
          /* Editorial Grid Comparison View */
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredResults.map((res, idx) => {
              const opp = res.opportunity;
              const isSaved = savedIds.includes(opp.id);
              return (
                <motion.article
                  key={opp.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.04 }}
                  className={`flex min-w-0 flex-col justify-between border bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0B1220] ${
                    res.matchPercentage >= 72 ? 'border-[#375CFF]' : 'border-[#0B1220]/15'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[11px] font-semibold">
                        <span className="text-[#375CFF]">
                          0{idx + 1} · {opp.category}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-bold ${
                            res.matchPercentage >= 72
                              ? 'bg-[#C7F36B] text-[#0B1220]'
                              : 'bg-[#0B1220] text-[#F6F4EF]'
                          }`}
                        >
                          {res.matchPercentage}% MATCH
                        </span>
                        {opp.isDemoListing && (
                          <span className="text-[10px] text-[#0B1220]/45">DEMO</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSave(opp.id)}
                        aria-label={isSaved ? `Remove ${opp.title} from saved` : `Save ${opp.title}`}
                        aria-pressed={isSaved}
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center border transition-colors cursor-pointer ${
                          isSaved
                            ? 'border-[#375CFF] bg-[#375CFF] text-[#F6F4EF]'
                            : 'border-[#0B1220]/15 text-[#0B1220]/55 hover:border-[#0B1220]'
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    <h3 className="font-display mt-3 text-xl font-bold tracking-tight text-[#0B1220]">
                      {opp.title}
                    </h3>
                    <div className="mt-2.5 flex items-center gap-1.5 font-mono-tabular text-[11px] font-semibold text-[#0B1220]">
                      <CalendarClock className="h-3.5 w-3.5 shrink-0 text-[#375CFF]" />
                      <span>{opp.deadlineLabel}</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#0B1220]/75">
                      <strong className="text-[#0B1220]">Why it fits:</strong> {res.reasons[0]}
                    </p>
                    {res.missingSkillLabels.length > 0 && (
                      <p className="mt-2 font-mono-tabular text-[10px] font-semibold text-[#B94A2A]">
                        SKILL GAP: {res.missingSkillLabels.join(' · ')}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#0B1220]/12 pt-4">
                    <button
                      type="button"
                      onClick={() => handleSelectOpp(opp.id)}
                      className="text-xs font-bold text-[#0B1220] underline decoration-[#375CFF] decoration-2 underline-offset-4 hover:text-[#375CFF] cursor-pointer"
                    >
                      Match Breakdown
                    </button>
                    <div className="flex items-center gap-2">
                      <a
                        href={opp.applicationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#0B1220]/20 text-[#0B1220] transition-colors hover:border-[#375CFF] hover:text-[#375CFF]"
                        title={opp.applicationPortalLabel}
                        aria-label={`${opp.applicationPortalLabel} for ${opp.title}`}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onApplyOpportunity(opp.title)}
                        className="inline-flex shrink-0 items-center gap-1.5 bg-[#0B1220] px-4 py-2 text-xs font-semibold text-[#F6F4EF] transition-colors hover:bg-[#375CFF] cursor-pointer"
                      >
                        <span>Apply</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : (
          /* Split Interactive Dossier Explorer with Live Match Diagnostics */
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left 5 columns: Selectable Opportunity Index */}
            <div className="min-w-0 divide-y divide-[#0B1220]/12 border border-[#0B1220]/15 bg-white lg:col-span-5">
              {filteredResults.map((res) => {
                const opp = res.opportunity;
                const isSelected = activeResult?.opportunity.id === opp.id;
                const isSaved = savedIds.includes(opp.id);
                return (
                  <div
                    key={opp.id}
                    className={`transition-colors duration-150 ${
                      isSelected ? 'bg-[#0B1220] text-[#F6F4EF]' : 'hover:bg-[#EAE6DC]/45'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 p-5">
                      <button
                        type="button"
                        onClick={() => handleSelectOpp(opp.id)}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div
                          className={`flex flex-wrap items-center gap-2 text-[11px] font-mono-tabular ${
                            isSelected ? 'text-[#C7F36B]' : 'text-[#375CFF]'
                          }`}
                        >
                          <span className="font-semibold">{opp.category}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`px-1.5 py-0.5 text-[10px] font-bold ${
                              isSelected
                                ? 'bg-[#C7F36B] text-[#0B1220]'
                                : res.matchPercentage >= 72
                                  ? 'bg-[#375CFF] text-[#F6F4EF]'
                                  : 'bg-[#0B1220]/10 text-[#0B1220]'
                            }`}
                          >
                            {res.matchPercentage}% FIT
                          </span>
                          {opp.isDemoListing && (
                            <span
                              className={
                                isSelected ? 'text-[#F6F4EF]/50' : 'text-[#0B1220]/45'
                              }
                            >
                              DEMO
                            </span>
                          )}
                        </div>
                        <h3 className="font-display mt-1.5 text-lg font-bold tracking-tight">
                          {opp.title}
                        </h3>
                        <p
                          className={`mt-1.5 line-clamp-2 text-xs leading-relaxed ${
                            isSelected ? 'text-[#F6F4EF]/75' : 'text-[#0B1220]/65'
                          }`}
                        >
                          {res.reasons[0]}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleSave(opp.id)}
                        aria-label={isSaved ? `Remove ${opp.title} from saved` : `Save ${opp.title}`}
                        aria-pressed={isSaved}
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center border transition-colors cursor-pointer ${
                          isSelected
                            ? isSaved
                              ? 'border-[#C7F36B] bg-[#C7F36B] text-[#0B1220]'
                              : 'border-[#F6F4EF]/25 text-[#F6F4EF] hover:border-[#F6F4EF]'
                            : isSaved
                              ? 'border-[#375CFF] bg-[#375CFF] text-[#F6F4EF]'
                              : 'border-[#0B1220]/15 text-[#0B1220]/60 hover:border-[#0B1220] hover:text-[#0B1220]'
                        }`}
                      >
                        <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right 7 columns: Sticky Editorial Opportunity Dossier + Match Breakdown */}
            {activeResult && (() => {
              const activeOpp = activeResult.opportunity;
              const liveMatch = matchById.get(activeOpp.id) ?? activeResult;
              return (
                <motion.div
                  ref={dossierRef}
                  key={activeOpp.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="min-w-0 scroll-mt-24 border border-[#0B1220] bg-white p-6 sm:p-9 lg:sticky lg:top-24 lg:col-span-7"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0B1220]/12 pb-5">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-[#0B1220]/65">
                      <span className="font-semibold text-[#375CFF]">{activeOpp.category}</span>
                      <span aria-hidden="true">/</span>
                      <span>{activeOpp.trackLabel}</span>
                      {activeOpp.isDemoListing && (
                        <>
                          <span aria-hidden="true">/</span>
                          <span className="font-semibold text-[#0B1220]/50">SAMPLE FORMAT</span>
                        </>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => handleCopySummary(activeOpp, liveMatch.matchPercentage)}
                        className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#0B1220]/75 hover:text-[#375CFF] cursor-pointer"
                      >
                        {copiedOppId === activeOpp.id ? (
                          <Check className="h-3.5 w-3.5 text-[#375CFF]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedOppId === activeOpp.id ? 'Copied Brief' : 'Copy Brief'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSave(activeOpp.id)}
                        aria-pressed={savedIds.includes(activeOpp.id)}
                        className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#0B1220] hover:text-[#375CFF] cursor-pointer"
                      >
                        <Bookmark
                          className="h-3.5 w-3.5"
                          fill={savedIds.includes(activeOpp.id) ? 'currentColor' : 'none'}
                        />
                        <span>{savedIds.includes(activeOpp.id) ? 'Saved' : 'Save Role'}</span>
                      </button>
                    </div>
                  </div>

                  <h3 className="font-display mt-5 text-2xl font-extrabold tracking-tight text-[#0B1220] sm:text-3xl">
                    {activeOpp.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#0B1220]/80 sm:text-base">
                    {activeOpp.summary}
                  </p>

                  {/* Transparent Rule-Based Match Diagnostic Card */}
                  <div className="mt-6 border border-[#0B1220] bg-[#0B1220] p-5 text-[#F6F4EF]">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-display font-mono-tabular text-2xl font-extrabold text-[#C7F36B]">
                          {liveMatch.matchPercentage}%
                        </span>
                        <div>
                          <p className="font-mono-tabular text-[11px] font-bold uppercase text-[#F6F4EF]">
                            {liveMatch.tier} · Rule-Based Fit
                          </p>
                          <p className="font-mono-tabular text-[10px] text-[#F6F4EF]/60">
                            Interests {liveMatch.breakdown.interestScore}/45 · Skills{' '}
                            {liveMatch.breakdown.skillScore}/35 · Goal {liveMatch.breakdown.goalScore}/20
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowMatchControls(true)}
                        className="font-mono-tabular text-[10px] font-bold text-[#C7F36B] underline underline-offset-4 hover:text-[#F6F4EF] cursor-pointer"
                      >
                        EDIT MY SKILLS
                      </button>
                    </div>

                    {/* Why It Matches */}
                    <ul className="mt-4 space-y-1.5 border-t border-[#F6F4EF]/14 pt-3.5">
                      {liveMatch.reasons.map((reason) => (
                        <li
                          key={reason}
                          className="flex items-start gap-2 text-xs leading-relaxed text-[#F6F4EF]/85"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C7F36B]" />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Missing Skills + What To Learn Next */}
                    {liveMatch.missingSkillLabels.length > 0 && liveMatch.nextToLearn ? (
                      <div className="mt-4 border border-[#FF8066]/45 bg-[#141D30] p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[10px] font-bold uppercase text-[#FF8066]">
                            <AlertCircle className="h-3.5 w-3.5" />
                            Missing Skills: {liveMatch.missingSkillLabels.join(' · ')}
                          </span>
                          <button
                            type="button"
                            onClick={() => onJumpToSection(liveMatch.nextToLearn!.sectionId)}
                            className="font-mono-tabular text-[10px] font-bold text-[#C7F36B] hover:underline cursor-pointer"
                          >
                            Train in {liveMatch.nextToLearn.roomName} →
                          </button>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#F6F4EF]/78">
                          <strong className="text-[#F6F4EF]">Learn next:</strong>{' '}
                          {liveMatch.nextToLearn.action}
                        </p>
                      </div>
                    ) : (
                      <div className="mt-4 border border-[#C7F36B]/40 bg-[#C7F36B]/10 p-3 text-xs font-medium text-[#C7F36B]">
                        Strong readiness: your current profile already matches every listed core skill for this track.
                      </div>
                    )}
                  </div>

                  <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-[#0B1220]/12 bg-[#F6F4EF] p-5 sm:grid-cols-3">
                    <div>
                      <dt className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#0B1220]/50">
                        Intake / Deadline
                      </dt>
                      <dd className="mt-1 text-sm font-bold text-[#375CFF]">
                        {activeOpp.deadlineLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#0B1220]/50">
                        Time Commitment
                      </dt>
                      <dd className="mt-1 text-sm font-bold text-[#0B1220]">
                        {activeOpp.commitment}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#0B1220]/50">
                        Participation Mode
                      </dt>
                      <dd className="mt-1 text-sm font-bold text-[#0B1220]">
                        {activeOpp.mode}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <h4 className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#0B1220]/55">
                        What You Will Do
                      </h4>
                      <ul className="mt-3 space-y-2.5">
                        {activeOpp.responsibilities.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-[#0B1220]/80 sm:text-sm"
                          >
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#375CFF]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#0B1220]/55">
                        What You Gain
                      </h4>
                      <ul className="mt-3 space-y-2.5">
                        {activeOpp.benefits.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-[#0B1220]/80 sm:text-sm"
                          >
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#375CFF]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-[#0B1220]/12 pt-5">
                    <p className="text-xs leading-relaxed text-[#0B1220]/70">
                      <span className="font-semibold text-[#0B1220]">Eligibility: </span>
                      {activeOpp.eligibility}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    <a
                      href={activeOpp.applicationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-2 border border-[#0B1220]/25 px-5 py-3 text-xs font-bold tracking-wide text-[#0B1220] uppercase transition-colors hover:border-[#0B1220] hover:bg-[#0B1220] hover:text-[#F6F4EF]"
                    >
                      <span>{activeOpp.applicationPortalLabel}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => onApplyOpportunity(activeOpp.title)}
                      data-cursor="APPLY"
                      className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 bg-[#375CFF] px-6 py-3 text-xs font-bold tracking-wide text-[#F6F4EF] uppercase transition-colors hover:bg-[#0B1220] cursor-pointer"
                    >
                      <span>Express Interest</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })()}
          </div>
        )}
      </div>
    </section>
  );
}
