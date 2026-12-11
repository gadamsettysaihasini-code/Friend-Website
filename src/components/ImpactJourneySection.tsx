import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  BookmarkCheck,
  Check,
  Compass,
  Copy,
  Layers,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  CANONICAL_GOALS,
  CANONICAL_INTERESTS,
  CANONICAL_SKILLS,
  rankOpportunitiesForStudent,
  type OpportunityMatchResult,
} from '../services/opportunityMatchEngine';
import { storageService } from '../services/storageService';

export interface JourneyProfileSync {
  studentName: string;
  interests: string[];
  skills: string[];
  goalId: string;
}

interface ImpactJourneySectionProps {
  profile: JourneyProfileSync;
  onSyncProfile: (profile: JourneyProfileSync) => void;
  onJumpToOpportunity: (opportunityId: string) => void;
  onJumpToSection: (sectionId: string) => void;
  onOpenJoinModal: (trackName: string) => void;
}

interface RoadmapHorizon {
  code: '30D' | '60D' | '90D';
  window: string;
  title: string;
  focus: string;
  milestone: string;
  deliverable: string;
  sectionTarget: string;
  sectionCta: string;
  accent: string;
}

interface GeneratedJourney {
  headline: string;
  recommendedTrack: string;
  horizons: RoadmapHorizon[];
  suggestedSkills: Array<{
    id: string;
    name: string;
    why: string;
    roomName: string;
    sectionId: string;
  }>;
  suggestedActivities: Array<{ title: string; format: string; targetSection: string }>;
  matchedOpportunities: OpportunityMatchResult[];
}

