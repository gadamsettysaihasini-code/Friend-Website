import { useState } from 'react';
import {
  Check,
  Clock,
  Code2,
  Cpu,
  Layers,
  Plus,
  Sparkles,
  Target,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  CAREER_PATH_BLUEPRINTS,
  INTEREST_AREA_SUGGESTIONS,
  PROGRAMMING_LANGUAGE_SUGGESTIONS,
  TECHNICAL_SKILL_SUGGESTIONS,
  TOOL_TECHNOLOGY_SUGGESTIONS,
} from '../../data/careerIntelligenceData';
import type {
  CareerSkillAssessment,
  CareerSkillEntry,
  MemberProfile,
  SkillEntryCategory,
  SkillProficiencyLevel,
} from '../../services/storageService';

interface CareerAssessmentFormProps {
  member: MemberProfile;
  initialAssessment: CareerSkillAssessment | null;
  isGenerating: boolean;
  onGenerate: (assessment: CareerSkillAssessment) => void;
}

const PROFICIENCY_LEVELS: SkillProficiencyLevel[] = [
  'Beginner',
  'Intermediate',
  'Proficient',
  'Advanced',
];

const HOURS_PRESETS = [4, 8, 12, 18, 25];

function getPaceLabel(hours: number): string {
  if (hours <= 5) return 'Steady Semester Pace';
  if (hours <= 10) return 'Focused Growth Pace';
  if (hours <= 16) return 'Accelerated Placement Pace';
  return 'Intensive Sprint Pace';
}

