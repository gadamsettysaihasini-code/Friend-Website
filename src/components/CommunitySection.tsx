import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Compass,
  ExternalLink,
  Pencil,
  RotateCcw,
  Send,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  ASSETS,
  COMMUNITY_PATHWAYS,
  INTEREST_COMMUNITIES,
  SAMPLE_STUDENT_PROFILES,
  VERIFIED_CONTACT,
} from '../data/interactupData';
import {
  CANONICAL_INTERESTS,
  getInterestLabel,
} from '../services/opportunityMatchEngine';
import {
  storageService,
  type EditableStudentProfile,
} from '../services/storageService';
import { EditorialImage } from './EditorialImage';

interface CommunitySectionProps {
  onOpenJoinModal: (preselectedTrack?: string) => void;
  onJumpToMatcher: () => void;
  studentInterests: string[];
  studentName?: string;
  recommendedCircleName: string | null;
}

type CommunityViewTab = 'pathways' | 'circles' | 'profiles';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'YU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function buildDefaultEditableProfiles(
  studentName: string,
  studentInterests: string[]
): EditableStudentProfile[] {
  const cleanName = studentName.trim() || 'Your Demo Profile';
  const userCard: EditableStudentProfile = {
    id: 'student-self-demo',
    initials: getInitials(cleanName),
    name: cleanName,
    campusLabel: 'Your Campus · Editable Demo Card',
    focusRole: 'Student Builder & Community Member',
    circleName: 'Connect Circles · Pan-India',
    skills: ['Structured Thinking', 'Peer Collaboration', 'Storytelling'],
    interestTags: studentInterests.length > 0 ? studentInterests : ['strategy', 'speaking'],
    currentBuild:
      'Click "Edit Profile" to customize your campus, skills, interests, and active build for the hackathon demo.',
    accent: '#C7F36B',
    isUserProfile: true,
  };

  return [
    userCard,
    ...SAMPLE_STUDENT_PROFILES.map((p) => ({
      ...p,
      isUserProfile: false,
    })),
  ];
}

function matchesRecommendedCircle(circleName: string, recommended: string | null): boolean {
  if (!recommended) return false;
  const c = circleName.toLowerCase();
  const r = recommended.toLowerCase();
  if (r.includes('speaking') && c.includes('speaking')) return true;
  if (r.includes('connect') && c.includes('connect')) return true;
  if (r.includes('strat-x') && c.includes('strat-x')) return true;
  if (r.includes('branding') && c.includes('branding')) return true;
  return c.includes(r) || r.includes(c);
}