function generate306090Journey(
  interests: string[],
  currentSkills: string[],
  goalId: string
): GeneratedJourney {
  const has = (id: string) => interests.includes(id);
  const knows = (id: string) => currentSkills.includes(id);

  let recommendedTrack = 'Connect Circles';
  if (goalId === 'competitions' || has('strategy') || has('tech')) {
    recommendedTrack = 'STRAT-X & Case Challenges';
  } else if (goalId === 'voice' || has('speaking')) {
    recommendedTrack = 'Speaking Sanctuaries';
  } else if (goalId === 'internships' || has('design') || has('startups')) {
    recommendedTrack = 'Career & Branding Labs';
  }

  // Rank opportunities with the transparent rule-based match engine
  const rankedOpps = rankOpportunitiesForStudent(interests, currentSkills, goalId);
  const topThreeOpps = rankedOpps.slice(0, 3);

  // Prioritize skills the student has NOT yet checked off, weighted by interest/goal match
  const skillRecommendations = CANONICAL_SKILLS.map((sk) => {
    let priority = knows(sk.id) ? 0 : 4;
    if (sk.id === 'pitching' && (has('speaking') || goalId === 'voice')) priority += 4;
    if (sk.id === 'research' && (has('strategy') || goalId === 'competitions')) priority += 4;
    if (sk.id === 'coding' && (has('tech') || goalId === 'competitions')) priority += 4;
    if (sk.id === 'design-ux' && (has('design') || has('startups'))) priority += 3;
    if (sk.id === 'writing' && (goalId === 'internships' || has('design'))) priority += 3;
    if (sk.id === 'organizing' && (has('social-impact') || goalId === 'impact')) priority += 4;
    return {
      id: sk.id,
      name: sk.label,
      why: sk.learnAction,
      roomName: sk.roomName,
      sectionId: sk.sectionId,
      priority,
    };
  })
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 4);

  const suggestedActivities: Array<{ title: string; format: string; targetSection: string }> = [
    has('speaking') || goalId === 'voice'
      ? {
          title: 'Weekend Fluency Arena: Impromptu & Debate Night',
          format: 'Saturdays · 90-Min Live Floor',
          targetSection: 'events',
        }
      : {
          title: 'Connect Circle Open Room: Beyond Small Talk',
          format: 'Bi-Weekly · 10–12 Peer Seating',
          targetSection: 'events',
        },
    has('strategy') || has('tech') || goalId === 'competitions'
      ? {
          title: 'STRAT-X National Strategy Case Sprint',
          format: '48-Hr Cross-Campus Team Sprint',
          targetSection: 'initiatives',
        }
      : {
          title: 'Campus Immersion: Hosting High-Trust Student Rooms',
          format: '2-Hr Interactive Leadership Lab',
          targetSection: 'events',
        },
    {
      title: 'InteractUp Studio & LinkedIn Portfolio Clinic',
      format: 'Publish 1 Artifact & Honest Reflection',
      targetSection: 'studio',
    },
  ];

  const leadOpp = topThreeOpps[0]?.opportunity;
  const primarySkill = skillRecommendations[0];

  const horizons: RoadmapHorizon[] = [
    {
      code: '30D',
      window: 'Days 1–30',
      title: 'Foundation & First Room Reps',
      focus: `Join ${recommendedTrack} and build consistency in "${primarySkill.name}" through live weekly rooms instead of solo preparation.`,
      milestone:
        currentSkills.length === 0
          ? 'Attend 2 Connect Circles + complete your first 90-second impromptu floor.'
          : `Pair your existing strengths with 3 structured peer feedback sessions in ${primarySkill.roomName}.`,
      deliverable: 'Baseline Skill Reflection + First Peer Circle Network (10–12 peers)',
      sectionTarget: 'community',
      sectionCta: 'Explore Matching Circles',
      accent: '#375CFF',
    },
    {
      code: '60D',
      window: 'Days 31–60',
      title: 'Applied Sprint & Portfolio Proof',
      focus: `Step into "${leadOpp?.title ?? 'STRAT-X National Strategy Case Competition'}" (${topThreeOpps[0]?.matchPercentage ?? 80}% match) and ship tangible output with cross-campus teammates.`,
      milestone: `Close your top skill gap (${topThreeOpps[0]?.missingSkillLabels[0] ?? primarySkill.name}) by completing a live weekend sprint or clinic.`,
      deliverable: '1 Published Project in InteractUp Studio + 1 Authentic LinkedIn Story',
      sectionTarget: 'studio',
      sectionCta: 'Publish to InteractUp Studio',
      accent: '#C7F36B',
    },
    {
      code: '90D',
      window: 'Days 61–90',
      title: 'Applications, Leadership & Impact',
      focus: `Apply to your top matched ${leadOpp?.category.toLowerCase() ?? 'opportunity'} tracks and transition from participant to peer facilitator or campus chapter catalyst.`,
      milestone:
        'Co-moderate one student session and submit 2+ targeted applications backed by published Studio work.',
      deliverable: 'Verified Peer Leadership Rep + Complete 90-Day Proof-of-Work Dossier',
      sectionTarget: 'opportunities',
      sectionCta: 'Open Opportunity Match Engine',
      accent: '#FF8066',
    },
  ];

  const goalHeadlineMap: Record<string, string> = {
    internships: '30/60/90-Day Internship & Proof-of-Work Roadmap',
    competitions: '30/60/90-Day Hackathon & Case Sprint Roadmap',
    voice: '30/60/90-Day Stage Confidence & Room Leader Roadmap',
    impact: '30/60/90-Day Fellowship & Campus Impact Roadmap',
  };

  return {
    headline: goalHeadlineMap[goalId] ?? '30/60/90-Day Youth Impact Roadmap',
    recommendedTrack,
    horizons,
    suggestedSkills: skillRecommendations,
    suggestedActivities,
    matchedOpportunities: topThreeOpps,
  };
}

