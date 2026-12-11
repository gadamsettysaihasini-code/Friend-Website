import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ExternalLink,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  STUDIO_SHOWCASE_ITEMS,
  type StudioArtifact,
  type StudioCategory,
} from '../data/interactupData';
import { EditorialImage } from './EditorialImage';
import {
  storageService,
  type StudentStudioSubmission,
} from '../services/storageService';

interface StudioShowcaseSectionProps {
  onSendArtifactToBuilder: (title: string, trackName: string) => void;
  onJoinTrack: (trackName: string) => void;
  onJumpToSkillJourney: () => void;
  onJumpToPortfolioBuilder: () => void;
}

const STUDIO_CATEGORIES: StudioCategory[] = [
  'All',
  'Strategy Decks',
  'Speaking Breakthroughs',
  'Creative Labs',
  'Community Stories',
];

const SUBMISSION_CATEGORIES: Exclude<StudioCategory, 'All'>[] = [
  'Strategy Decks',
  'Speaking Breakthroughs',
  'Creative Labs',
  'Community Stories',
];

function validateSafeHttpUrl(raw: string): { valid: boolean; normalized?: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true, normalized: undefined };
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return { valid: false };
  }
}

export function StudioShowcaseSection({
  onSendArtifactToBuilder,
  onJoinTrack,
  onJumpToSkillJourney,
  onJumpToPortfolioBuilder,
}: StudioShowcaseSectionProps) {
  const [activeCategory, setActiveCategory] = useState<StudioCategory>('All');
  const [selectedArtifact, setSelectedArtifact] = useState<StudioArtifact | null>(null);
  const [selectedSubmission, setSelectedSubmission] = useState<StudentStudioSubmission | null>(null);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);

  // Student-submitted showcase projects (persisted via modular storageService)
  const [studentItems, setStudentItems] = useState<StudentStudioSubmission[]>(() =>
    storageService.getStudioSubmissions()
  );

  // Submission form state
  const [projTitle, setProjTitle] = useState('');
  const [projCategory, setProjCategory] =
    useState<Exclude<StudioCategory, 'All'>>('Strategy Decks');
  const [creatorName, setCreatorName] = useState('');
  const [campus, setCampus] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [challengeInput, setChallengeInput] = useState('');
  const [summary, setSummary] = useState('');
  const [deliverable, setDeliverable] = useState('');
  const [projectUrlInput, setProjectUrlInput] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [justPublishedTitle, setJustPublishedTitle] = useState<string | null>(null);

  useEffect(() => {
    storageService.saveStudioSubmissions(studentItems);
  }, [studentItems]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedArtifact(null);
        setSelectedSubmission(null);
        setSubmitModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!selectedArtifact && !selectedSubmission && !submitModalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [selectedArtifact, selectedSubmission, submitModalOpen]);

  const filteredArtifacts = useMemo(() => {
    if (activeCategory === 'All') return STUDIO_SHOWCASE_ITEMS;
    return STUDIO_SHOWCASE_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const filteredStudentItems = useMemo(() => {
    if (activeCategory === 'All') return studentItems;
    return studentItems.filter((item) => item.category === activeCategory);
  }, [activeCategory, studentItems]);

  const handleOpenSubmitModal = () => {
    setFormErrors({});
    setSubmitModalOpen(true);
  };

  const handlePublishProject = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (projTitle.trim().length < 4) {
      errs.projTitle = 'Enter a project or achievement title (at least 4 characters).';
    }
    if (creatorName.trim().length < 2) {
      errs.creatorName = 'Enter your name.';
    }
    if (summary.trim().length < 18) {
      errs.summary = 'Add a concise summary of what you built or achieved (18+ chars).';
    }
    if (deliverable.trim().length < 6) {
      errs.deliverable = 'Describe the tangible output (e.g., 6-slide deck, working prototype).';
    }
    const urlCheck = validateSafeHttpUrl(projectUrlInput);
    if (!urlCheck.valid) {
      errs.projectUrl = 'Enter a valid link starting with https:// or http:// (or leave blank).';
    }

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    const parsedSkills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);

    const newItem: StudentStudioSubmission = {
      id: `user-proj-${Date.now()}`,
      code: `YOU-0${studentItems.length + 1}`,
      title: projTitle.trim(),
      category: projCategory,
      creatorName: creatorName.trim(),
      campus: campus.trim() || 'Student Builder',
      skills: parsedSkills.length > 0 ? parsedSkills : ['Applied Craft', 'Peer Leadership'],
      summary: summary.trim(),
      challenge:
        challengeInput.trim() ||
        'Self-initiated student build created to turn classroom concepts into portfolio-ready proof.',
      deliverable: deliverable.trim(),
      projectUrl: urlCheck.normalized,
      submittedAt: new Date().toISOString(),
    };

    setStudentItems((prev) => [newItem, ...prev]);
    setJustPublishedTitle(newItem.title);
    setProjTitle('');
    setCreatorName('');
    setCampus('');
    setSkillsInput('');
    setChallengeInput('');
    setSummary('');
    setDeliverable('');
    setProjectUrlInput('');
    setFormErrors({});
    setSubmitModalOpen(false);
    window.setTimeout(() => setJustPublishedTitle(null), 4500);
  };

  const handleRemoveSubmission = (id: string) => {
    setStudentItems((prev) => prev.filter((item) => item.id !== id));
    setSelectedSubmission((cur) => (cur?.id === id ? null : cur));
  };

  const [leadItem, speakingItem, creativeItem, storyItem] = STUDIO_SHOWCASE_ITEMS;

  return (
    <section
      id="studio"
      className="relative w-full max-w-full overflow-x-clip border-b border-[#F6F4EF]/12 bg-[#0B1220] py-20 text-[#F6F4EF] sm:py-28 lg:py-36"
    >
      <div className="swiss-grid-dark pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
      <div
        className="pointer-events-none absolute top-12 right-[-6%] h-[420px] w-[420px] rounded-full opacity-20 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(55, 92, 255, 0.7) 0%, rgba(11, 18, 32, 0) 70%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-14">
        {/* Editorial Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 gap-6 border-b border-[#F6F4EF]/14 pb-10 lg:grid-cols-12 lg:items-end"
        >
          <div className="min-w-0 lg:col-span-8">
            <div className="flex items-center gap-3">
              <span className="font-editorial italic text-2xl font-semibold text-[#C7F36B]">06</span>
              <span className="h-px w-8 bg-[#F6F4EF]/25" aria-hidden="true" />
              <p className="font-mono-tabular text-xs font-semibold tracking-widest text-[#F6F4EF]/65 uppercase">
                InteractUp Studio · Student Projects & Craft Showcase
              </p>
            </div>
            <h2 className="font-display mt-4 max-w-3xl text-balance text-3xl font-extrabold leading-[1.02] tracking-[-0.035em] text-[#F6F4EF] sm:text-5xl lg:text-[3.5rem]">
              Real output built inside rooms that{' '}
              <span className="font-editorial italic font-semibold text-[#C7F36B]">
                sharpen your craft.
              </span>
            </h2>
          </div>
          <div className="min-w-0 lg:col-span-4 lg:text-right">
            <p className="text-xs leading-relaxed text-[#F6F4EF]/70 lg:ml-auto lg:max-w-sm">
              <strong className="font-semibold text-[#C7F36B]">Interactive Showcase:</strong>{' '}
              Explore illustrative student case decks and breakthroughs, or publish your own project and skills live into the Studio board.
            </p>
          </div>
        </motion.div>

        {/* Filter Controls + Submit Project CTA + Studio Quick Links */}
        <div className="mt-8 flex flex-col gap-4 border-b border-[#F6F4EF]/12 pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter studio showcase artifacts"
            className="flex flex-wrap items-center gap-2"
          >
            {STUDIO_CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`relative shrink-0 whitespace-nowrap px-4 py-2 text-xs font-bold tracking-wide transition-colors cursor-pointer ${
                    active
                      ? 'text-[#0B1220]'
                      : 'border border-[#F6F4EF]/18 bg-[#141D30]/65 text-[#F6F4EF]/75 hover:border-[#C7F36B]/70 hover:text-[#F6F4EF]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="studio-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-[#C7F36B]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <button
              type="button"
              onClick={handleOpenSubmitModal}
              data-cursor="PUBLISH"
              className="inline-flex shrink-0 items-center gap-1.5 bg-[#375CFF] px-4 py-2 text-xs font-bold tracking-wide text-[#F6F4EF] uppercase transition-colors hover:bg-[#C7F36B] hover:text-[#0B1220] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Submit Your Project</span>
            </button>
            <button
              type="button"
              onClick={onJumpToSkillJourney}
              className="inline-flex items-center gap-1.5 font-semibold text-[#F6F4EF]/75 transition-colors hover:text-[#C7F36B] cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5 text-[#375CFF]" />
              <span>Skill Journey</span>
            </button>
            <span className="text-[#F6F4EF]/25" aria-hidden="true">/</span>
            <button
              type="button"
              onClick={onJumpToPortfolioBuilder}
              className="inline-flex items-center gap-1.5 font-semibold text-[#C7F36B] transition-colors hover:text-[#F6F4EF] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Portfolio Builder</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Live Publish Confirmation Banner */}
        <AnimatePresence>
          {justPublishedTitle && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              role="status"
              className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-[#C7F36B] bg-[#C7F36B]/12 px-5 py-3.5 text-xs text-[#F6F4EF]"
            >
              <span className="flex items-center gap-2 font-semibold">
                <Check className="h-4 w-4 text-[#C7F36B]" />
                <span>
                  Published <strong className="text-[#C7F36B]">“{justPublishedTitle}”</strong> to your local Studio Showcase.
                </span>
              </span>
              <span className="font-mono-tabular text-[11px] text-[#F6F4EF]/65">
                SAVED IN BROWSER · DEMO SUBMISSION
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Student-Submitted Projects Band (Appears when user submits projects) */}
        {filteredStudentItems.length > 0 && (
          <div className="mt-8 border border-[#C7F36B]/55 bg-[#141D30] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F6F4EF]/14 pb-4">
              <div>
                <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#C7F36B]">
                  Your Published Studio Projects ({filteredStudentItems.length}) · Local Demo
                </p>
                <p className="mt-1 text-xs text-[#F6F4EF]/68">
                  Saved in your browser so you can showcase projects, skills, and achievements or turn them into a LinkedIn narrative.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenSubmitModal}
                className="inline-flex items-center gap-1.5 border border-[#C7F36B] px-3.5 py-2 text-xs font-bold text-[#C7F36B] transition-colors hover:bg-[#C7F36B] hover:text-[#0B1220] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Another</span>
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              {filteredStudentItems.map((sub) => (
                <article
                  key={sub.id}
                  className="flex min-w-0 flex-col justify-between border border-[#F6F4EF]/16 bg-[#0B1220] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono-tabular text-[11px]">
                      <span className="font-semibold text-[#C7F36B]">
                        {sub.code} · {sub.category.toUpperCase()}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSubmission(sub.id)}
                        aria-label={`Remove ${sub.title}`}
                        className="inline-flex h-7 w-7 items-center justify-center border border-[#F6F4EF]/18 text-[#F6F4EF]/55 transition-colors hover:border-[#FF8066] hover:text-[#FF8066] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedSubmission(sub)}
                      className="mt-2.5 text-left font-display text-xl font-extrabold tracking-tight text-[#F6F4EF] transition-colors hover:text-[#C7F36B] cursor-pointer"
                    >
                      {sub.title}
                    </button>
                    <p className="mt-1 font-mono-tabular text-[11px] text-[#F6F4EF]/55">
                      {sub.creatorName} · {sub.campus}
                    </p>
                    <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#F6F4EF]/78 sm:text-sm">
                      {sub.summary}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {sub.skills.map((skill) => (
                        <span
                          key={skill}
                          className="border border-[#375CFF]/60 bg-[#375CFF]/15 px-2.5 py-0.5 font-mono-tabular text-[10px] font-semibold text-[#F6F4EF]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F6F4EF]/12 pt-4">
                    <span className="truncate text-xs font-medium text-[#C7F36B]">
                      Output: {sub.deliverable}
                    </span>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedSubmission(sub)}
                        className="inline-flex shrink-0 items-center gap-1.5 border border-[#C7F36B]/55 px-3 py-1.5 text-xs font-bold text-[#C7F36B] transition-colors hover:bg-[#C7F36B] hover:text-[#0B1220] cursor-pointer"
                      >
                        <span>View Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSendArtifactToBuilder(sub.title, sub.category)}
                        className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#F6F4EF]/80 underline decoration-[#375CFF] underline-offset-4 hover:text-[#C7F36B] cursor-pointer"
                      >
                        <span>Draft Post</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Asymmetric Exhibition Layout (All) or Focused Spotlight (Filtered) */}
        <AnimatePresence mode="wait">
          {activeCategory !== 'All' ? (
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 space-y-8"
            >
              {filteredArtifacts.map((item) => (
                <article
                  key={item.id}
                  className="grid grid-cols-1 items-stretch border border-[#C7F36B]/50 bg-[#141D30] lg:grid-cols-12"
                >
                  <div
                    onClick={() => setSelectedArtifact(item)}
                    data-cursor="OPEN CASE"
                    className="min-w-0 cursor-pointer overflow-hidden lg:col-span-6"
                  >
                    <EditorialImage
                      src={item.image}
                      alt={item.imageAlt}
                      aspectClassName="aspect-[16/10] lg:h-full lg:aspect-auto"
                      fallbackTitle={item.title}
                    />
                  </div>
                  <div className="flex min-w-0 flex-col justify-between p-6 sm:p-10 lg:col-span-6">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-xs">
                        <span style={{ color: item.accent }} className="font-semibold">
                          {item.code} · {item.category.toUpperCase()}
                        </span>
                        <span className="text-[#F6F4EF]/55">{item.creatorRole}</span>
                      </div>
                      <h3 className="font-display mt-4 text-2xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-4xl">
                        {item.title}
                      </h3>
                      <p className="mt-4 text-sm leading-relaxed text-[#F6F4EF]/78 sm:text-base">
                        {item.summary}
                      </p>
                      <div className="mt-6 border-t border-[#F6F4EF]/14 pt-4 text-xs text-[#F6F4EF]/75">
                        <span className="font-mono-tabular text-[11px] uppercase text-[#C7F36B]">
                          Deliverable:{' '}
                        </span>
                        {item.deliverable}
                      </div>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedArtifact(item)}
                        className="inline-flex items-center gap-2 bg-[#C7F36B] px-5 py-3 text-xs font-bold tracking-wide text-[#0B1220] uppercase transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                      >
                        <span>Inspect Full Artifact</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSendArtifactToBuilder(item.title, item.trackName)}
                        className="inline-flex items-center gap-2 border border-[#F6F4EF]/30 px-5 py-3 text-xs font-semibold text-[#F6F4EF] transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
                      >
                        <span>Draft Post From Case</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="all-studio"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="mt-12 space-y-8"
            >
              {/* ROW 1: Lead Featured Strategy Artifact (7/5 Editorial Contact-Sheet Spread) */}
              <motion.article
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="group grid grid-cols-1 items-stretch border border-[#F6F4EF]/16 bg-[#141D30] lg:grid-cols-12"
              >
                <div
                  onClick={() => setSelectedArtifact(leadItem)}
                  data-cursor="INSPECT"
                  className="min-w-0 cursor-pointer bg-[#F6F4EF] p-3 text-[#0B1220] sm:p-4 lg:col-span-7"
                >
                  <div className="mb-2 flex items-center justify-between font-mono-tabular text-[10px] font-semibold text-[#0B1220]/70">
                    <span>STUDIO ARCHIVE / {leadItem.code}</span>
                    <span className="text-[#375CFF]">FEATURED PROJECT</span>
                  </div>
                  <EditorialImage
                    src={leadItem.image}
                    alt={leadItem.imageAlt}
                    aspectClassName="aspect-[16/10]"
                    className="group-hover:[&_img]:scale-[1.03]"
                    fallbackTitle={leadItem.title}
                  />
                </div>

                <div className="flex min-w-0 flex-col justify-between p-6 sm:p-10 lg:col-span-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-[11px]">
                      <span className="font-semibold text-[#C7F36B]">
                        {leadItem.code} · {leadItem.category.toUpperCase()}
                      </span>
                      <span className="text-[#F6F4EF]/55">48-HR SPRINT</span>
                    </div>
                    <h3 className="font-display mt-4 text-2xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-3xl">
                      {leadItem.title}
                    </h3>
                    <p className="mt-2 font-mono-tabular text-[11px] text-[#F6F4EF]/55">
                      {leadItem.creatorRole}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-[#F6F4EF]/78">
                      {leadItem.summary}
                    </p>

                    <div className="mt-5 border-t border-[#F6F4EF]/12 pt-4 text-xs text-[#F6F4EF]/75">
                      <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#C7F36B]">
                        Tangible Output
                      </span>
                      <p className="mt-1 font-medium text-[#F6F4EF]">{leadItem.deliverable}</p>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#F6F4EF]/14 pt-5">
                    <button
                      type="button"
                      onClick={() => onSendArtifactToBuilder(leadItem.title, leadItem.trackName)}
                      className="text-xs font-semibold text-[#C7F36B] underline underline-offset-4 hover:text-[#F6F4EF] cursor-pointer"
                    >
                      Use in Portfolio Builder
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedArtifact(leadItem)}
                      className="inline-flex shrink-0 items-center gap-2 bg-[#C7F36B] px-5 py-2.5 text-xs font-bold tracking-wide text-[#0B1220] uppercase transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                    >
                      <span>Inspect Case</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.article>

              {/* ROW 2: Asymmetric Editorial Mosaic */}
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <motion.article
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="group flex min-w-0 flex-col justify-between border border-[#F6F4EF]/16 bg-[#141D30] transition-colors hover:border-[#FF8066] lg:col-span-5"
                >
                  <div>
                    <div
                      onClick={() => setSelectedArtifact(speakingItem)}
                      data-cursor="STORY"
                      className="cursor-pointer overflow-hidden p-5 pb-0 sm:p-6 sm:pb-0"
                    >
                      <EditorialImage
                        src={speakingItem.image}
                        alt={speakingItem.imageAlt}
                        aspectClassName="aspect-[4/3]"
                        className="group-hover:[&_img]:scale-[1.035]"
                        fallbackTitle={speakingItem.title}
                      />
                    </div>
                    <div className="p-6 sm:p-7">
                      <span className="font-mono-tabular text-[11px] font-semibold text-[#FF8066]">
                        {speakingItem.code} · {speakingItem.category.toUpperCase()}
                      </span>
                      <h3 className="font-display mt-2.5 text-2xl font-extrabold tracking-tight text-[#F6F4EF]">
                        {speakingItem.title}
                      </h3>
                      <p className="mt-2 text-xs text-[#F6F4EF]/55">{speakingItem.creatorRole}</p>

                      {speakingItem.pullQuote && (
                        <blockquote className="font-editorial italic mt-5 border-l-2 border-[#FF8066] pl-4 text-base leading-snug text-[#F6F4EF]/90">
                          {speakingItem.pullQuote}
                        </blockquote>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-[#F6F4EF]/12 px-6 py-4 sm:px-7">
                    <span className="font-mono-tabular text-[11px] text-[#F6F4EF]/55">
                      8-Week Voice Arc
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedArtifact(speakingItem)}
                      className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#FF8066] underline underline-offset-4 hover:text-[#C7F36B] cursor-pointer"
                    >
                      <span>Read Breakdown</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.article>

                <div className="flex min-w-0 flex-col gap-8 lg:col-span-7">
                  <motion.article
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                    className="group grid flex-1 grid-cols-1 items-stretch border border-[#375CFF] bg-[#375CFF] text-[#F6F4EF] sm:grid-cols-12"
                  >
                    <div
                      onClick={() => setSelectedArtifact(creativeItem)}
                      data-cursor="CREATIVE LAB"
                      className="min-w-0 cursor-pointer overflow-hidden p-3 sm:col-span-5 sm:p-4"
                    >
                      <EditorialImage
                        src={creativeItem.image}
                        alt={creativeItem.imageAlt}
                        aspectClassName="aspect-[4/3] sm:h-full sm:aspect-auto"
                        className="group-hover:[&_img]:scale-[1.04]"
                        fallbackTitle={creativeItem.title}
                      />
                    </div>
                    <div className="flex min-w-0 flex-col justify-between p-6 sm:col-span-7">
                      <div>
                        <span className="font-mono-tabular text-[11px] font-semibold text-[#C7F36B]">
                          {creativeItem.code} · {creativeItem.category.toUpperCase()}
                        </span>
                        <h3 className="font-display mt-2 text-xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-2xl">
                          {creativeItem.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#F6F4EF]/88">
                          {creativeItem.summary}
                        </p>
                      </div>
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F6F4EF]/20 pt-4">
                        <span className="font-mono-tabular text-[11px] text-[#F6F4EF]/80">
                          {creativeItem.creatorRole}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedArtifact(creativeItem)}
                          className="inline-flex shrink-0 items-center gap-1.5 bg-[#0B1220] px-4 py-2 text-xs font-bold text-[#C7F36B] transition-colors hover:bg-[#C7F36B] hover:text-[#0B1220] cursor-pointer"
                        >
                          <span>View Deck</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.article>

                  <motion.article
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                    className="group grid flex-1 grid-cols-1 items-stretch border border-[#F6F4EF] bg-[#F6F4EF] text-[#0B1220] sm:grid-cols-12"
                  >
                    <div className="flex min-w-0 flex-col justify-between p-6 sm:col-span-7">
                      <div>
                        <span className="font-mono-tabular text-[11px] font-semibold text-[#375CFF]">
                          {storyItem.code} · {storyItem.category.toUpperCase()}
                        </span>
                        <h3 className="font-display mt-2 text-xl font-extrabold tracking-tight text-[#0B1220] sm:text-2xl">
                          {storyItem.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#0B1220]/75">
                          {storyItem.summary}
                        </p>
                      </div>
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#0B1220]/12 pt-4">
                        <button
                          type="button"
                          onClick={() => onSendArtifactToBuilder(storyItem.title, storyItem.trackName)}
                          className="text-xs font-bold text-[#375CFF] underline underline-offset-4 hover:text-[#0B1220] cursor-pointer"
                        >
                          Try Portfolio Builder
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedArtifact(storyItem)}
                          className="inline-flex shrink-0 items-center gap-1.5 bg-[#0B1220] px-4 py-2 text-xs font-bold text-[#F6F4EF] transition-colors hover:bg-[#375CFF] cursor-pointer"
                        >
                          <span>Inspect Story</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div
                      onClick={() => setSelectedArtifact(storyItem)}
                      data-cursor="STORY"
                      className="min-w-0 cursor-pointer overflow-hidden p-3 sm:col-span-5 sm:p-4"
                    >
                      <EditorialImage
                        src={storyItem.image}
                        alt={storyItem.imageAlt}
                        aspectClassName="aspect-[4/3] sm:h-full sm:aspect-auto"
                        className="group-hover:[&_img]:scale-[1.04]"
                        fallbackTitle={storyItem.title}
                      />
                    </div>
                  </motion.article>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Studio Artifact Case Brief Modal */}
      <AnimatePresence>
        {selectedArtifact && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedArtifact(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1220]/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="studio-artifact-title"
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
                    {selectedArtifact.code} · {selectedArtifact.category.toUpperCase()}
                  </p>
                  <h3
                    id="studio-artifact-title"
                    className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl"
                  >
                    {selectedArtifact.title}
                  </h3>
                  <p className="mt-1 font-mono-tabular text-[11px] text-[#0B1220]/55">
                    {selectedArtifact.creatorRole}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedArtifact(null)}
                  aria-label="Close studio artifact"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#0B1220]/15 text-[#0B1220] transition-colors hover:bg-[#0B1220] hover:text-[#F6F4EF] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 space-y-6">
                <EditorialImage
                  src={selectedArtifact.image}
                  alt={selectedArtifact.imageAlt}
                  aspectClassName="aspect-[16/9]"
                  fallbackTitle={selectedArtifact.title}
                />

                <div>
                  <h4 className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#0B1220]/55">
                    The Starting Challenge
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#0B1220]/82 sm:text-base">
                    {selectedArtifact.challenge}
                  </p>
                </div>

                <div>
                  <h4 className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#0B1220]/55">
                    How It Was Built Inside InteractUp
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {selectedArtifact.process.map((step) => (
                      <li key={step} className="flex items-start gap-3 text-sm text-[#0B1220]/85">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#375CFF]" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border border-[#0B1220]/15 bg-[#0B1220] p-4 text-[#F6F4EF]">
                  <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#C7F36B]">
                    Studio Deliverable
                  </span>
                  <p className="mt-1 text-sm font-semibold">{selectedArtifact.deliverable}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#0B1220]/12 pt-5">
                  <button
                    type="button"
                    onClick={() => {
                      const title = selectedArtifact.title;
                      const track = selectedArtifact.trackName;
                      setSelectedArtifact(null);
                      onSendArtifactToBuilder(title, track);
                    }}
                    className="inline-flex items-center gap-2 border border-[#0B1220] px-4 py-2.5 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#0B1220] hover:text-[#F6F4EF] cursor-pointer"
                  >
                    <span>Draft LinkedIn Post</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const track = selectedArtifact.trackName;
                      setSelectedArtifact(null);
                      onJoinTrack(track);
                    }}
                    className="inline-flex items-center gap-2 bg-[#375CFF] px-5 py-2.5 text-xs font-bold text-[#F6F4EF] transition-colors hover:bg-[#0B1220] cursor-pointer"
                  >
                    <span>Join {selectedArtifact.trackName}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Validated Student Project Submission Modal */}
      <AnimatePresence>
        {submitModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSubmitModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1220]/82 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="studio-submit-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-[#0B1220] bg-[#F6F4EF] p-6 text-[#0B1220] sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#0B1220]/12 pb-4">
                <div>
                  <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#375CFF]">
                    InteractUp Studio · Publish Student Work (Local Demo)
                  </p>
                  <h3
                    id="studio-submit-title"
                    className="font-display mt-1.5 text-2xl font-extrabold tracking-tight"
                  >
                    Showcase your project or achievement
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmitModalOpen(false)}
                  aria-label="Close project submission modal"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#0B1220]/15 text-[#0B1220] hover:bg-[#0B1220] hover:text-[#F6F4EF] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handlePublishProject} noValidate className="mt-5 space-y-4">
                <div>
                  <label htmlFor="sub-title" className="block text-xs font-bold text-[#0B1220]">
                    Project / Achievement Title *
                  </label>
                  <input
                    id="sub-title"
                    type="text"
                    value={projTitle}
                    onChange={(e) => setProjTitle(e.target.value)}
                    placeholder="e.g., Campus Zero-Waste Case Strategy Deck"
                    className="mt-1.5 h-11 w-full border border-[#0B1220]/20 bg-white px-3.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                  />
                  {formErrors.projTitle && (
                    <p className="mt-1 text-xs font-medium text-[#D94326]">{formErrors.projTitle}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="sub-category" className="block text-xs font-bold text-[#0B1220]">
                      Studio Category
                    </label>
                    <select
                      id="sub-category"
                      value={projCategory}
                      onChange={(e) =>
                        setProjCategory(e.target.value as Exclude<StudioCategory, 'All'>)
                      }
                      className="mt-1.5 h-11 w-full border border-[#0B1220]/20 bg-white px-3 text-sm text-[#0B1220] focus:border-[#375CFF]"
                    >
                      {SUBMISSION_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="sub-skills" className="block text-xs font-bold text-[#0B1220]">
                      Skills Demonstrated (comma-separated)
                    </label>
                    <input
                      id="sub-skills"
                      type="text"
                      value={skillsInput}
                      onChange={(e) => setSkillsInput(e.target.value)}
                      placeholder="e.g., Strategy, React, Public Speaking"
                      className="mt-1.5 h-11 w-full border border-[#0B1220]/20 bg-white px-3.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="sub-creator" className="block text-xs font-bold text-[#0B1220]">
                      Your Name *
                    </label>
                    <input
                      id="sub-creator"
                      type="text"
                      value={creatorName}
                      onChange={(e) => setCreatorName(e.target.value)}
                      placeholder="e.g., Kabir Sharma"
                      className="mt-1.5 h-11 w-full border border-[#0B1220]/20 bg-white px-3.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                    />
                    {formErrors.creatorName && (
                      <p className="mt-1 text-xs font-medium text-[#D94326]">
                        {formErrors.creatorName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="sub-campus" className="block text-xs font-bold text-[#0B1220]">
                      College / City (Optional)
                    </label>
                    <input
                      id="sub-campus"
                      type="text"
                      value={campus}
                      onChange={(e) => setCampus(e.target.value)}
                      placeholder="e.g., Delhi University"
                      className="mt-1.5 h-11 w-full border border-[#0B1220]/20 bg-white px-3.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="sub-summary" className="block text-xs font-bold text-[#0B1220]">
                    What You Built & Learned *
                  </label>
                  <textarea
                    id="sub-summary"
                    rows={3}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Share the challenge you tackled, how you collaborated, and the breakthrough..."
                    className="mt-1.5 w-full border border-[#0B1220]/20 bg-white p-3.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                  />
                  {formErrors.summary && (
                    <p className="mt-1 text-xs font-medium text-[#D94326]">{formErrors.summary}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="sub-challenge" className="block text-xs font-bold text-[#0B1220]">
                    Problem / Context Tackled (Optional)
                  </label>
                  <input
                    id="sub-challenge"
                    type="text"
                    value={challengeInput}
                    onChange={(e) => setChallengeInput(e.target.value)}
                    placeholder="e.g., Campus clubs lacked a shared waste-tracking audit framework"
                    className="mt-1.5 h-11 w-full border border-[#0B1220]/20 bg-white px-3.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                  />
                </div>

                <div>
                  <label htmlFor="sub-deliverable" className="block text-xs font-bold text-[#0B1220]">
                    Tangible Deliverable / Proof *
                  </label>
                  <input
                    id="sub-deliverable"
                    type="text"
                    value={deliverable}
                    onChange={(e) => setDeliverable(e.target.value)}
                    placeholder="e.g., 6-slide executive deck + live Q&A defense"
                    className="mt-1.5 h-11 w-full border border-[#0B1220]/20 bg-white px-3.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                  />
                  {formErrors.deliverable && (
                    <p className="mt-1 text-xs font-medium text-[#D94326]">
                      {formErrors.deliverable}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="sub-url" className="block text-xs font-bold text-[#0B1220]">
                    Project Link — GitHub, Notion, Deck, or Demo (Optional)
                  </label>
                  <input
                    id="sub-url"
                    type="url"
                    value={projectUrlInput}
                    onChange={(e) => setProjectUrlInput(e.target.value)}
                    placeholder="https://github.com/your-handle/project"
                    className="mt-1.5 h-11 w-full border border-[#0B1220]/20 bg-white px-3.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                  />
                  {formErrors.projectUrl && (
                    <p className="mt-1 text-xs font-medium text-[#D94326]">
                      {formErrors.projectUrl}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#0B1220]/12 pt-5">
                  <button
                    type="button"
                    onClick={() => setSubmitModalOpen(false)}
                    className="border border-[#0B1220]/20 px-5 py-2.5 text-xs font-semibold text-[#0B1220] hover:border-[#0B1220] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 bg-[#0B1220] px-6 py-2.5 text-xs font-bold tracking-wide text-[#C7F36B] uppercase transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                  >
                    <span>Publish to Studio</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Student-Submitted Project Detail Modal */}
      <AnimatePresence>
        {selectedSubmission && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedSubmission(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1220]/82 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-submission-detail-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#0B1220] bg-[#F6F4EF] p-6 text-[#0B1220] sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#0B1220]/12 pb-5">
                <div>
                  <p className="font-mono-tabular text-xs font-semibold text-[#375CFF]">
                    {selectedSubmission.code} · {selectedSubmission.category.toUpperCase()} · STUDENT SUBMISSION
                  </p>
                  <h3
                    id="student-submission-detail-title"
                    className="font-display mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl"
                  >
                    {selectedSubmission.title}
                  </h3>
                  <p className="mt-1 font-mono-tabular text-[11px] text-[#0B1220]/60">
                    Built by {selectedSubmission.creatorName} · {selectedSubmission.campus}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSubmission(null)}
                  aria-label="Close student project detail"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#0B1220]/15 text-[#0B1220] hover:bg-[#0B1220] hover:text-[#F6F4EF] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 space-y-6">
                <div>
                  <h4 className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#0B1220]/55">
                    Problem / Context
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#0B1220]/82">
                    {selectedSubmission.challenge}
                  </p>
                </div>

                <div>
                  <h4 className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#0B1220]/55">
                    What Was Built & Learned
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#0B1220]/85 sm:text-base">
                    {selectedSubmission.summary}
                  </p>
                </div>

                <div>
                  <h4 className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#0B1220]/55">
                    Skills Demonstrated
                  </h4>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {selectedSubmission.skills.map((skill) => (
                      <span
                        key={skill}
                        className="border border-[#0B1220]/20 bg-white px-3 py-1 font-mono-tabular text-xs font-semibold text-[#0B1220]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border border-[#0B1220]/15 bg-[#0B1220] p-4 text-[#F6F4EF]">
                  <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#C7F36B]">
                    Tangible Deliverable
                  </span>
                  <p className="mt-1 text-sm font-semibold">{selectedSubmission.deliverable}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#0B1220]/12 pt-5">
                  <button
                    type="button"
                    onClick={() => handleRemoveSubmission(selectedSubmission.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove Submission</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-3">
                    {selectedSubmission.projectUrl && (
                      <a
                        href={selectedSubmission.projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 border border-[#0B1220] px-4 py-2.5 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#0B1220] hover:text-[#F6F4EF]"
                      >
                        <span>Open Project Link</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const title = selectedSubmission.title;
                        const cat = selectedSubmission.category;
                        setSelectedSubmission(null);
                        onSendArtifactToBuilder(title, cat);
                      }}
                      className="inline-flex items-center gap-2 bg-[#375CFF] px-5 py-2.5 text-xs font-bold text-[#F6F4EF] transition-colors hover:bg-[#0B1220] cursor-pointer"
                    >
                      <span>Draft LinkedIn Post</span>
                      <ArrowRight className="h-3.5 w-3.5" />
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