export function CommunitySection({
  onOpenJoinModal,
  onJumpToMatcher,
  studentInterests,
  studentName = '',
  recommendedCircleName,
}: CommunitySectionProps) {
  const [viewTab, setViewTab] = useState<CommunityViewTab>('pathways');
  const [activePathwayId, setActivePathwayId] = useState(COMMUNITY_PATHWAYS[0].id);

  // Persisted Interest Circle memberships via storageService
  const [joinedCircleIds, setJoinedCircleIds] = useState<string[]>(() =>
    storageService.getJoinedCircleIds()
  );

  // Persisted Demo Student Profile connections via storageService
  const [connectedPeerIds, setConnectedPeerIds] = useState<string[]>(() =>
    storageService.getConnectedPeerIds()
  );

  // Editable Demo Profiles persisted via storageService
  const [editableProfiles, setEditableProfiles] = useState<EditableStudentProfile[]>(() => {
    const saved = storageService.getEditableProfiles();
    if (saved && saved.length > 0) return saved;
    return buildDefaultEditableProfiles(studentName, studentInterests);
  });

  const [introPeer, setIntroPeer] = useState<EditableStudentProfile | null>(null);
  const [introSenderName, setIntroSenderName] = useState(studentName);
  const [introNote, setIntroNote] = useState('');
  const [introError, setIntroError] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Edit Profile Modal state
  const [editingProfile, setEditingProfile] = useState<EditableStudentProfile | null>(null);
  const [editName, setEditName] = useState('');
  const [editCampus, setEditCampus] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editCircle, setEditCircle] = useState('');
  const [editSkills, setEditSkills] = useState('');
  const [editBuild, setEditBuild] = useState('');
  const [editInterests, setEditInterests] = useState<string[]>([]);
  const [editError, setEditError] = useState('');

  useEffect(() => {
    storageService.saveJoinedCircleIds(joinedCircleIds);
  }, [joinedCircleIds]);

  useEffect(() => {
    storageService.saveConnectedPeerIds(connectedPeerIds);
  }, [connectedPeerIds]);

  useEffect(() => {
    storageService.saveEditableProfiles(editableProfiles);
  }, [editableProfiles]);

  useEffect(() => {
    if (!introPeer && !editingProfile) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIntroPeer(null);
        setEditingProfile(null);
      }
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [introPeer, editingProfile]);

  const showNotice = (msg: string) => {
    setFeedbackBanner(msg);
    window.setTimeout(() => setFeedbackBanner((cur) => (cur === msg ? null : cur)), 3800);
  };

  const toggleJoinCircle = (circleId: string, circleName: string) => {
    const already = joinedCircleIds.includes(circleId);
    setJoinedCircleIds((prev) =>
      already ? prev.filter((id) => id !== circleId) : [...prev, circleId]
    );
    showNotice(
      already
        ? `Left ${circleName} (demo preview).`
        : `Joined ${circleName}! Saved locally in your browser.`
    );
  };

  const handleOpenIntroModal = (profile: EditableStudentProfile) => {
    setIntroPeer(profile);
    setIntroError('');
    if (!introSenderName && studentName) {
      setIntroSenderName(studentName);
    }
    setIntroNote(
      `Hi ${profile.name.split(' ')[0]}! I saw your work in ${profile.circleName} and would love to exchange notes.`
    );
  };

  const handleOpenEditModal = (profile: EditableStudentProfile) => {
    setEditingProfile(profile);
    setEditName(profile.name);
    setEditCampus(profile.campusLabel);
    setEditRole(profile.focusRole);
    setEditCircle(profile.circleName);
    setEditSkills(profile.skills.join(', '));
    setEditBuild(profile.currentBuild);
    setEditInterests(profile.interestTags);
    setEditError('');
  };

  const toggleEditInterest = (interestId: string) => {
    setEditInterests((prev) =>
      prev.includes(interestId)
        ? prev.length > 1
          ? prev.filter((id) => id !== interestId)
          : prev
        : [...prev, interestId].slice(0, 4)
    );
  };

  const handleSaveProfileEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile) return;
    if (editName.trim().length < 2) {
      setEditError('Please enter a profile name (at least 2 characters).');
      return;
    }
    if (editCampus.trim().length < 2) {
      setEditError('Please enter a campus or city label.');
      return;
    }
    if (editBuild.trim().length < 10) {
      setEditError('Add a short description of what this student is currently building.');
      return;
    }

    const parsedSkills = editSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 5);

    const updated: EditableStudentProfile = {
      ...editingProfile,
      name: editName.trim(),
      initials: getInitials(editName),
      campusLabel: editCampus.trim(),
      focusRole: editRole.trim() || 'Community Member',
      circleName: editCircle.trim() || 'Connect Circles',
      skills: parsedSkills.length > 0 ? parsedSkills : ['Peer Collaboration'],
      interestTags: editInterests.length > 0 ? editInterests : ['strategy'],
      currentBuild: editBuild.trim(),
    };

    setEditableProfiles((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    setEditingProfile(null);
    setEditError('');
    showNotice(`Updated demo profile for ${updated.name} (saved locally).`);
  };

  const handleResetDemoProfiles = () => {
    storageService.resetEditableProfiles();
    setEditableProfiles(buildDefaultEditableProfiles(studentName, studentInterests));
    showNotice('Demo student profiles restored to defaults.');
  };

  const handleSendIntro = (e: React.FormEvent) => {
    e.preventDefault();
    if (!introPeer) return;
    if (introSenderName.trim().length < 2) {
      setIntroError('Enter your name so your peer knows who reached out.');
      return;
    }
    if (introNote.trim().length < 10) {
      setIntroError('Write a brief 1–2 line introduction (at least 10 characters).');
      return;
    }

    if (!connectedPeerIds.includes(introPeer.id)) {
      setConnectedPeerIds((prev) => [...prev, introPeer.id]);
    }
    const peerName = introPeer.name;
    setIntroPeer(null);
    setIntroError('');
    showNotice(`Demo intro sent to ${peerName} — saved in your local Connections preview.`);
  };

  const activePathway =
    COMMUNITY_PATHWAYS.find((p) => p.id === activePathwayId) ?? COMMUNITY_PATHWAYS[0];

  return (
    <section
      id="community"
      className="relative w-full max-w-full overflow-x-clip border-b border-[#0B1220]/12 bg-[#F6F4EF] py-20 text-[#0B1220] sm:py-28 lg:py-36"
    >
      <div className="swiss-grid-light pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-14">
        {/* Top Asymmetric Community Editorial Header + Photographic Diptych */}
        <div className="grid grid-cols-1 items-center gap-12 border-b border-[#0B1220]/14 pb-12 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="min-w-0 lg:col-span-7"
          >
            <div className="flex items-center gap-3">
              <span className="font-editorial italic text-2xl font-semibold text-[#375CFF]">10</span>
              <span className="h-px w-8 bg-[#0B1220]/25" aria-hidden="true" />
              <p className="font-mono-tabular text-xs font-semibold tracking-widest text-[#0B1220]/65 uppercase">
                Community · Pathways, Circles & Student Profiles
              </p>
            </div>
            <h2 className="font-display mt-4 max-w-2xl text-balance text-3xl font-extrabold leading-[1.02] tracking-[-0.035em] text-[#0B1220] sm:text-5xl lg:text-[3.5rem]">
              Find your seat. Build with peers who{' '}
              <span className="font-editorial italic font-semibold text-[#375CFF]">
                actually show up.
              </span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#0B1220]/75 sm:text-lg">
              Explore structured entry pathways, join interest-based communities, or preview student builders across Indian campuses—with zero gatekeeping.
            </p>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={() => onOpenJoinModal(activePathway.trackPreselect)}
                data-cursor="JOIN"
                className="group inline-flex min-h-[50px] w-full shrink-0 items-center justify-center gap-2.5 bg-[#0B1220] px-7 py-3.5 text-xs font-bold tracking-wide text-[#F6F4EF] uppercase transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#375CFF] sm:w-auto cursor-pointer"
              >
                <span>Start Community Onboarding</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>

              <button
                type="button"
                onClick={onJumpToMatcher}
                className="group inline-flex min-h-[50px] w-full shrink-0 items-center justify-center gap-2 border border-[#0B1220]/25 bg-white px-6 py-3.5 text-xs font-bold tracking-wide text-[#0B1220] uppercase transition-colors hover:border-[#0B1220] sm:w-auto cursor-pointer"
              >
                <Compass className="h-4 w-4 text-[#375CFF]" />
                <span>Take 3-Step Circle Matcher</span>
                <ArrowDownRight className="h-4 w-4 text-[#0B1220]/50 transition-transform group-hover:translate-y-0.5" />
              </button>
            </div>
          </motion.div>

          {/* Right 5 Columns: Art-Directed 2-Photo Community Diptych */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="min-w-0 lg:col-span-5"
          >
            <div className="relative mx-auto w-full max-w-[460px] pb-0 sm:pb-12 sm:pr-8">
              <div className="border border-[#0B1220] bg-[#0B1220] p-2.5 text-[#F6F4EF] shadow-xl sm:p-3">
                <div className="mb-2 flex items-center justify-between font-mono-tabular text-[10px] tracking-wider text-[#F6F4EF]/65">
                  <span>COMMUNITY / PAN-INDIA</span>
                  <span className="text-[#C7F36B]">PEER-LED NGO</span>
                </div>
                <EditorialImage
                  src={ASSETS.connectCircle}
                  alt="Small circle of young Indian students engaged in candid conversation inside a bright modern pavilion"
                  aspectClassName="aspect-[4/3]"
                  fallbackTitle="CONNECT CIRCLES"
                />
              </div>

              <div className="mt-4 border-2 border-[#375CFF] bg-white p-2 shadow-xl sm:absolute sm:right-0 sm:bottom-0 sm:mt-0 sm:w-52">
                <EditorialImage
                  src={ASSETS.heroEditorial}
                  alt="Indian college builders collaborating enthusiastically around a studio table"
                  aspectClassName="aspect-[16/10]"
                  fallbackTitle="CAMPUS BUILDERS"
                />
                <p className="mt-1.5 font-mono-tabular text-[10px] font-semibold text-[#0B1220]/75">
                  ZERO GATEKEEPING · OPEN INTAKE
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Architectural 3-Mode Community Switcher */}
        <div className="mt-10 flex flex-col gap-4 border-b border-[#0B1220]/12 pb-6 md:flex-row md:items-center md:justify-between">
          <div
            role="tablist"
            aria-label="Community directory views"
            className="flex flex-wrap items-center gap-2"
          >
            {[
              { id: 'pathways' as const, label: '01 · Participation Pathways' },
              {
                id: 'circles' as const,
                label: `02 · Interest Communities (${INTEREST_COMMUNITIES.length})`,
              },
              {
                id: 'profiles' as const,
                label: `03 · Student Profiles (Demo)`,
              },
            ].map((tab) => {
              const active = viewTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setViewTab(tab.id)}
                  className={`relative shrink-0 whitespace-nowrap px-4 py-2.5 text-xs font-bold tracking-wide uppercase transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0B1220] text-[#C7F36B]'
                      : 'border border-[#0B1220]/18 bg-white text-[#0B1220]/75 hover:border-[#0B1220] hover:text-[#0B1220]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 font-mono-tabular text-[11px] text-[#0B1220]/60">
            <span>CIRCLES JOINED: {joinedCircleIds.length}</span>
            <span aria-hidden="true">·</span>
            <span>PEERS CONNECTED: {connectedPeerIds.length}</span>
          </div>
        </div>

        {/* Live Action Feedback Banner */}
        <AnimatePresence>
          {feedbackBanner && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              role="status"
              className="mt-5 flex items-center gap-2.5 border border-[#0B1220] bg-[#0B1220] px-5 py-3 text-xs font-medium text-[#F6F4EF]"
            >
              <Check className="h-4 w-4 shrink-0 text-[#C7F36B]" />
              <span>{feedbackBanner}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tab Views */}
        <AnimatePresence mode="wait">
          {viewTab === 'pathways' && (
            <motion.div
              key="tab-pathways"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch"
            >
              {/* Left 5 Columns: Swiss Vertical Pathway Selector */}
              <div
                className="flex min-w-0 flex-col gap-3 lg:col-span-5"
                role="tablist"
                aria-label="Community participation pathways"
              >
                <p className="font-mono-tabular text-xs font-semibold tracking-wider text-[#0B1220]/55 uppercase">
                  Choose Your Entry Pathway
                </p>
                {COMMUNITY_PATHWAYS.map((pathway) => {
                  const isActive = pathway.id === activePathway.id;
                  return (
                    <button
                      key={pathway.id}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => setActivePathwayId(pathway.id)}
                      className={`group flex w-full items-start justify-between gap-4 border p-5 text-left transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'border-[#0B1220] bg-[#0B1220] text-[#F6F4EF]'
                          : 'border-[#0B1220]/15 bg-white text-[#0B1220] hover:border-[#0B1220]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 font-mono-tabular text-[11px] font-semibold">
                          <span style={{ color: isActive ? '#C7F36B' : '#375CFF' }}>
                            PATHWAY {pathway.index}
                          </span>
                        </div>
                        <h3 className="font-display mt-1.5 text-lg font-bold tracking-tight sm:text-xl">
                          {pathway.title}
                        </h3>
                        <p
                          className={`mt-1 text-xs leading-relaxed ${
                            isActive ? 'text-[#F6F4EF]/70' : 'text-[#0B1220]/65'
                          }`}
                        >
                          {pathway.tagline}
                        </p>
                      </div>
                      <ArrowUpRight
                        className={`mt-1 h-4 w-4 shrink-0 transition-transform duration-150 ${
                          isActive
                            ? 'text-[#C7F36B] translate-x-0.5 -translate-y-0.5'
                            : 'text-[#0B1220]/35 group-hover:text-[#0B1220]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Right 7 Columns: Active Pathway Onboarding Blueprint */}
              <div className="flex min-w-0 flex-col justify-between border border-[#0B1220] bg-[#0B1220] p-6 text-[#F6F4EF] sm:p-10 lg:col-span-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePathway.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="flex h-full flex-col justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F6F4EF]/14 pb-5">
                        <span
                          className="font-mono-tabular text-xs font-semibold uppercase tracking-wider"
                          style={{ color: activePathway.accent }}
                        >
                          PATHWAY {activePathway.index} · ONBOARDING BLUEPRINT
                        </span>
                        <span className="font-mono-tabular text-xs text-[#F6F4EF]/55">
                          {activePathway.rhythm}
                        </span>
                      </div>

                      <h3 className="font-display mt-6 text-2xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-4xl">
                        {activePathway.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#F6F4EF]/78 sm:text-base">
                        {activePathway.description}
                      </p>

                      <div className="mt-6 border-y border-[#F6F4EF]/14 py-4">
                        <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#F6F4EF]/50">
                          Ideal For
                        </span>
                        <p className="mt-1 text-sm font-semibold text-[#F6F4EF]">
                          {activePathway.audience}
                        </p>
                      </div>

                      <div className="mt-6">
                        <h4 className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#C7F36B]">
                          Your First 14 Days Inside InteractUp
                        </h4>
                        <ol className="mt-4 space-y-3">
                          {activePathway.first14Days.map((step, i) => (
                            <li
                              key={step}
                              className="flex items-start gap-3.5 text-sm leading-relaxed text-[#F6F4EF]/85"
                            >
                              <span className="font-mono-tabular flex h-6 w-6 shrink-0 items-center justify-center border border-[#C7F36B]/50 text-[11px] font-bold text-[#C7F36B]">
                                0{i + 1}
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#F6F4EF]/14 pt-6">
                      <button
                        type="button"
                        onClick={() => onOpenJoinModal(activePathway.trackPreselect)}
                        data-cursor="JOIN NOW"
                        className="inline-flex w-full shrink-0 items-center justify-center gap-2 bg-[#C7F36B] px-6 py-3.5 text-xs font-bold tracking-wide text-[#0B1220] uppercase transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] sm:w-auto cursor-pointer"
                      >
                        <span>{activePathway.ctaLabel}</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={onJumpToMatcher}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[#F6F4EF]/75 transition-colors hover:text-[#C7F36B] cursor-pointer"
                      >
                        <Compass className="h-4 w-4 text-[#C7F36B]" />
                        <span>Take 3-Step Circle Matcher</span>
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {viewTab === 'circles' && (
            <motion.div
              key="tab-circles"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 space-y-6"
            >
              {/* Interest-Based Recommendations Banner */}
              <div className="flex flex-wrap items-center justify-between gap-3 border border-[#0B1220]/15 bg-white px-5 py-4 text-xs text-[#0B1220]/75">
                <div className="flex flex-wrap items-center gap-2">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#375CFF]" />
                  <span>
                    <strong className="font-semibold text-[#0B1220]">
                      Interest-Matched Communities:
                    </strong>{' '}
                    Highlighting rooms that overlap with your active interests (
                    {studentInterests.map(getInterestLabel).join(', ') || 'General'}).
                    {recommendedCircleName && (
                      <>
                        {' '}
                        3-Step Matcher top pick:{' '}
                        <strong className="text-[#375CFF]">{recommendedCircleName}</strong>.
                      </>
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onJumpToMatcher}
                  className="shrink-0 font-mono-tabular text-[11px] font-bold text-[#375CFF] underline underline-offset-4 hover:text-[#0B1220] cursor-pointer"
                >
                  Update 3-Step Match
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {INTEREST_COMMUNITIES.map((circle) => {
                  const isJoined = joinedCircleIds.includes(circle.id);
                  const sharedInterests = circle.interestTags.filter((tag) =>
                    studentInterests.includes(tag)
                  );
                  const isOnboardingRecommended = matchesRecommendedCircle(
                    circle.name,
                    recommendedCircleName
                  );
                  return (
                    <article
                      key={circle.id}
                      className={`flex min-w-0 flex-col justify-between border p-6 transition-all duration-200 sm:p-8 ${
                        isJoined
                          ? 'border-[#0B1220] bg-[#0B1220] text-[#F6F4EF]'
                          : isOnboardingRecommended
                            ? 'border-[#375CFF] bg-white text-[#0B1220]'
                            : 'border-[#0B1220]/16 bg-white text-[#0B1220] hover:border-[#0B1220]'
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-[11px] font-semibold">
                          <span style={{ color: isJoined ? '#C7F36B' : '#375CFF' }}>
                            {circle.code} · {circle.focusTag.toUpperCase()}
                          </span>
                          <span className={isJoined ? 'text-[#F6F4EF]/65' : 'text-[#0B1220]/55'}>
                            {circle.cadence}
                          </span>
                        </div>

                        {(isOnboardingRecommended || sharedInterests.length > 0) && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                            {isOnboardingRecommended && (
                              <span className="bg-[#375CFF] px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-[#F6F4EF]">
                                RECOMMENDED FOR YOU
                              </span>
                            )}
                            {sharedInterests.length > 0 && (
                              <span className="bg-[#C7F36B] px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-[#0B1220]">
                                MATCHES: {sharedInterests.map(getInterestLabel).join(' · ')}
                              </span>
                            )}
                          </div>
                        )}

                        <h3 className="font-display mt-3 text-2xl font-extrabold tracking-tight">
                          {circle.name}
                        </h3>
                        <p
                          className={`mt-2 flex items-center gap-1.5 font-mono-tabular text-xs ${
                            isJoined ? 'text-[#C7F36B]' : 'text-[#0B1220]/60'
                          }`}
                        >
                          <Users className="h-3.5 w-3.5" />
                          <span>{circle.roomFormat}</span>
                        </p>
                        <p
                          className={`mt-4 text-sm leading-relaxed ${
                            isJoined ? 'text-[#F6F4EF]/80' : 'text-[#0B1220]/75'
                          }`}
                        >
                          {circle.description}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-2">
                          {circle.topics.map((topic) => (
                            <span
                              key={topic}
                              className={`border px-2.5 py-1 font-mono-tabular text-[11px] font-medium ${
                                isJoined
                                  ? 'border-[#F6F4EF]/20 bg-[#141D30] text-[#F6F4EF]/85'
                                  : 'border-[#0B1220]/14 bg-[#F6F4EF] text-[#0B1220]/80'
                              }`}
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div
                        className={`mt-7 flex flex-wrap items-center justify-between gap-3 border-t pt-5 ${
                          isJoined ? 'border-[#F6F4EF]/14' : 'border-[#0B1220]/12'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onOpenJoinModal(circle.name)}
                          className={`text-xs font-bold underline underline-offset-4 cursor-pointer ${
                            isJoined
                              ? 'text-[#F6F4EF]/80 hover:text-[#C7F36B]'
                              : 'text-[#375CFF] hover:text-[#0B1220]'
                          }`}
                        >
                          Official Onboarding Form
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleJoinCircle(circle.id, circle.name)}
                          aria-pressed={isJoined}
                          className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold tracking-wide uppercase transition-colors cursor-pointer ${
                            isJoined
                              ? 'bg-[#C7F36B] text-[#0B1220] hover:bg-[#F6F4EF]'
                              : 'bg-[#0B1220] text-[#F6F4EF] hover:bg-[#375CFF]'
                          }`}
                        >
                          {isJoined ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Joined Circle</span>
                            </>
                          ) : (
                            <>
                              <span>Join Circle</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </motion.div>
          )}

          {viewTab === 'profiles' && (
            <motion.div
              key="tab-profiles"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10"
            >
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-[#0B1220]/15 bg-white px-5 py-3.5 text-xs text-[#0B1220]/75">
                <span>
                  <strong className="font-semibold text-[#0B1220]">
                    Editable Student Directory (Demo Profiles · Local Storage):
                  </strong>{' '}
                  Edit your own profile card or any sample peer card, and see matching student interests highlighted live.
                </span>
                <button
                  type="button"
                  onClick={handleResetDemoProfiles}
                  className="inline-flex shrink-0 items-center gap-1.5 font-mono-tabular text-[11px] font-semibold text-[#0B1220]/65 hover:text-[#375CFF] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Demo Profiles</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {editableProfiles.map((profile) => {
                  const isConnected = connectedPeerIds.includes(profile.id);
                  const sharedInterests = profile.interestTags.filter((tag) =>
                    studentInterests.includes(tag)
                  );
                  return (
                    <article
                      key={profile.id}
                      className={`flex min-w-0 flex-col justify-between border p-6 transition-all duration-200 hover:-translate-y-0.5 ${
                        profile.isUserProfile
                          ? 'border-[#375CFF] bg-[#0B1220] text-[#F6F4EF]'
                          : 'border-[#0B1220]/16 bg-white text-[#0B1220] hover:border-[#0B1220]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3.5">
                            <div
                              className={`flex h-12 w-12 shrink-0 items-center justify-center border font-display text-sm font-extrabold ${
                                profile.isUserProfile
                                  ? 'border-[#C7F36B] bg-[#C7F36B] text-[#0B1220]'
                                  : 'border-[#0B1220] bg-[#0B1220]'
                              }`}
                              style={profile.isUserProfile ? undefined : { color: profile.accent }}
                            >
                              {profile.initials}
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-display text-lg font-extrabold tracking-tight">
                                {profile.name}
                              </h3>
                              <p
                                className={`font-mono-tabular text-[11px] ${
                                  profile.isUserProfile ? 'text-[#C7F36B]' : 'text-[#375CFF]'
                                }`}
                              >
                                {profile.campusLabel}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                            {profile.isUserProfile && (
                              <span className="bg-[#375CFF] px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-[#F6F4EF]">
                                YOUR CARD
                              </span>
                            )}
                            {isConnected && !profile.isUserProfile && (
                              <span className="inline-flex items-center gap-1 bg-[#C7F36B] px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-[#0B1220]">
                                <Check className="h-3 w-3" />
                                CONNECTED
                              </span>
                            )}
                          </div>
                        </div>

                        <p
                          className={`mt-4 text-xs font-bold ${
                            profile.isUserProfile ? 'text-[#F6F4EF]' : 'text-[#0B1220]'
                          }`}
                        >
                          {profile.focusRole} ·{' '}
                          <span
                            className={`font-normal ${
                              profile.isUserProfile ? 'text-[#F6F4EF]/65' : 'text-[#0B1220]/65'
                            }`}
                          >
                            {profile.circleName}
                          </span>
                        </p>

                        <p
                          className={`mt-2.5 border-l-2 pl-3 text-xs leading-relaxed sm:text-sm ${
                            profile.isUserProfile
                              ? 'border-[#C7F36B] text-[#F6F4EF]/82'
                              : 'border-[#375CFF] text-[#0B1220]/78'
                          }`}
                        >
                          {profile.currentBuild}
                        </p>

                        {/* Interest Match Chips */}
                        <div className="mt-4 flex flex-wrap items-center gap-1.5">
                          {profile.interestTags.map((tag) => {
                            const matched = sharedInterests.includes(tag);
                            return (
                              <span
                                key={tag}
                                className={`px-2 py-0.5 font-mono-tabular text-[10px] font-bold uppercase ${
                                  matched
                                    ? 'bg-[#C7F36B] text-[#0B1220]'
                                    : profile.isUserProfile
                                      ? 'border border-[#F6F4EF]/20 text-[#F6F4EF]/70'
                                      : 'border border-[#0B1220]/15 bg-[#F6F4EF] text-[#0B1220]/65'
                                }`}
                              >
                                {matched ? `✓ ${getInterestLabel(tag)}` : getInterestLabel(tag)}
                              </span>
                            );
                          })}
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {profile.skills.map((skill) => (
                            <span
                              key={skill}
                              className={`border px-2.5 py-1 font-mono-tabular text-[11px] font-medium ${
                                profile.isUserProfile
                                  ? 'border-[#F6F4EF]/20 bg-[#141D30] text-[#F6F4EF]/85'
                                  : 'border-[#0B1220]/14 bg-[#F6F4EF] text-[#0B1220]/80'
                              }`}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div
                        className={`mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4 ${
                          profile.isUserProfile ? 'border-[#F6F4EF]/14' : 'border-[#0B1220]/12'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(profile)}
                          className={`inline-flex items-center gap-1.5 text-xs font-bold underline underline-offset-4 cursor-pointer ${
                            profile.isUserProfile
                              ? 'text-[#C7F36B] hover:text-[#F6F4EF]'
                              : 'text-[#0B1220]/70 hover:text-[#375CFF]'
                          }`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit Profile</span>
                        </button>

                        {profile.isUserProfile ? (
                          <span className="font-mono-tabular text-[10px] uppercase text-[#C7F36B]">
                            {sharedInterests.length} Interest{sharedInterests.length === 1 ? '' : 's'} Synced
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenIntroModal(profile)}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold tracking-wide uppercase transition-colors cursor-pointer ${
                              isConnected
                                ? 'border border-[#0B1220] text-[#0B1220] hover:bg-[#0B1220] hover:text-[#F6F4EF]'
                                : 'bg-[#0B1220] text-[#F6F4EF] hover:bg-[#375CFF]'
                            }`}
                          >
                            <Send className="h-3.5 w-3.5" />
                            <span>{isConnected ? 'Send Follow-Up' : 'Connect / Send Intro'}</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Community Onboarding & Channels Strip (In-App Registration First) */}
        <div className="mt-10 grid grid-cols-1 divide-y divide-[#0B1220]/12 border border-[#0B1220]/15 bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          <button
            type="button"
            onClick={() => onOpenJoinModal()}
            className="group flex min-w-0 items-center justify-between gap-3 p-5 text-left transition-colors hover:bg-[#0B1220] hover:text-[#F6F4EF] cursor-pointer"
          >
            <div className="min-w-0">
              <p className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#375CFF] group-hover:text-[#C7F36B]">
                In-App Registration
              </p>
              <p className="font-display mt-1 truncate text-sm font-bold">Join INTERACTUP</p>
              <p className="mt-0.5 text-xs text-[#0B1220]/55 group-hover:text-[#F6F4EF]/65">
                Register directly inside this app
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#0B1220]/40 transition-colors group-hover:text-[#C7F36B]" />
          </button>

          <button
            type="button"
            onClick={onJumpToMatcher}
            className="group flex min-w-0 items-center justify-between gap-3 p-5 text-left transition-colors hover:bg-[#0B1220] hover:text-[#F6F4EF] cursor-pointer"
          >
            <div className="min-w-0">
              <p className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#375CFF] group-hover:text-[#C7F36B]">
                Circle Onboarding
              </p>
              <p className="font-display mt-1 truncate text-sm font-bold">Find Your Circle</p>
              <p className="mt-0.5 text-xs text-[#0B1220]/55 group-hover:text-[#F6F4EF]/65">
                3-step personalized cohort match
              </p>
            </div>
            <Compass className="h-4 w-4 shrink-0 text-[#0B1220]/40 transition-colors group-hover:text-[#C7F36B]" />
          </button>

          {[
            {
              label: 'National Sprints',
              value: 'Unstop Competitions',
              href: VERIFIED_CONTACT.unstopUrl,
              note: 'STRAT-X & case tracks',
            },
            {
              label: 'Community Dispatch',
              value: 'LinkedIn & Instagram',
              href: VERIFIED_CONTACT.linkedinUrl,
              note: 'Member stories & drops',
            },
          ].map((channel) => (
            <a
              key={channel.label}
              href={channel.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-w-0 items-center justify-between gap-3 p-5 transition-colors hover:bg-[#0B1220] hover:text-[#F6F4EF]"
            >
              <div className="min-w-0">
                <p className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#375CFF] group-hover:text-[#C7F36B]">
                  {channel.label}
                </p>
                <p className="font-display mt-1 truncate text-sm font-bold">{channel.value}</p>
                <p className="mt-0.5 text-xs text-[#0B1220]/55 group-hover:text-[#F6F4EF]/65">
                  {channel.note}
                </p>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 text-[#0B1220]/40 transition-colors group-hover:text-[#C7F36B]" />
            </a>
          ))}
        </div>
      </div>

      {/* Validated Peer Intro / Connect Modal */}
      <AnimatePresence>
        {introPeer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIntroPeer(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1220]/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="peer-intro-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg border border-[#0B1220] bg-[#F6F4EF] p-6 text-[#0B1220] sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#0B1220]/12 pb-4">
                <div>
                  <p className="font-mono-tabular text-[11px] font-semibold uppercase text-[#375CFF]">
                    Peer Connection Preview (Demo Profile)
                  </p>
                  <h3
                    id="peer-intro-modal-title"
                    className="font-display mt-1 text-2xl font-extrabold tracking-tight"
                  >
                    Connect with {introPeer.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#0B1220]/60">{introPeer.circleName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIntroPeer(null)}
                  aria-label="Close peer connect modal"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#0B1220]/15 text-[#0B1220] hover:bg-[#0B1220] hover:text-[#F6F4EF] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSendIntro} noValidate className="mt-5 space-y-4">
                <div>
                  <label htmlFor="intro-sender-name" className="block text-xs font-bold text-[#0B1220]">
                    Your Name *
                  </label>
                  <input
                    id="intro-sender-name"
                    type="text"
                    value={introSenderName}
                    onChange={(e) => setIntroSenderName(e.target.value)}
                    placeholder="e.g., Meera Iyer"
                    className="mt-1.5 h-11 w-full border border-[#0B1220]/20 bg-white px-3.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                  />
                </div>

                <div>
                  <label htmlFor="intro-message" className="block text-xs font-bold text-[#0B1220]">
                    Short Introduction Note *
                  </label>
                  <textarea
                    id="intro-message"
                    rows={3}
                    value={introNote}
                    onChange={(e) => setIntroNote(e.target.value)}
                    className="mt-1.5 w-full border border-[#0B1220]/20 bg-white p-3.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                  />
                </div>

                {introError && (
                  <p className="text-xs font-semibold text-[#D94326]">{introError}</p>
                )}

                <div className="flex items-center justify-end gap-3 border-t border-[#0B1220]/12 pt-4">
                  <button
                    type="button"
                    onClick={() => setIntroPeer(null)}
                    className="border border-[#0B1220]/20 px-4 py-2.5 text-xs font-semibold text-[#0B1220] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 bg-[#375CFF] px-5 py-2.5 text-xs font-bold tracking-wide text-[#F6F4EF] uppercase hover:bg-[#0B1220] cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Send Intro</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editable Demo Profile Modal */}
      <AnimatePresence>
        {editingProfile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditingProfile(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1220]/78 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[92vh] w-full max-w-xl overflow-y-auto border border-[#0B1220] bg-[#F6F4EF] p-6 text-[#0B1220] sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#0B1220]/12 pb-4">
                <div>
                  <p className="font-mono-tabular text-[11px] font-semibold uppercase text-[#375CFF]">
                    Editable Demo Profile · Persisted Locally
                  </p>
                  <h3
                    id="edit-profile-modal-title"
                    className="font-display mt-1 text-2xl font-extrabold tracking-tight"
                  >
                    Edit {editingProfile.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingProfile(null)}
                  aria-label="Close edit profile modal"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#0B1220]/15 text-[#0B1220] hover:bg-[#0B1220] hover:text-[#F6F4EF] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveProfileEdit} noValidate className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="edit-prof-name" className="block text-xs font-bold text-[#0B1220]">
                      Full Name *
                    </label>
                    <input
                      id="edit-prof-name"
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="mt-1.5 h-11 w-full border border-[#0B1220]/20 bg-white px-3.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-prof-campus" className="block text-xs font-bold text-[#0B1220]">
                      Campus / City *
                    </label>
                    <input
                      id="edit-prof-campus"
                      type="text"
                      value={editCampus}
                      onChange={(e) => setEditCampus(e.target.value)}
                      className="mt-1.5 h-11 w-full border border-[#0B1220]/20 bg-white px-3.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="edit-prof-role" className="block text-xs font-bold text-[#0B1220]">
                      Focus Role
                    </label>
                    <input
                      id="edit-prof-role"
                      type="text"
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value)}
                      className="mt-1.5 h-11 w-full border border-[#0B1220]/20 bg-white px-3.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-prof-circle" className="block text-xs font-bold text-[#0B1220]">
                      Active Circle
                    </label>
                    <input
                      id="edit-prof-circle"
                      type="text"
                      value={editCircle}
                      onChange={(e) => setEditCircle(e.target.value)}
                      className="mt-1.5 h-11 w-full border border-[#0B1220]/20 bg-white px-3.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold text-[#0B1220]">
                    Interests (Select 1–4)
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {CANONICAL_INTERESTS.map((interest) => {
                      const active = editInterests.includes(interest.id);
                      return (
                        <button
                          key={interest.id}
                          type="button"
                          onClick={() => toggleEditInterest(interest.id)}
                          aria-pressed={active}
                          className={`px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0B1220] text-[#C7F36B]'
                              : 'border border-[#0B1220]/20 bg-white text-[#0B1220]/75 hover:border-[#0B1220]'
                          }`}
                        >
                          {interest.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="edit-prof-skills" className="block text-xs font-bold text-[#0B1220]">
                    Skills (comma-separated)
                  </label>
                  <input
                    id="edit-prof-skills"
                    type="text"
                    value={editSkills}
                    onChange={(e) => setEditSkills(e.target.value)}
                    className="mt-1.5 h-11 w-full border border-[#0B1220]/20 bg-white px-3.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                  />
                </div>

                <div>
                  <label htmlFor="edit-prof-build" className="block text-xs font-bold text-[#0B1220]">
                    Currently Building / Working On *
                  </label>
                  <textarea
                    id="edit-prof-build"
                    rows={3}
                    value={editBuild}
                    onChange={(e) => setEditBuild(e.target.value)}
                    className="mt-1.5 w-full border border-[#0B1220]/20 bg-white p-3.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                  />
                </div>

                {editError && (
                  <p role="alert" className="text-xs font-semibold text-[#D94326]">
                    {editError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-3 border-t border-[#0B1220]/12 pt-4">
                  <button
                    type="button"
                    onClick={() => setEditingProfile(null)}
                    className="border border-[#0B1220]/20 px-4 py-2.5 text-xs font-semibold text-[#0B1220] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 bg-[#0B1220] px-5 py-2.5 text-xs font-bold tracking-wide text-[#C7F36B] uppercase transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Save Profile</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