export function CareerAssessmentForm({
  member,
  initialAssessment,
  isGenerating,
  onGenerate,
}: CareerAssessmentFormProps) {
  const [careerPathId, setCareerPathId] = useState<string>(
    initialAssessment?.careerPathId ?? 'full-stack-developer'
  );
  const [customCareerGoal, setCustomCareerGoal] = useState<string>(
    initialAssessment?.customCareerGoal ?? ''
  );
  const [weeklyHours, setWeeklyHours] = useState<number>(
    initialAssessment?.weeklyHours ?? 10
  );
  const [areasOfInterest, setAreasOfInterest] = useState<string[]>(() => {
    if (initialAssessment?.areasOfInterest && initialAssessment.areasOfInterest.length > 0) {
      return initialAssessment.areasOfInterest;
    }
    return member.areasOfInterest.length > 0
      ? member.areasOfInterest
      : ['Web Engineering', 'Artificial Intelligence'];
  });
  const [skills, setSkills] = useState<CareerSkillEntry[]>(
    initialAssessment?.skills ?? []
  );

  // Custom skill input states per category
  const [customTechInput, setCustomTechInput] = useState('');
  const [customLangInput, setCustomLangInput] = useState('');
  const [customToolInput, setCustomToolInput] = useState('');
  const [validationError, setValidationError] = useState('');

  const hasSkill = (name: string) =>
    skills.some((s) => s.name.toLowerCase() === name.trim().toLowerCase());

  const toggleSuggestedSkill = (name: string, category: SkillEntryCategory) => {
    setValidationError('');
    if (hasSkill(name)) {
      setSkills((prev) => prev.filter((s) => s.name.toLowerCase() !== name.toLowerCase()));
      return;
    }
    setSkills((prev) => [
      ...prev,
      {
        id: `sk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        category,
        proficiency: 'Intermediate',
      },
    ]);
  };

  const addCustomSkill = (raw: string, category: SkillEntryCategory, clearFn: () => void) => {
    const clean = raw.trim();
    if (clean.length < 2) return;
    setValidationError('');
    if (!hasSkill(clean)) {
      setSkills((prev) => [
        ...prev,
        {
          id: `sk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: clean,
          category,
          proficiency: 'Beginner',
        },
      ]);
    }
    clearFn();
  };

  const updateSkillProficiency = (skillId: string, level: SkillProficiencyLevel) => {
    setSkills((prev) =>
      prev.map((s) => (s.id === skillId ? { ...s, proficiency: level } : s))
    );
  };

  const removeSkill = (skillId: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== skillId));
  };

  const toggleInterest = (interest: string) => {
    setValidationError('');
    setAreasOfInterest((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const applySampleStudentProfile = () => {
    setValidationError('');
    const bp =
      CAREER_PATH_BLUEPRINTS.find((c) => c.id === careerPathId) ?? CAREER_PATH_BLUEPRINTS[2];
    const starter: CareerSkillEntry[] = [
      {
        id: `sk-sample-1`,
        name: bp.recommendedLanguages[0] ?? 'Python',
        category: 'Programming Language',
        proficiency: 'Intermediate',
      },
      {
        id: `sk-sample-2`,
        name: bp.recommendedLanguages[1] ?? 'SQL',
        category: 'Programming Language',
        proficiency: 'Beginner',
      },
      {
        id: `sk-sample-3`,
        name: bp.coreTechnicalSkills[0] ?? 'REST API Design',
        category: 'Technical Skill',
        proficiency: 'Intermediate',
      },
      {
        id: `sk-sample-4`,
        name: bp.coreTechnicalSkills[1] ?? 'Testing & Debugging',
        category: 'Technical Skill',
        proficiency: 'Beginner',
      },
      {
        id: `sk-sample-5`,
        name: bp.recommendedTools[0] ?? 'Git & GitHub',
        category: 'Tool & Technology',
        proficiency: 'Proficient',
      },
      {
        id: `sk-sample-6`,
        name: bp.recommendedTools[1] ?? 'React',
        category: 'Tool & Technology',
        proficiency: 'Beginner',
      },
    ];
    // Deduplicate by name
    const seen = new Set<string>();
    const deduped = starter.filter((item) => {
      const k = item.name.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    setSkills(deduped);
    setWeeklyHours(10);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (careerPathId === 'custom' && customCareerGoal.trim().length < 3) {
      setValidationError('Enter your custom career goal (at least 3 characters).');
      return;
    }
    if (skills.length === 0) {
      setValidationError(
        'Select or add at least one current skill, programming language, or tool before generating your analysis.'
      );
      return;
    }
    if (areasOfInterest.length === 0) {
      setValidationError('Select at least one area of interest.');
      return;
    }

    setValidationError('');
    onGenerate({
      careerPathId,
      customCareerGoal: customCareerGoal.trim(),
      weeklyHours,
      areasOfInterest,
      skills,
      updatedAt: new Date().toISOString(),
    });
  };

  const allInterestOptions = Array.from(
    new Set([...INTEREST_AREA_SUGGESTIONS, ...member.areasOfInterest])
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* STEP 1: CAREER PATH SELECTION */}
      <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#C7F36B]">
              Step 01 · Preferred Career Goal
            </p>
            <h3 className="font-display mt-1 text-lg font-extrabold text-[#F6F4EF]">
              Choose Your Target Career Path
            </h3>
            <p className="mt-1 text-xs text-[#F6F4EF]/65">
              Select from 8 structured technology tracks or define your own custom career goal.
            </p>
          </div>

          <button
            type="button"
            onClick={applySampleStudentProfile}
            className="inline-flex h-9 items-center gap-1.5 border border-[#375CFF]/60 bg-[#0B1220] px-3.5 text-xs font-semibold text-[#6FA3FF] transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Auto-Fill Starter Skills</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CAREER_PATH_BLUEPRINTS.map((career) => {
            const active = careerPathId === career.id;
            return (
              <button
                key={career.id}
                type="button"
                onClick={() => {
                  setCareerPathId(career.id);
                  setValidationError('');
                }}
                aria-pressed={active}
                className={`flex flex-col justify-between border p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[#C7F36B] bg-[#142038]'
                    : 'border-[#F6F4EF]/14 bg-[#0B1220]/85 hover:border-[#375CFF]/70 hover:bg-[#142038]/70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-display text-sm font-bold"
                      style={{ color: active ? '#C7F36B' : '#F6F4EF' }}
                    >
                      {career.title}
                    </span>
                    {active && <Check className="h-4 w-4 shrink-0 text-[#C7F36B]" />}
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#F6F4EF]/62">
                    {career.tagline}
                  </p>
                </div>
                <p className="font-mono-tabular mt-3 text-[11px] text-[#6FA3FF]">
                  {career.coreTechnicalSkills.length + career.recommendedLanguages.length} core benchmarks
                </p>
              </button>
            );
          })}
        </div>

        {/* Custom Career Goal Selector */}
        <div className="mt-4 border-t border-[#F6F4EF]/10 pt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => {
                setCareerPathId('custom');
                setValidationError('');
              }}
              aria-pressed={careerPathId === 'custom'}
              className={`inline-flex h-10 shrink-0 items-center gap-2 border px-4 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                careerPathId === 'custom'
                  ? 'border-[#C7F36B] bg-[#C7F36B] text-[#0B1220]'
                  : 'border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]/82 hover:border-[#C7F36B] hover:text-[#C7F36B]'
              }`}
            >
              <Target className="h-3.5 w-3.5" />
              <span>Custom Career Goal</span>
            </button>

            <input
              type="text"
              value={customCareerGoal}
              onFocus={() => setCareerPathId('custom')}
              onChange={(e) => {
                setCareerPathId('custom');
                setCustomCareerGoal(e.target.value);
                setValidationError('');
              }}
              placeholder="e.g., Robotics Software Engineer, Quantitative Analyst, DevRel Engineer..."
              aria-label="Custom career goal"
              className="h-10 flex-1 border border-[#F6F4EF]/18 bg-[#0B1220] px-3.5 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/38 focus:border-[#C7F36B] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* STEP 2: CURRENT TECHNICAL SKILLS, LANGUAGES & TOOLS */}
      <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6 space-y-6">
        <div>
          <p className="text-xs font-semibold text-[#6FA3FF]">
            Step 02 · Current Skill Inventory
          </p>
          <h3 className="font-display mt-1 text-lg font-extrabold text-[#F6F4EF]">
            Select Your Technical Skills, Languages & Tools
          </h3>
          <p className="mt-1 text-xs text-[#F6F4EF]/65">
            Click suggested skills below or type your own. Then set your proficiency level for each item.
          </p>
        </div>

        {/* Category A: Technical Skills */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#C7F36B]">
              <Cpu className="h-3.5 w-3.5" />
              Current Technical Skills
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={customTechInput}
                onChange={(e) => setCustomTechInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomSkill(customTechInput, 'Technical Skill', () => setCustomTechInput(''));
                  }
                }}
                placeholder="Add custom technical skill..."
                aria-label="Add custom technical skill"
                className="h-8 w-52 border border-[#F6F4EF]/16 bg-[#0B1220] px-2.5 text-xs text-[#F6F4EF] placeholder-[#F6F4EF]/38 focus:border-[#C7F36B] focus:outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  addCustomSkill(customTechInput, 'Technical Skill', () => setCustomTechInput(''))
                }
                aria-label="Confirm add technical skill"
                className="inline-flex h-8 items-center gap-1 border border-[#F6F4EF]/20 bg-[#0B1220] px-2.5 text-xs font-semibold text-[#C7F36B] hover:border-[#C7F36B] cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                <span>Add</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {TECHNICAL_SKILL_SUGGESTIONS.map((item) => {
              const selected = hasSkill(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleSuggestedSkill(item, 'Technical Skill')}
                  aria-pressed={selected}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#C7F36B] text-[#0B1220]'
                      : 'border border-[#F6F4EF]/15 bg-[#0B1220] text-[#F6F4EF]/78 hover:border-[#C7F36B]/60 hover:text-[#F6F4EF]'
                  }`}
                >
                  {selected ? '✓ ' : '+ '}
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category B: Programming Languages */}
        <div className="space-y-2.5 border-t border-[#F6F4EF]/10 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#6FA3FF]">
              <Code2 className="h-3.5 w-3.5" />
              Programming Languages
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={customLangInput}
                onChange={(e) => setCustomLangInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomSkill(customLangInput, 'Programming Language', () =>
                      setCustomLangInput('')
                    );
                  }
                }}
                placeholder="Add language (e.g. Rust)..."
                aria-label="Add custom programming language"
                className="h-8 w-52 border border-[#F6F4EF]/16 bg-[#0B1220] px-2.5 text-xs text-[#F6F4EF] placeholder-[#F6F4EF]/38 focus:border-[#C7F36B] focus:outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  addCustomSkill(customLangInput, 'Programming Language', () =>
                    setCustomLangInput('')
                  )
                }
                aria-label="Confirm add programming language"
                className="inline-flex h-8 items-center gap-1 border border-[#F6F4EF]/20 bg-[#0B1220] px-2.5 text-xs font-semibold text-[#6FA3FF] hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                <span>Add</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {PROGRAMMING_LANGUAGE_SUGGESTIONS.map((item) => {
              const selected = hasSkill(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleSuggestedSkill(item, 'Programming Language')}
                  aria-pressed={selected}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#375CFF] text-[#F6F4EF]'
                      : 'border border-[#F6F4EF]/15 bg-[#0B1220] text-[#F6F4EF]/78 hover:border-[#375CFF] hover:text-[#F6F4EF]'
                  }`}
                >
                  {selected ? '✓ ' : '+ '}
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category C: Tools & Technologies */}
        <div className="space-y-2.5 border-t border-[#F6F4EF]/10 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#FF8066]">
              <Wrench className="h-3.5 w-3.5" />
              Tools & Technologies
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={customToolInput}
                onChange={(e) => setCustomToolInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomSkill(customToolInput, 'Tool & Technology', () =>
                      setCustomToolInput('')
                    );
                  }
                }}
                placeholder="Add tool (e.g. FastAPI)..."
                aria-label="Add custom tool or technology"
                className="h-8 w-52 border border-[#F6F4EF]/16 bg-[#0B1220] px-2.5 text-xs text-[#F6F4EF] placeholder-[#F6F4EF]/38 focus:border-[#C7F36B] focus:outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  addCustomSkill(customToolInput, 'Tool & Technology', () =>
                    setCustomToolInput('')
                  )
                }
                aria-label="Confirm add tool or technology"
                className="inline-flex h-8 items-center gap-1 border border-[#F6F4EF]/20 bg-[#0B1220] px-2.5 text-xs font-semibold text-[#FF8066] hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                <span>Add</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {TOOL_TECHNOLOGY_SUGGESTIONS.map((item) => {
              const selected = hasSkill(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleSuggestedSkill(item, 'Tool & Technology')}
                  aria-pressed={selected}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#C7F36B] text-[#0B1220]'
                      : 'border border-[#F6F4EF]/15 bg-[#0B1220] text-[#F6F4EF]/78 hover:border-[#C7F36B]/60 hover:text-[#F6F4EF]'
                  }`}
                >
                  {selected ? '✓ ' : '+ '}
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Skill Proficiency Matrix */}
        <div className="border-t border-[#F6F4EF]/12 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-sm font-bold text-[#F6F4EF]">
              Skill Proficiency Levels ({skills.length} selected)
            </h4>
            {skills.length > 0 && (
              <button
                type="button"
                onClick={() => setSkills([])}
                className="text-xs font-semibold text-[#FF8066] hover:underline cursor-pointer"
              >
                Clear all skills
              </button>
            )}
          </div>

          {skills.length === 0 ? (
            <div className="mt-3 border border-dashed border-[#F6F4EF]/18 bg-[#0B1220]/70 px-4 py-6 text-center text-xs text-[#F6F4EF]/58">
              Select skills, programming languages, or tools above — or click{' '}
              <button
                type="button"
                onClick={applySampleStudentProfile}
                className="font-semibold text-[#C7F36B] underline underline-offset-2 cursor-pointer"
              >
                Auto-Fill Starter Skills
              </button>{' '}
              to calibrate your proficiency profile quickly.
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {skills.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 border border-[#F6F4EF]/12 bg-[#0B1220] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#F6F4EF]">{entry.name}</p>
                    <p className="text-[11px] text-[#F6F4EF]/52">{entry.category}</p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <select
                      aria-label={`Proficiency for ${entry.name}`}
                      value={entry.proficiency}
                      onChange={(e) =>
                        updateSkillProficiency(
                          entry.id,
                          e.target.value as SkillProficiencyLevel
                        )
                      }
                      className="h-8 border border-[#F6F4EF]/18 bg-[#111B2E] px-2 text-xs font-semibold text-[#C7F36B] focus:border-[#C7F36B] focus:outline-none cursor-pointer"
                    >
                      {PROFICIENCY_LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl} className="bg-[#0B1220] text-[#F6F4EF]">
                          {lvl}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => removeSkill(entry.id)}
                      aria-label={`Remove ${entry.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center border border-[#F6F4EF]/14 text-[#F6F4EF]/55 hover:border-[#FF8066] hover:text-[#FF8066] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* STEP 3: INTERESTS & WEEKLY LEARNING HOURS */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#6FA3FF]">
            <Layers className="h-3.5 w-3.5" />
            Step 03 · Areas of Interest
          </p>
          <h4 className="font-display mt-1 text-base font-bold text-[#F6F4EF]">
            Topics You Want Projects Aligned With
          </h4>
          <p className="mt-1 text-xs text-[#F6F4EF]/60">
            Pre-synced from your INTERACTUP profile ({member.department}).
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {allInterestOptions.map((interest) => {
              const active = areasOfInterest.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#375CFF] text-[#F6F4EF]'
                      : 'border border-[#F6F4EF]/16 bg-[#0B1220] text-[#F6F4EF]/75 hover:border-[#C7F36B] hover:text-[#F6F4EF]'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {interest}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#C7F36B]">
            <Clock className="h-3.5 w-3.5" />
            Step 04 · Weekly Commitment
          </p>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <h4 className="font-display text-base font-bold text-[#F6F4EF]">
              Available Learning Hours / Week
            </h4>
            <span className="font-mono-tabular text-xl font-extrabold text-[#C7F36B]">
              {weeklyHours} hrs/wk
            </span>
          </div>
          <p className="mt-1 text-xs text-[#6FA3FF]">{getPaceLabel(weeklyHours)}</p>

          <div className="mt-4">
            <input
              type="range"
              min={2}
              max={30}
              step={1}
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(Number(e.target.value))}
              aria-label="Available learning hours per week"
              className="w-full accent-[#C7F36B] cursor-pointer"
            />
            <div className="mt-2 flex items-center justify-between font-mono-tabular text-[11px] text-[#F6F4EF]/48">
              <span>2 hrs</span>
              <span>15 hrs</span>
              <span>30 hrs</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {HOURS_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setWeeklyHours(preset)}
                className={`font-mono-tabular px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  weeklyHours === preset
                    ? 'bg-[#C7F36B] text-[#0B1220]'
                    : 'border border-[#F6F4EF]/16 bg-[#0B1220] text-[#F6F4EF]/75 hover:border-[#C7F36B]'
                }`}
              >
                {preset}h/wk
              </button>
            ))}
          </div>
        </div>
      </section>

      {validationError && (
        <div
          role="alert"
          className="border border-[#FF8066]/60 bg-[#FF8066]/12 px-4 py-3 text-xs font-semibold text-[#FF8066]"
        >
          {validationError}
        </div>
      )}

      {/* Submit Action Bar */}
      <div className="flex flex-col gap-3 border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-[#F6F4EF]/68">
          <p className="font-semibold text-[#F6F4EF]">
            Ready to build your personalized Skill Intelligence report
          </p>
          <p className="mt-0.5 text-[#F6F4EF]/56">
            Uses live server-side Gemini AI when configured, or falls back transparently to INTERACTUP’s rule-based engine.
          </p>
        </div>

        <button
          type="submit"
          disabled={isGenerating}
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 bg-[#C7F36B] px-6 text-xs font-extrabold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] disabled:opacity-60 whitespace-nowrap cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          <span>
            {isGenerating
              ? 'Analyzing Skills & Roadmap...'
              : 'Generate Skill Gap & Career Roadmap'}
          </span>
        </button>
      </div>
    </form>
  );
}