export function ImpactJourneySection({
  profile,
  onSyncProfile,
  onJumpToOpportunity,
  onJumpToSection,
  onOpenJoinModal,
}: ImpactJourneySectionProps) {
  const [activeHorizonIdx, setActiveHorizonIdx] = useState<number>(0);
  const [checkedPhases, setCheckedPhases] = useState<string[]>(() => {
    const saved = storageService.getSavedRoadmap();
    return saved?.checkedPhases ?? ['30D'];
  });
  const [trackedSkills, setTrackedSkills] = useState<string[]>(() => {
    const saved = storageService.getSavedRoadmap();
    return saved?.trackedSkillIds ?? [];
  });
  const [savedTimestamp, setSavedTimestamp] = useState<string | null>(() => {
    const saved = storageService.getSavedRoadmap();
    return saved?.savedAt ?? null;
  });
  const [validationError, setValidationError] = useState('');
  const [copiedRoadmap, setCopiedRoadmap] = useState(false);
  const [justSavedToast, setJustSavedToast] = useState(false);

  // Persist checkbox progress automatically if user already saved a roadmap
  useEffect(() => {
    if (!savedTimestamp) return;
    storageService.saveRoadmap({
      profile: {
        studentName: profile.studentName,
        campus: '',
        interests: profile.interests,
        skills: profile.skills,
        goalId: profile.goalId,
        updatedAt: new Date().toISOString(),
      },
      checkedPhases,
      trackedSkillIds: trackedSkills,
      savedAt: savedTimestamp,
    });
  }, [checkedPhases, trackedSkills, profile, savedTimestamp]);

  const updateProfileField = (patch: Partial<JourneyProfileSync>) => {
    setValidationError('');
    onSyncProfile({
      ...profile,
      ...patch,
    });
  };

  const toggleInterest = (id: string) => {
    const prev = profile.interests;
    let next: string[];
    if (prev.includes(id)) {
      if (prev.length === 1) {
        setValidationError('Keep at least one interest selected for accurate recommendations.');
        return;
      }
      next = prev.filter((item) => item !== id);
    } else if (prev.length >= 3) {
      next = [...prev.slice(1), id];
    } else {
      next = [...prev, id];
    }
    updateProfileField({ interests: next });
  };

  const toggleSkill = (id: string) => {
    const prev = profile.skills;
    const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
    updateProfileField({ skills: next });
  };

  const togglePhaseCheck = (code: string) => {
    setCheckedPhases((prev) =>
      prev.includes(code) ? prev.filter((p) => p !== code) : [...prev, code]
    );
  };

  const toggleTrackedSkill = (id: string) => {
    setTrackedSkills((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const journey = useMemo(
    () => generate306090Journey(profile.interests, profile.skills, profile.goalId),
    [profile.interests, profile.skills, profile.goalId]
  );

  const activeHorizon = journey.horizons[activeHorizonIdx] ?? journey.horizons[0];
  const progressPercent = Math.round((checkedPhases.length / journey.horizons.length) * 100);

  const handleSaveRoadmap = (e: React.FormEvent) => {
    e.preventDefault();
    if (profile.interests.length === 0) {
      setValidationError('Select at least one area of interest to save your roadmap.');
      return;
    }
    const nowIso = new Date().toISOString();
    storageService.saveRoadmap({
      profile: {
        studentName: profile.studentName.trim(),
        campus: '',
        interests: profile.interests,
        skills: profile.skills,
        goalId: profile.goalId,
        updatedAt: nowIso,
      },
      checkedPhases,
      trackedSkillIds: trackedSkills,
      savedAt: nowIso,
    });
    setSavedTimestamp(nowIso);
    setJustSavedToast(true);
    window.setTimeout(() => setJustSavedToast(false), 3200);
  };

  const handleResetRoadmap = () => {
    storageService.clearSavedRoadmap();
    setSavedTimestamp(null);
    setCheckedPhases(['30D']);
    setTrackedSkills([]);
    onSyncProfile({
      studentName: '',
      interests: ['strategy', 'speaking'],
      skills: ['research'],
      goalId: 'competitions',
    });
  };

  const handleCopyRoadmap = async () => {
    const owner = profile.studentName.trim() ? `${profile.studentName.trim()}’s` : 'My';
    const text = [
      `INTERACTUP — ${owner} 30/60/90-Day Impact Journey`,
      `Blueprint: ${journey.headline}`,
      `Recommended Core Track: ${journey.recommendedTrack}`,
      '',
      '30 / 60 / 90-DAY ROADMAP:',
      ...journey.horizons.map(
        (h) => `${h.window} (${h.title}): ${h.focus}\n  Target Deliverable: ${h.deliverable}`
      ),
      '',
      'PRIORITY SKILLS TO DEVELOP:',
      ...journey.suggestedSkills.map((s) => `• ${s.name} — ${s.why}`),
      '',
      'RECOMMENDED ACTIVITIES:',
      ...journey.suggestedActivities.map((a) => `• ${a.title} (${a.format})`),
      '',
      'TOP MATCHED OPPORTUNITIES (Rule-Based Score):',
      ...journey.matchedOpportunities.map(
        (m) => `• ${m.opportunity.title} — ${m.matchPercentage}% match (${m.opportunity.category})`
      ),
      '',
      'Generated via INTERACTUP — Discover. Connect. Create Impact.',
    ].join('\n');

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
    setCopiedRoadmap(true);
    window.setTimeout(() => setCopiedRoadmap(false), 2400);
  };

  return (
    <section
      id="impact-journey"
      className="relative w-full max-w-full overflow-x-clip border-b border-[#F6F4EF]/14 bg-[#0B1220] py-20 text-[#F6F4EF] sm:py-28 lg:py-36"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="swiss-grid-dark absolute inset-0 opacity-50" />
        <div
          className="absolute top-16 left-[-8%] h-[420px] w-[420px] rounded-full opacity-20 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(199, 243, 107, 0.55) 0%, rgba(11, 18, 32, 0) 70%)',
          }}
        />
        <div
          className="absolute right-[-8%] bottom-10 h-[460px] w-[460px] rounded-full opacity-25 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(55, 92, 255, 0.72) 0%, rgba(11, 18, 32, 0) 70%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-14">
        {/* Signature Feature Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 gap-6 border-b border-[#F6F4EF]/14 pb-10 lg:grid-cols-12 lg:items-end"
        >
          <div className="min-w-0 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-editorial italic text-2xl font-semibold text-[#C7F36B]">02</span>
              <span className="inline-flex items-center gap-1.5 bg-[#C7F36B] px-2.5 py-1 font-mono-tabular text-[11px] font-bold tracking-wider text-[#0B1220] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                30 / 60 / 90-Day Planner
              </span>
              <span className="font-mono-tabular text-xs font-semibold tracking-widest text-[#F6F4EF]/65 uppercase">
                Your Impact Journey
              </span>
            </div>
            <h2 className="font-display mt-4 max-w-3xl text-balance text-3xl font-extrabold leading-[1.02] tracking-[-0.035em] text-[#F6F4EF] sm:text-5xl lg:text-[3.5rem]">
              Map your next 90 days from curiosity to{' '}
              <span className="font-editorial italic font-semibold text-[#C7F36B]">
                real impact.
              </span>
            </h2>
          </div>
          <div className="min-w-0 lg:col-span-4 lg:text-right">
            <p className="text-sm leading-relaxed text-[#F6F4EF]/72 lg:ml-auto lg:max-w-sm">
              Every change to your interests, skills, or goal dynamically recalculates your 30/60/90-day roadmap and syncs live with the Opportunity Match Engine below.
            </p>
          </div>
        </motion.div>

        {/* Asymmetric 12-Col Interactive Journey Studio */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* LEFT 5 COLUMNS: Student Input Console */}
          <form
            onSubmit={handleSaveRoadmap}
            noValidate
            className="flex min-w-0 flex-col justify-between border border-[#F6F4EF]/16 bg-[#141D30]/85 p-6 sm:p-8 lg:col-span-5"
          >
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="journey-student-name"
                  className="font-mono-tabular block text-[11px] font-semibold tracking-wider text-[#C7F36B] uppercase"
                >
                  00 · Your Name (Optional)
                </label>
                <input
                  id="journey-student-name"
                  type="text"
                  value={profile.studentName}
                  onChange={(e) => updateProfileField({ studentName: e.target.value })}
                  placeholder="e.g., Aarav, Diya, Kabir..."
                  className="mt-2 w-full border border-[#F6F4EF]/20 bg-[#0B1220] px-3.5 py-2.5 text-sm text-[#F6F4EF] placeholder:text-[#F6F4EF]/35 focus:border-[#C7F36B]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#C7F36B] uppercase">
                    01 · Interests (Pick 1–3)
                  </span>
                  <span className="font-mono-tabular text-[10px] text-[#F6F4EF]/50">
                    {profile.interests.length} / 3 SELECTED
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {CANONICAL_INTERESTS.map((opt) => {
                    const active = profile.interests.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleInterest(opt.id)}
                        className={`px-3.5 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                          active
                            ? 'border border-[#C7F36B] bg-[#C7F36B] text-[#0B1220]'
                            : 'border border-[#F6F4EF]/18 bg-[#0B1220]/70 text-[#F6F4EF]/80 hover:border-[#F6F4EF]/55'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#C7F36B] uppercase">
                    02 · Skills You Already Have
                  </span>
                  <span className="font-mono-tabular text-[10px] text-[#F6F4EF]/50">
                    {profile.skills.length} SELECTED
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {CANONICAL_SKILLS.map((sk) => {
                    const active = profile.skills.includes(sk.id);
                    return (
                      <button
                        key={sk.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleSkill(sk.id)}
                        className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border border-[#375CFF] bg-[#375CFF] text-[#F6F4EF]'
                            : 'border border-[#F6F4EF]/15 bg-transparent text-[#F6F4EF]/70 hover:border-[#F6F4EF]/45'
                        }`}
                      >
                        {sk.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="font-mono-tabular block text-[11px] font-semibold tracking-wider text-[#C7F36B] uppercase">
                  03 · Primary 90-Day Goal
                </span>
                <div className="mt-2.5 space-y-2">
                  {CANONICAL_GOALS.map((goal) => {
                    const active = profile.goalId === goal.id;
                    return (
                      <button
                        key={goal.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateProfileField({ goalId: goal.id })}
                        className={`flex w-full items-start justify-between gap-3 border p-3.5 text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[#C7F36B] bg-[#0B1220] text-[#F6F4EF]'
                            : 'border-[#F6F4EF]/14 bg-transparent text-[#F6F4EF]/75 hover:border-[#F6F4EF]/40'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold sm:text-sm">{goal.label}</p>
                          <p className="mt-0.5 text-[11px] text-[#F6F4EF]/58">{goal.sub}</p>
                        </div>
                        <span
                          className={`mt-1 h-3.5 w-3.5 shrink-0 rounded-full border ${
                            active ? 'border-[#C7F36B] bg-[#C7F36B]' : 'border-[#F6F4EF]/35'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {validationError && (
                <p role="alert" className="text-xs font-semibold text-[#FF8066]">
                  {validationError}
                </p>
              )}
            </div>

            <div className="mt-7 border-t border-[#F6F4EF]/14 pt-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="submit"
                  data-cursor="SAVE"
                  className="group flex flex-1 items-center justify-center gap-2 bg-[#375CFF] px-5 py-3.5 text-xs font-bold tracking-wide text-[#F6F4EF] uppercase transition-all duration-200 hover:bg-[#C7F36B] hover:text-[#0B1220] cursor-pointer"
                >
                  <BookmarkCheck className="h-4 w-4 shrink-0" />
                  <span>{justSavedToast ? 'Roadmap Saved Locally!' : 'Save Roadmap Locally'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetRoadmap}
                  title="Reset roadmap to defaults"
                  aria-label="Reset roadmap to defaults"
                  className="inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center border border-[#F6F4EF]/20 text-[#F6F4EF]/70 transition-colors hover:border-[#FF8066] hover:text-[#FF8066] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2.5 text-center text-[11px] text-[#F6F4EF]/55">
                {savedTimestamp
                  ? `Saved in browser storage (${new Date(savedTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}) · Live synced with Match Engine.`
                  : 'Recommendations update live as you click—save anytime to persist across reloads.'}
              </p>
            </div>
          </form>

          {/* RIGHT 7 COLUMNS: Structured 30/60/90-Day Visual Roadmap Canvas */}
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
            <div className="border border-[#F6F4EF]/16 bg-[#141D30]/55 p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F6F4EF]/14 pb-5">
                <div className="min-w-0">
                  <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#C7F36B] uppercase">
                    {profile.studentName.trim()
                      ? `${profile.studentName.trim()}’s 30/60/90-Day Plan`
                      : 'Live 30/60/90-Day Development Plan'}{' '}
                    · Rule-Based
                  </p>
                  <h3 className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-3xl">
                    {journey.headline}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyRoadmap}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      copiedRoadmap
                        ? 'bg-[#C7F36B] text-[#0B1220]'
                        : 'border border-[#F6F4EF]/25 text-[#F6F4EF] hover:border-[#C7F36B] hover:text-[#C7F36B]'
                    }`}
                  >
                    {copiedRoadmap ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedRoadmap ? 'Copied 30/60/90 Plan' : 'Copy Roadmap'}</span>
                  </button>
                </div>
              </div>

              {/* 30 / 60 / 90-Day Interactive Connected Horizon Cards */}
              <div className="mt-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-[11px]">
                  <span className="text-[#F6F4EF]/65">
                    30 / 60 / 90-DAY MILESTONE TRACKER · CLICK ANY HORIZON
                  </span>
                  <span className="font-semibold text-[#C7F36B]">
                    CHECKPOINTS LOGGED: {checkedPhases.length}/3 ({progressPercent}%)
                  </span>
                </div>

                <div className="relative mb-5 h-1.5 w-full overflow-hidden bg-[#0B1220]">
                  <motion.div
                    initial={false}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full bg-gradient-to-r from-[#375CFF] via-[#C7F36B] to-[#FF8066]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {journey.horizons.map((horizon, idx) => {
                    const isFocused = idx === activeHorizonIdx;
                    const isDone = checkedPhases.includes(horizon.code);
                    return (
                      <button
                        key={horizon.code}
                        type="button"
                        onClick={() => setActiveHorizonIdx(idx)}
                        className={`group flex flex-col justify-between border p-4 text-left transition-all duration-200 cursor-pointer ${
                          isFocused
                            ? 'border-[#C7F36B] bg-[#0B1220] text-[#F6F4EF]'
                            : 'border-[#F6F4EF]/14 bg-[#0B1220]/45 text-[#F6F4EF]/75 hover:border-[#F6F4EF]/45'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="font-mono-tabular inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold"
                            style={{
                              backgroundColor: isDone
                                ? '#C7F36B'
                                : isFocused
                                  ? '#375CFF'
                                  : 'rgba(246,244,239,0.1)',
                              color: isDone ? '#0B1220' : '#F6F4EF',
                            }}
                          >
                            {isDone && <Check className="h-3 w-3" />}
                            <span>{horizon.code}</span>
                          </span>
                          <span className="font-mono-tabular text-[10px] text-[#F6F4EF]/55">
                            {horizon.window}
                          </span>
                        </div>
                        <p className="font-display mt-3 text-sm font-bold leading-snug">
                          {horizon.title}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Focused Horizon Detail Panel */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${profile.goalId}-${activeHorizon.code}-${profile.interests.join(',')}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="mt-4 border border-[#F6F4EF]/14 border-l-2 bg-[#0B1220] p-5"
                    style={{ borderLeftColor: activeHorizon.accent }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span
                        className="font-mono-tabular text-[11px] font-semibold uppercase"
                        style={{ color: activeHorizon.accent }}
                      >
                        {activeHorizon.window} · {activeHorizon.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => togglePhaseCheck(activeHorizon.code)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 font-mono-tabular text-[10px] font-bold uppercase transition-colors cursor-pointer ${
                          checkedPhases.includes(activeHorizon.code)
                            ? 'bg-[#C7F36B] text-[#0B1220]'
                            : 'border border-[#F6F4EF]/25 text-[#F6F4EF]/75 hover:border-[#C7F36B]'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                        <span>
                          {checkedPhases.includes(activeHorizon.code)
                            ? 'Milestone Checked'
                            : 'Mark Checkpoint Ready'}
                        </span>
                      </button>
                    </div>
                    <p className="mt-2.5 text-sm font-medium leading-relaxed text-[#F6F4EF]">
                      {activeHorizon.focus}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#F6F4EF]/70">
                      <strong className="text-[#C7F36B]">Action Milestone:</strong>{' '}
                      {activeHorizon.milestone}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#F6F4EF]/65">
                      <strong className="text-[#375CFF]">Target Deliverable:</strong>{' '}
                      {activeHorizon.deliverable}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#F6F4EF]/12 pt-3.5">
                      <button
                        type="button"
                        onClick={() => onJumpToSection(activeHorizon.sectionTarget)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C7F36B] underline underline-offset-4 hover:text-[#F6F4EF] cursor-pointer"
                      >
                        <span>{activeHorizon.sectionCta}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenJoinModal(journey.recommendedTrack)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F6F4EF]/75 hover:text-[#C7F36B] cursor-pointer"
                      >
                        <span>Join {journey.recommendedTrack}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom 2-Column Action Output: Priority Skills & Activities + Top Matched Opportunities */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="flex min-w-0 flex-col justify-between border border-[#F6F4EF]/16 bg-[#F6F4EF] p-6 text-[#0B1220]">
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-[#0B1220]/12 pb-3">
                    <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] font-bold tracking-wider text-[#375CFF] uppercase">
                      <Target className="h-3.5 w-3.5" />
                      Skills & Activities Next
                    </span>
                    <span className="font-mono-tabular text-[10px] text-[#0B1220]/55">
                      CLICK TO TRACK
                    </span>
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {journey.suggestedSkills.map((skill) => {
                      const active = trackedSkills.includes(skill.id);
                      const alreadyHas = profile.skills.includes(skill.id);
                      return (
                        <li key={skill.id}>
                          <button
                            type="button"
                            onClick={() => toggleTrackedSkill(skill.id)}
                            aria-pressed={active}
                            className={`flex w-full items-start gap-3 border p-3 text-left transition-colors cursor-pointer ${
                              active
                                ? 'border-[#0B1220] bg-[#0B1220] text-[#F6F4EF]'
                                : 'border-[#0B1220]/14 bg-white text-[#0B1220] hover:border-[#375CFF]'
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border ${
                                active
                                  ? 'border-[#C7F36B] bg-[#C7F36B] text-[#0B1220]'
                                  : 'border-[#0B1220]/30'
                              }`}
                            >
                              {active && <Check className="h-3 w-3" />}
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-xs font-bold leading-snug">{skill.name}</p>
                                {alreadyHas && (
                                  <span className="font-mono-tabular text-[9px] font-bold uppercase text-[#375CFF]">
                                    STRENGTH
                                  </span>
                                )}
                              </div>
                              <p
                                className={`mt-0.5 text-[11px] leading-relaxed ${
                                  active ? 'text-[#F6F4EF]/70' : 'text-[#0B1220]/65'
                                }`}
                              >
                                {skill.why}
                              </p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="mt-5 space-y-2 border-t border-[#0B1220]/12 pt-3.5">
                  <p className="font-mono-tabular text-[10px] font-bold uppercase tracking-wider text-[#0B1220]/55">
                    Recommended InteractUp Activities
                  </p>
                  {journey.suggestedActivities.map((act) => (
                    <button
                      key={act.title}
                      type="button"
                      onClick={() => onJumpToSection(act.targetSection)}
                      className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold text-[#0B1220] hover:text-[#375CFF] cursor-pointer"
                    >
                      <span className="truncate">{act.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#375CFF]" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Top 3 Rule-Based Matched Opportunities Preview */}
              <div className="flex min-w-0 flex-col justify-between border border-[#375CFF] bg-[#375CFF] p-6 text-[#F6F4EF]">
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-[#F6F4EF]/20 pb-3">
                    <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] font-bold tracking-wider text-[#C7F36B] uppercase">
                      <Layers className="h-3.5 w-3.5" />
                      Top Matched Opportunities
                    </span>
                    <span className="font-mono-tabular text-[10px] text-[#F6F4EF]/80">
                      MATCH ENGINE
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    {journey.matchedOpportunities.map((res) => (
                      <div
                        key={res.opportunity.id}
                        className="border border-[#F6F4EF]/20 bg-[#0B1220]/30 p-3.5 transition-colors hover:bg-[#0B1220]/55"
                      >
                        <div className="flex items-center justify-between gap-2 font-mono-tabular text-[10px]">
                          <span className="font-semibold text-[#C7F36B]">
                            {res.opportunity.category.toUpperCase()}
                          </span>
                          <span className="bg-[#C7F36B] px-1.5 py-0.5 font-bold text-[#0B1220]">
                            {res.matchPercentage}% MATCH
                          </span>
                        </div>
                        <p className="font-display mt-1.5 text-sm font-bold leading-snug text-[#F6F4EF]">
                          {res.opportunity.title}
                        </p>
                        <p className="mt-1 text-[11px] text-[#F6F4EF]/78">
                          {res.reasons[0]}
                        </p>
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <span className="truncate text-[10px] text-[#F6F4EF]/70">
                            {res.missingSkillLabels.length > 0
                              ? `Gap: ${res.missingSkillLabels[0]}`
                              : 'All listed skills matched'}
                          </span>
                          <button
                            type="button"
                            onClick={() => onJumpToOpportunity(res.opportunity.id)}
                            className="inline-flex shrink-0 items-center gap-1 font-mono-tabular text-[10px] font-bold text-[#C7F36B] hover:underline cursor-pointer"
                          >
                            <span>INSPECT</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onJumpToSection('match-engine')}
                  className="mt-5 flex w-full items-center justify-between bg-[#0B1220] px-4 py-3 text-xs font-bold tracking-wide text-[#C7F36B] uppercase transition-colors hover:bg-[#C7F36B] hover:text-[#0B1220] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Compass className="h-4 w-4" />
                    <span>Open Full Match Engine</span>
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
