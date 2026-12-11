import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowUpDown,
  Award,
  Bookmark,
  BookmarkCheck,
  Building2,
  Calendar,
  Check,
  Clock,
  ExternalLink,
  Globe,
  Info,
  Link2Off,
  MapPin,
  Pencil,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  CATALOG_LAST_VERIFIED_ISO,
  type DashboardOppCategory,
  type DashboardOpportunity,
} from '../../data/dashboardData';
import type { MemberProfile } from '../../services/storageService';
import {
  evaluateOpportunityLifecycle,
  formatIsoDateDisplay,
  getTodayLocalIso,
  type EvaluatedOpportunity,
  type OpportunityLifecycleStatus,
} from '../../utils/opportunityLifecycle';
import { OpportunityAdminModal } from './OpportunityAdminModal';

export type OpportunityHubSection = 'explore' | 'saved';
type HubViewTab = OpportunityLifecycleStatus | 'saved';
type SortOption = 'deadline-asc' | 'deadline-desc' | 'category-asc' | 'recommended';

interface DashboardOpportunitiesTabProps {
  member: MemberProfile;
  opportunities: DashboardOpportunity[];
  savedOpportunityIds: string[];
  initialSection?: OpportunityHubSection;
  onToggleSaveOpportunity: (oppId: string, oppTitle: string) => void;
  onClearSavedOpportunities: () => void;
  onLogInterestApplication: (oppTitle: string) => void;
  onAddOpportunity: (opp: DashboardOpportunity) => void;
  onUpdateOpportunity: (opp: DashboardOpportunity) => void;
  onDeleteOpportunity: (oppId: string, oppTitle: string) => void;
  onResetOpportunities: () => void;
}

const CATEGORIES: DashboardOppCategory[] = [
  'All',
  'Internships',
  'Hackathons',
  'Competitions',
  'Scholarships',
  'Workshops',
  'Student Ambassador Programs',
];

const CATEGORY_ACCENT: Record<Exclude<DashboardOppCategory, 'All'>, string> = {
  Internships: '#C7F36B',
  Hackathons: '#375CFF',
  Competitions: '#FF8066',
  Scholarships: '#C7F36B',
  Workshops: '#6FA3FF',
  'Student Ambassador Programs': '#375CFF',
};

function compareDeadlineAsc(a: DashboardOpportunity, b: DashboardOpportunity): number {
  const aIso = a.deadlineIso ?? '9999-12-31';
  const bIso = b.deadlineIso ?? '9999-12-31';
  return aIso.localeCompare(bIso);
}

function compareDeadlineDesc(a: DashboardOpportunity, b: DashboardOpportunity): number {
  const aIso = a.deadlineIso ?? '0000-01-01';
  const bIso = b.deadlineIso ?? '0000-01-01';
  return bIso.localeCompare(aIso);
}

function getStatusPillClasses(status: OpportunityLifecycleStatus): string {
  if (status === 'active') return 'border-[#C7F36B]/45 bg-[#C7F36B]/12 text-[#C7F36B]';
  if (status === 'upcoming') return 'border-[#375CFF]/55 bg-[#375CFF]/18 text-[#8DB0FF]';
  if (status === 'expired') return 'border-[#FF8066]/55 bg-[#FF8066]/14 text-[#FF8066]';
  return 'border-[#F6F4EF]/24 bg-[#F6F4EF]/8 text-[#F6F4EF]/78';
}

function OpportunityCardSkeleton() {
  return (
    <div
      className="flex h-[368px] flex-col justify-between border border-[#F6F4EF]/10 bg-[#111B2E]"
      aria-hidden="true"
    >
      <div className="h-[2px] w-full bg-[#F6F4EF]/12" />
      <div className="flex flex-1 flex-col justify-between p-6">
        <div className="space-y-3.5 animate-pulse">
          <div className="flex items-center justify-between gap-3">
            <div className="h-3.5 w-48 bg-[#F6F4EF]/10" />
            <div className="h-8 w-16 bg-[#F6F4EF]/10" />
          </div>
          <div className="h-5 w-4/5 bg-[#F6F4EF]/14" />
          <div className="h-3.5 w-2/5 bg-[#F6F4EF]/10" />
          <div className="space-y-2 pt-1">
            <div className="h-3.5 w-full bg-[#F6F4EF]/8" />
            <div className="h-3.5 w-5/6 bg-[#F6F4EF]/8" />
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-[#F6F4EF]/10 pt-3.5">
            <div className="h-10 bg-[#F6F4EF]/8" />
            <div className="h-10 bg-[#F6F4EF]/8" />
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-[#F6F4EF]/10 pt-4 animate-pulse">
          <div className="h-4 w-32 bg-[#F6F4EF]/10" />
          <div className="h-9 w-28 bg-[#F6F4EF]/12" />
        </div>
      </div>
    </div>
  );
}

export function DashboardOpportunitiesTab({
  member,
  opportunities,
  savedOpportunityIds,
  initialSection = 'explore',
  onToggleSaveOpportunity,
  onClearSavedOpportunities,
  onLogInterestApplication,
  onAddOpportunity,
  onUpdateOpportunity,
  onDeleteOpportunity,
  onResetOpportunities,
}: DashboardOpportunitiesTabProps) {
  const [activeView, setActiveView] = useState<HubViewTab>(
    initialSection === 'saved' ? 'saved' : 'active'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<DashboardOppCategory>('All');
  const [sortBy, setSortBy] = useState<SortOption>('deadline-asc');
  const [savedSortBy, setSavedSortBy] = useState<'deadline-asc' | 'category-asc'>('deadline-asc');
  const [confirmClearSaved, setConfirmClearSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedOppId, setSelectedOppId] = useState<string | null>(null);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminEditTarget, setAdminEditTarget] = useState<DashboardOpportunity | null>(null);
  const loadingTimerRef = useRef<number | null>(null);

  const todayIso = getTodayLocalIso();
  const todayDisplay = formatIsoDateDisplay(todayIso);
  const catalogVerifiedDisplay = formatIsoDateDisplay(CATALOG_LAST_VERIFIED_ISO);

  useEffect(() => {
    setActiveView(initialSection === 'saved' ? 'saved' : 'active');
  }, [initialSection]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedOppId && !adminModalOpen) {
        setSelectedOppId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedOppId, adminModalOpen]);

  useEffect(() => {
    return () => {
      if (loadingTimerRef.current !== null) {
        window.clearTimeout(loadingTimerRef.current);
      }
    };
  }, []);

  const triggerBriefLoading = () => {
    if (loadingTimerRef.current !== null) {
      window.clearTimeout(loadingTimerRef.current);
    }
    setIsLoading(true);
    loadingTimerRef.current = window.setTimeout(() => {
      setIsLoading(false);
      loadingTimerRef.current = null;
    }, 180);
  };

  // Dynamically evaluate every opportunity against today's date
  const evaluatedAll = useMemo<EvaluatedOpportunity[]>(
    () => opportunities.map((opp) => evaluateOpportunityLifecycle(opp)),
    [opportunities]
  );

  const selectedEval = useMemo(
    () => evaluatedAll.find((item) => item.opportunity.id === selectedOppId) ?? null,
    [evaluatedAll, selectedOppId]
  );

  const buckets = useMemo(() => {
    const active: EvaluatedOpportunity[] = [];
    const upcoming: EvaluatedOpportunity[] = [];
    const expired: EvaluatedOpportunity[] = [];
    const missingDeadline: EvaluatedOpportunity[] = [];

    for (const item of evaluatedAll) {
      if (item.status === 'active') active.push(item);
      else if (item.status === 'upcoming') upcoming.push(item);
      else if (item.status === 'expired') expired.push(item);
      else missingDeadline.push(item);
    }

    return { active, upcoming, expired, 'missing-deadline': missingDeadline };
  }, [evaluatedAll]);

  const currentLifecycleItems = useMemo<EvaluatedOpportunity[]>(() => {
    if (activeView === 'saved') return [];
    return buckets[activeView];
  }, [activeView, buckets]);

  const getInterestScore = (opp: DashboardOpportunity) =>
    opp.interestTags.filter((tag) =>
      member.areasOfInterest.some(
        (interest) =>
          interest.toLowerCase().includes(tag.toLowerCase()) ||
          tag.toLowerCase().includes(interest.toLowerCase())
      )
    ).length;

  const categoryCounts = useMemo(() => {
    const counts: Record<DashboardOppCategory, number> = {
      All: currentLifecycleItems.length,
      Internships: 0,
      Hackathons: 0,
      Competitions: 0,
      Scholarships: 0,
      Workshops: 0,
      'Student Ambassador Programs': 0,
    };
    for (const item of currentLifecycleItems) {
      counts[item.opportunity.category] += 1;
    }
    return counts;
  }, [currentLifecycleItems]);

  const soonestActiveDeadline = useMemo(() => {
    const sorted = [...buckets.active].sort((a, b) =>
      compareDeadlineAsc(a.opportunity, b.opportunity)
    );
    return sorted[0]?.opportunity.deadline ?? 'No active deadlines';
  }, [buckets.active]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = currentLifecycleItems.filter(({ opportunity: opp }) => {
      if (activeCategory !== 'All' && opp.category !== activeCategory) return false;
      if (!q) return true;
      return (
        opp.title.toLowerCase().includes(q) ||
        opp.category.toLowerCase().includes(q) ||
        opp.organizer.toLowerCase().includes(q) ||
        opp.sourceLabel.toLowerCase().includes(q) ||
        opp.eligibility.toLowerCase().includes(q) ||
        opp.summary.toLowerCase().includes(q) ||
        opp.reward.toLowerCase().includes(q) ||
        opp.mode.toLowerCase().includes(q) ||
        opp.location.toLowerCase().includes(q) ||
        opp.skills.some((s) => s.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'deadline-asc') {
        return compareDeadlineAsc(a.opportunity, b.opportunity);
      }
      if (sortBy === 'deadline-desc') {
        return compareDeadlineDesc(a.opportunity, b.opportunity);
      }
      if (sortBy === 'category-asc') {
        const catCompare = a.opportunity.category.localeCompare(b.opportunity.category);
        return catCompare !== 0 ? catCompare : compareDeadlineAsc(a.opportunity, b.opportunity);
      }
      const scoreDiff = getInterestScore(b.opportunity) - getInterestScore(a.opportunity);
      return scoreDiff !== 0 ? scoreDiff : compareDeadlineAsc(a.opportunity, b.opportunity);
    });
  }, [activeCategory, currentLifecycleItems, member.areasOfInterest, searchQuery, sortBy]);

  const savedOpportunities = useMemo(() => {
    const savedSet = new Set(savedOpportunityIds);
    return evaluatedAll
      .filter(({ opportunity }) => savedSet.has(opportunity.id))
      .sort((a, b) => {
        if (savedSortBy === 'category-asc') {
          const catCompare = a.opportunity.category.localeCompare(b.opportunity.category);
          return catCompare !== 0 ? catCompare : compareDeadlineAsc(a.opportunity, b.opportunity);
        }
        return compareDeadlineAsc(a.opportunity, b.opportunity);
      });
  }, [evaluatedAll, savedOpportunityIds, savedSortBy]);

  const handleViewChange = (nextView: HubViewTab) => {
    if (nextView === activeView) return;
    setActiveView(nextView);
    setActiveCategory('All');
    if (nextView !== 'saved') {
      triggerBriefLoading();
    }
  };

  const handleCategoryChange = (cat: DashboardOppCategory) => {
    if (cat === activeCategory) return;
    setActiveCategory(cat);
    triggerBriefLoading();
  };

  const handleSortChange = (nextSort: SortOption) => {
    setSortBy(nextSort);
    triggerBriefLoading();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    setSortBy('deadline-asc');
    triggerBriefLoading();
  };

  const handleOpenAdminNew = () => {
    setAdminEditTarget(null);
    setAdminModalOpen(true);
  };

  const handleOpenAdminEdit = (opp: DashboardOpportunity) => {
    setSelectedOppId(null);
    setAdminEditTarget(opp);
    setAdminModalOpen(true);
  };

  const renderApplyAndSourceActions = (
    evalItem: EvaluatedOpportunity,
    options: { compact?: boolean; inModal?: boolean } = {}
  ) => {
    const {
      opportunity: opp,
      status,
      verifiedApplicationUrl,
      organizationWebsiteUrl,
      informationUrl,
    } = evalItem;
    const padClass = options.compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-xs';
    const isExpired = status === 'expired';

    return (
      <div className="flex flex-wrap items-center justify-end gap-2">
        {organizationWebsiteUrl && (
          <a
            href={organizationWebsiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label={`Visit Official Website for ${opp.organizer}`}
            className={`inline-flex items-center justify-center gap-1.5 border border-[#375CFF]/65 bg-[#375CFF]/14 font-semibold text-[#F6F4EF] transition-colors hover:border-[#C7F36B] hover:bg-[#375CFF] hover:text-[#F6F4EF] whitespace-nowrap shrink-0 ${padClass}`}
          >
            <Globe className="h-3.5 w-3.5 shrink-0 text-[#6FA3FF]" aria-hidden="true" />
            <span>Visit Official Website</span>
            <ExternalLink className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />
          </a>
        )}

        {options.inModal &&
          informationUrl &&
          informationUrl !== verifiedApplicationUrl &&
          informationUrl !== organizationWebsiteUrl && (
            <a
              href={informationUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              aria-label={`View Official Information Page for ${opp.title}`}
              className={`inline-flex items-center justify-center gap-1.5 border border-[#F6F4EF]/20 bg-[#0B1220] font-semibold text-[#F6F4EF]/85 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] whitespace-nowrap shrink-0 ${padClass}`}
            >
              <Info className="h-3.5 w-3.5 shrink-0 text-[#C7F36B]" aria-hidden="true" />
              <span>Program Info</span>
              <ExternalLink className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />
            </a>
          )}

        {isExpired ? (
          <span
            role="status"
            className={`inline-flex items-center gap-1.5 border border-[#FF8066]/40 bg-[#FF8066]/10 font-semibold text-[#FF8066] whitespace-nowrap shrink-0 ${padClass}`}
          >
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Application Closed (Expired)</span>
          </span>
        ) : verifiedApplicationUrl ? (
          <a
            href={verifiedApplicationUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.stopPropagation();
              onLogInterestApplication(opp.title);
            }}
            aria-label={`Apply Now for ${opp.title} (opens ${verifiedApplicationUrl} in a new tab)`}
            className={`inline-flex items-center justify-center gap-1.5 bg-[#C7F36B] font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] whitespace-nowrap shrink-0 ${
              options.compact ? 'px-3.5 py-2 text-xs' : 'px-5 py-2.5 text-xs'
            }`}
          >
            <span>Apply Now</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
        ) : (
          <span
            role="status"
            className={`inline-flex items-center gap-1.5 border border-[#F6F4EF]/14 bg-[#0B1220]/75 font-medium text-[#F6F4EF]/65 whitespace-nowrap shrink-0 ${padClass}`}
          >
            <Link2Off className="h-3.5 w-3.5 shrink-0 text-[#FF8066]" aria-hidden="true" />
            <span>Application link currently unavailable</span>
          </span>
        )}
      </div>
    );
  };

  const renderOpportunityCard = (evalItem: EvaluatedOpportunity, showRemoveLabel = false) => {
    const { opportunity: opp, status, statusLabel, verifiedApplicationUrl } = evalItem;
    const isSaved = savedOpportunityIds.includes(opp.id);
    const matchesInterest = getInterestScore(opp) > 0;
    const categoryColor = CATEGORY_ACCENT[opp.category];
    const isExpired = status === 'expired';

    return (
      <motion.article
        layout
        key={opp.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        role="button"
        tabIndex={0}
        onClick={() => setSelectedOppId(opp.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setSelectedOppId(opp.id);
          }
        }}
        aria-label={`View details for ${opp.title}`}
        className={`group flex flex-col justify-between border bg-[#111B2E] text-left transition-colors focus-visible:border-[#C7F36B] focus-visible:outline-none cursor-pointer ${
          isExpired
            ? 'border-[#FF8066]/24 opacity-90 hover:border-[#FF8066]/55'
            : 'border-[#F6F4EF]/12 hover:border-[#C7F36B]/55 hover:bg-[#142038]'
        }`}
      >
        {/* Crisp 2px Top Category Hairline */}
        <div
          className="h-[2px] w-full transition-opacity opacity-75 group-hover:opacity-100"
          style={{ backgroundColor: isExpired ? '#FF8066' : categoryColor }}
          aria-hidden="true"
        />

        <div className="flex flex-1 flex-col justify-between p-6">
          <div>
            {/* Status, Category, DEMO label & Save Action */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span
                    className={`inline-flex items-center border px-2 py-0.5 font-mono-tabular uppercase tracking-wide ${getStatusPillClasses(status)}`}
                  >
                    {statusLabel}
                  </span>
                  {opp.isDemoData && (
                    <span className="border border-[#FF8066]/55 bg-[#FF8066]/14 px-2 py-0.5 font-mono-tabular font-bold tracking-wide text-[#FF8066]">
                      DEMO
                    </span>
                  )}
                  <span style={{ color: categoryColor }}>{opp.category}</span>
                  {matchesInterest && !isExpired && (
                    <>
                      <span className="text-[#F6F4EF]/30" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-medium text-[#6FA3FF]">Matches Your Interests</span>
                    </>
                  )}
                </div>
                <p className="text-xs text-[#F6F4EF]/52">
                  {opp.mode} · {opp.duration}
                </p>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSaveOpportunity(opp.id, opp.title);
                }}
                aria-pressed={isSaved}
                aria-label={isSaved ? `Remove ${opp.title} from saved` : `Save ${opp.title}`}
                className={`inline-flex shrink-0 items-center justify-center gap-1.5 border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isSaved
                    ? 'border-[#C7F36B] bg-[#C7F36B]/14 text-[#C7F36B] hover:border-[#FF8066] hover:text-[#FF8066]'
                    : 'border-[#F6F4EF]/16 text-[#F6F4EF]/72 hover:border-[#C7F36B] hover:text-[#C7F36B]'
                }`}
              >
                {showRemoveLabel && isSaved ? (
                  <>
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </>
                ) : isSaved ? (
                  <>
                    <BookmarkCheck className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Save</span>
                  </>
                )}
              </button>
            </div>

            {/* Title, Organizer & Source Organization */}
            <h3 className="font-display mt-3.5 text-lg font-bold leading-snug text-[#F6F4EF] transition-colors group-hover:text-[#C7F36B]">
              {opp.title}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#F6F4EF]/78">
                <Building2 className="h-3.5 w-3.5 shrink-0 text-[#375CFF]" aria-hidden="true" />
                <span>{opp.organizer}</span>
              </span>
              <span className="text-[#F6F4EF]/30" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#6FA3FF]">
                <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Source: {opp.sourceLabel}</span>
              </span>
            </div>

            {/* Description */}
            <p className="mt-3 text-sm leading-relaxed text-[#F6F4EF]/76">{opp.summary}</p>

            {/* Reward Highlight Line */}
            <p className="mt-3.5 flex items-center gap-1.5 text-xs font-medium text-[#F6F4EF]/88">
              <Award className="h-3.5 w-3.5 shrink-0 text-[#C7F36B]" aria-hidden="true" />
              <span className="truncate">{opp.reward}</span>
            </p>

            {/* Structured Eligibility, Deadline & Verification Row */}
            <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-[#F6F4EF]/10 pt-3.5 text-xs sm:grid-cols-2">
              <div>
                <dt className="flex items-center gap-1.5 text-[11px] text-[#F6F4EF]/52">
                  <Users className="h-3 w-3 text-[#C7F36B]" aria-hidden="true" />
                  Eligibility
                </dt>
                <dd className="mt-0.5 font-medium text-[#F6F4EF]/88">{opp.eligibility}</dd>
              </div>

              <div>
                <dt className="flex items-center gap-1.5 text-[11px] text-[#F6F4EF]/52">
                  <Calendar className="h-3 w-3 text-[#375CFF]" aria-hidden="true" />
                  {status === 'upcoming' ? 'Application Window' : 'Application Deadline'}
                </dt>
                <dd
                  className={`font-mono-tabular mt-0.5 font-semibold ${
                    isExpired ? 'text-[#FF8066]' : 'text-[#F6F4EF]'
                  }`}
                >
                  {status === 'upcoming' && opp.openDateIso
                    ? `Opens ${formatIsoDateDisplay(opp.openDateIso)} · Due ${opp.deadline}`
                    : opp.deadline}
                </dd>
              </div>
            </dl>

            {/* Last-Verified Date & Link Status Line */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F6F4EF]/8 pt-2.5 text-[11px] text-[#F6F4EF]/58">
              <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                <ShieldCheck className="h-3 w-3 shrink-0 text-[#6FA3FF]" aria-hidden="true" />
                <span>Last verified: {formatIsoDateDisplay(opp.lastVerifiedDate)}</span>
              </span>

              {isExpired ? (
                <span className="text-[#FF8066]">Deadline passed</span>
              ) : verifiedApplicationUrl ? (
                <span className="truncate text-[#C7F36B]">{opp.applicationLinkNote}</span>
              ) : (
                <span className="text-[#FF8066]">Application link currently unavailable</span>
              )}
            </div>
          </div>

          {/* Card Footer Actions */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F6F4EF]/10 pt-4">
            <span className="text-xs font-semibold text-[#F6F4EF]/80 underline decoration-[#375CFF] underline-offset-4 transition-colors group-hover:text-[#C7F36B]">
              View full details
            </span>

            {renderApplyAndSourceActions(evalItem, { compact: true })}
          </div>
        </div>
      </motion.article>
    );
  };

  const viewDescriptions: Record<Exclude<HubViewTab, 'saved'>, string> = {
    active:
      'Verified, currently open opportunities whose application deadlines have not passed as of today. Expired listings and DEMO entries are excluded from Active.',
    upcoming:
      'Verified opportunities whose next application window opens on a future date. Save them to prepare ahead of launch.',
    expired:
      'Archived listings whose application deadlines have already passed. Kept out of Active Opportunities; Apply Now is disabled for closed deadlines.',
    'missing-deadline':
      'Programs with rolling/unannounced application dates or unverified deadlines. Separated from Active until an official closing date is confirmed.',
  };

  return (
    <div className="space-y-6">
      {/* Transparent Data Freshness & Manual Verification Notice */}
      <div
        role="note"
        className="flex flex-col gap-3 border border-[#375CFF]/45 bg-[#111B2E] px-4 py-3.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-5"
      >
        <div className="flex items-start gap-2.5 text-[#F6F4EF]/82">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#6FA3FF]" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong className="text-[#F6F4EF]">Curated Opportunity Directory (No Live Feed):</strong>{' '}
            Listings are manually verified (default catalog checked{' '}
            <span className="font-mono-tabular font-semibold text-[#C7F36B]">
              {catalogVerifiedDisplay}
            </span>
            ) and sorted dynamically against today&apos;s date (
            <span className="font-mono-tabular font-semibold text-[#F6F4EF]">{todayDisplay}</span>).
            External deadlines can change at any time and may need updating.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdminNew}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 border border-[#C7F36B]/60 bg-[#C7F36B]/12 px-3.5 text-xs font-bold text-[#C7F36B] transition-colors hover:bg-[#C7F36B] hover:text-[#0B1220] whitespace-nowrap cursor-pointer"
        >
          <Settings2 className="h-3.5 w-3.5" />
          <span>Manage Listings</span>
        </button>
      </div>

      {/* Marketplace Summary Metrics Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => handleViewChange('active')}
          className="border border-[#F6F4EF]/12 bg-[#111B2E] p-4 text-left transition-colors hover:border-[#C7F36B]/55 hover:bg-[#142038] sm:p-5 cursor-pointer"
        >
          <p className="text-xs text-[#F6F4EF]/58">Active Opportunities</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#C7F36B]">
            {buckets.active.length}
          </p>
          <p className="mt-1 text-[11px] font-medium text-[#F6F4EF]/65">
            {buckets.active.filter((i) => Boolean(i.verifiedApplicationUrl)).length} verified Apply
            links · 6 tracks
          </p>
        </button>

        <button
          type="button"
          onClick={() => handleViewChange('upcoming')}
          className="border border-[#F6F4EF]/12 bg-[#111B2E] p-4 text-left transition-colors hover:border-[#375CFF] hover:bg-[#142038] sm:p-5 cursor-pointer"
        >
          <p className="text-xs text-[#F6F4EF]/58">Upcoming &amp; Archived</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#F6F4EF]">
            {buckets.upcoming.length}
            <span className="ml-2 text-xs font-semibold text-[#FF8066]">
              · {buckets.expired.length} Expired
            </span>
          </p>
          <p className="mt-1 text-[11px] text-[#F6F4EF]/55">
            {buckets['missing-deadline'].length} missing deadline separated
          </p>
        </button>

        <button
          type="button"
          onClick={() => handleViewChange('saved')}
          className="border border-[#F6F4EF]/12 bg-[#111B2E] p-4 text-left transition-colors hover:border-[#375CFF] hover:bg-[#142038] sm:p-5 cursor-pointer"
        >
          <p className="text-xs text-[#F6F4EF]/58">Saved Opportunities</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#375CFF]">
            {savedOpportunities.length}
          </p>
          <p className="mt-1 text-[11px] text-[#F6F4EF]/58">Open Saved shortlist</p>
        </button>

        <div className="border border-[#F6F4EF]/12 bg-[#111B2E] p-4 sm:p-5">
          <p className="text-xs text-[#F6F4EF]/58">Soonest Active Deadline</p>
          <p className="font-mono-tabular mt-1.5 text-lg font-bold text-[#F6F4EF] sm:text-xl">
            {soonestActiveDeadline}
          </p>
          <p className="mt-1 text-[11px] text-[#F6F4EF]/55">Open listings only</p>
        </div>
      </div>

      {/* Marketplace Header, Lifecycle Tabs & Search/Filter/Sort Controls */}
      <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#C7F36B]">
              Student Opportunity Discovery Hub · Dynamic Deadline Verification
            </p>
            <h2 className="font-display mt-1 text-xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-2xl">
              Opportunity Discovery Hub
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#F6F4EF]/70">
              {activeView === 'saved'
                ? 'Your personal shortlist of saved opportunities stored locally in this browser. Each card shows its current dynamic status.'
                : viewDescriptions[activeView]}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleOpenAdminNew}
              className="inline-flex h-10 items-center gap-2 border border-[#F6F4EF]/20 bg-[#0B1220] px-3.5 text-xs font-semibold text-[#F6F4EF] transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] whitespace-nowrap cursor-pointer"
            >
              <Settings2 className="h-3.5 w-3.5 text-[#C7F36B]" />
              <span>Admin Manager</span>
            </button>
          </div>
        </div>

        {/* Dedicated Lifecycle Status Tabs: Active | Upcoming | Expired | Missing Deadline | Saved */}
        <div
          className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#F6F4EF]/10 pt-5"
          role="tablist"
          aria-label="Opportunity lifecycle views"
        >
          {(
            [
              {
                id: 'active',
                label: 'Active Opportunities',
                count: buckets.active.length,
                activeClass: 'bg-[#C7F36B] text-[#0B1220]',
              },
              {
                id: 'upcoming',
                label: 'Upcoming',
                count: buckets.upcoming.length,
                activeClass: 'bg-[#375CFF] text-[#F6F4EF]',
              },
              {
                id: 'expired',
                label: 'Expired',
                count: buckets.expired.length,
                activeClass: 'bg-[#FF8066] text-[#0B1220]',
              },
              {
                id: 'missing-deadline',
                label: 'Missing Deadline',
                count: buckets['missing-deadline'].length,
                activeClass: 'bg-[#F6F4EF] text-[#0B1220]',
              },
              {
                id: 'saved',
                label: 'Saved Opportunities',
                count: savedOpportunities.length,
                activeClass: 'bg-[#375CFF] text-[#F6F4EF]',
              },
            ] as const
          ).map((tab) => {
            const isSelected = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleViewChange(tab.id)}
                className={`inline-flex h-10 items-center gap-2 px-4 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? tab.activeClass
                    : 'border border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]/80 hover:border-[#C7F36B] hover:text-[#C7F36B]'
                }`}
              >
                {tab.id === 'saved' && <Bookmark className="h-3.5 w-3.5" />}
                <span>{tab.label}</span>
                <span className="font-mono-tabular opacity-85">({tab.count})</span>
              </button>
            );
          })}
        </div>

        {/* Search, Sort & Category Controls (Lifecycle Tabs View) */}
        {activeView !== 'saved' && (
          <div className="mt-5 space-y-4 border-t border-[#F6F4EF]/10 pt-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              {/* Working Search Bar */}
              <div className="relative flex-1 md:max-w-lg">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F6F4EF]/45"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title, organizer, source, skill, or category..."
                  aria-label="Search opportunities"
                  className="h-11 w-full border border-[#F6F4EF]/18 bg-[#0B1220] pr-10 pl-10 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/42 transition-colors focus:border-[#C7F36B] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center text-[#F6F4EF]/55 hover:text-[#C7F36B] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Sort Control + Refresh */}
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="flex h-11 items-center gap-2 border border-[#F6F4EF]/18 bg-[#0B1220] px-3 text-xs text-[#F6F4EF]/65">
                  <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-[#C7F36B]" aria-hidden="true" />
                  <span className="sr-only">Sort opportunities</span>
                  <select
                    aria-label="Sort opportunities"
                    value={sortBy}
                    onChange={(e) => handleSortChange(e.target.value as SortOption)}
                    className="bg-transparent pr-2 text-xs font-semibold text-[#F6F4EF] focus:outline-none cursor-pointer"
                  >
                    <option value="deadline-asc" className="bg-[#0B1220] text-[#F6F4EF]">
                      Sort: Deadline (Soonest First)
                    </option>
                    <option value="deadline-desc" className="bg-[#0B1220] text-[#F6F4EF]">
                      Sort: Deadline (Latest First)
                    </option>
                    <option value="category-asc" className="bg-[#0B1220] text-[#F6F4EF]">
                      Sort: Category (A–Z)
                    </option>
                    <option value="recommended" className="bg-[#0B1220] text-[#F6F4EF]">
                      Sort: Recommended for Interests
                    </option>
                  </select>
                </label>

                <button
                  type="button"
                  onClick={triggerBriefLoading}
                  aria-label="Refresh opportunity listings"
                  title="Re-evaluate deadlines"
                  className="inline-flex h-11 items-center gap-2 border border-[#F6F4EF]/18 bg-[#0B1220] px-3.5 text-xs font-semibold text-[#F6F4EF]/80 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin text-[#C7F36B]' : ''}`}
                  />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
              </div>
            </div>

            {/* Category Filters (All 6 Categories + All) */}
            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Filter opportunities by category"
            >
              {CATEGORIES.map((category) => {
                const active = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleCategoryChange(category)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#375CFF] text-[#F6F4EF]'
                        : 'border border-[#F6F4EF]/14 bg-[#0B1220]/80 text-[#F6F4EF]/75 hover:border-[#C7F36B]/60 hover:text-[#F6F4EF]'
                    }`}
                  >
                    <span>{category}</span>
                    <span className="font-mono-tabular text-[11px] opacity-75">
                      {categoryCounts[category]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Count & Filter Reset Line */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#F6F4EF]/58">
              <p>
                Showing{' '}
                <span className="font-mono-tabular font-semibold text-[#F6F4EF]">
                  {filteredAndSorted.length}
                </span>{' '}
                of{' '}
                <span className="font-mono-tabular text-[#F6F4EF]">
                  {currentLifecycleItems.length}
                </span>{' '}
                {activeView === 'active'
                  ? 'active verified opportunities'
                  : activeView === 'upcoming'
                    ? 'upcoming opportunities'
                    : activeView === 'expired'
                      ? 'expired archived listings'
                      : 'listings without a specified deadline'}
              </p>
              {(searchQuery || activeCategory !== 'All' || sortBy !== 'deadline-asc') && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="font-semibold text-[#C7F36B] hover:underline cursor-pointer"
                >
                  Reset all filters
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Main Content Area: Lifecycle List vs Dedicated Saved Opportunities Section */}
      <AnimatePresence mode="wait">
        {activeView !== 'saved' ? (
          <motion.div
            key={`view-${activeView}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-8"
          >
            {isLoading ? (
              <div
                aria-busy="true"
                aria-label="Loading opportunities"
                className="grid grid-cols-1 gap-5 md:grid-cols-2"
              >
                <OpportunityCardSkeleton />
                <OpportunityCardSkeleton />
                <OpportunityCardSkeleton />
                <OpportunityCardSkeleton />
              </div>
            ) : filteredAndSorted.length === 0 ? (
              <div className="border border-[#F6F4EF]/12 bg-[#111B2E] px-6 py-14 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#F6F4EF]/16 bg-[#0B1220] text-[#C7F36B]">
                  <Search className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-[#F6F4EF]">
                  No matching opportunities in this view
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#F6F4EF]/65">
                  No listings matched{' '}
                  {searchQuery ? (
                    <span className="font-semibold text-[#F6F4EF]">&ldquo;{searchQuery}&rdquo;</span>
                  ) : (
                    'your current category filter'
                  )}
                  . Reset filters, switch lifecycle tabs, or add a verified opportunity in the Admin
                  Manager.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  {(searchQuery || activeCategory !== 'All') && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex items-center justify-center bg-[#C7F36B] px-5 py-2.5 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleOpenAdminNew}
                    className="inline-flex items-center justify-center border border-[#F6F4EF]/20 px-5 py-2.5 text-xs font-semibold text-[#F6F4EF] transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
                  >
                    Manage Listings
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {filteredAndSorted.map((evalItem) => renderOpportunityCard(evalItem))}
              </div>
            )}

            {/* Dedicated Saved Opportunities Shortlist (Accessible Below Active/Upcoming Views) */}
            <section
              id="saved-opportunities-section"
              aria-labelledby="saved-opportunities-heading"
              className="border border-[#F6F4EF]/14 bg-[#0D1628] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F6F4EF]/10 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <BookmarkCheck className="h-4 w-4 text-[#C7F36B]" aria-hidden="true" />
                    <h3
                      id="saved-opportunities-heading"
                      className="font-display text-lg font-bold text-[#F6F4EF]"
                    >
                      Saved Opportunities
                    </h3>
                    <span className="font-mono-tabular text-xs font-semibold text-[#C7F36B]">
                      ({savedOpportunities.length})
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#F6F4EF]/60">
                    Your personal shortlist saved locally in this browser · Ordered by soonest
                    deadline
                  </p>
                </div>

                {savedOpportunities.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleViewChange('saved')}
                    className="text-xs font-semibold text-[#C7F36B] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Manage in full Saved view
                  </button>
                )}
              </div>

              {savedOpportunities.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm font-medium text-[#F6F4EF]/80">
                    Your Saved Opportunities shortlist is empty.
                  </p>
                  <p className="mt-1 text-xs text-[#F6F4EF]/52">
                    Click <strong className="text-[#F6F4EF]/85">Save</strong> on any opportunity
                    card above to track deadlines and revisit details here.
                  </p>
                </div>
              ) : (
                <div className="mt-4 divide-y divide-[#F6F4EF]/10">
                  {savedOpportunities.map((evalItem) => {
                    const { opportunity: opp, status, statusLabel } = evalItem;
                    return (
                      <div
                        key={opp.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedOppId(opp.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedOppId(opp.id);
                          }
                        }}
                        className="flex flex-col gap-3 py-4 first:pt-1 last:pb-0 transition-colors hover:bg-[#111B2E]/60 sm:flex-row sm:items-center sm:justify-between sm:px-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                            <span
                              className={`inline-flex border px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold uppercase ${getStatusPillClasses(status)}`}
                            >
                              {statusLabel}
                            </span>
                            {opp.isDemoData && (
                              <span className="font-mono-tabular font-bold text-[#FF8066]">
                                DEMO
                              </span>
                            )}
                            <span className="font-semibold text-[#C7F36B]">{opp.category}</span>
                            <span className="text-[#F6F4EF]/30" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-medium text-[#6FA3FF]">{opp.sourceLabel}</span>
                            <span className="text-[#F6F4EF]/30" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-mono-tabular text-[#F6F4EF]/75">
                              {opp.deadline}
                            </span>
                          </div>
                          <p className="font-display mt-1 text-sm font-bold text-[#F6F4EF]">
                            {opp.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#F6F4EF]/58">
                            {opp.organizer} · Verified {formatIsoDateDisplay(opp.lastVerifiedDate)}
                          </p>
                        </div>

                        <div className="flex flex-wrap shrink-0 items-center gap-2">
                          {renderApplyAndSourceActions(evalItem, { compact: true })}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleSaveOpportunity(opp.id, opp.title);
                            }}
                            aria-label={`Remove ${opp.title} from saved opportunities`}
                            className="inline-flex h-8 items-center gap-1 border border-[#F6F4EF]/18 px-2.5 text-xs font-semibold text-[#F6F4EF]/75 transition-colors hover:border-[#FF8066] hover:text-[#FF8066] whitespace-nowrap cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </motion.div>
        ) : (
          /* Dedicated Full Saved Opportunities Section View */
          <motion.section
            key="saved-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            aria-label="Dedicated Saved Opportunities"
            className="space-y-5"
          >
            <div className="flex flex-col gap-3 border border-[#F6F4EF]/12 bg-[#111B2E] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#F6F4EF]">
                  Saved Opportunities{' '}
                  <span className="font-mono-tabular text-[#C7F36B]">
                    ({savedOpportunities.length})
                  </span>
                </h3>
                <p className="mt-0.5 text-xs text-[#F6F4EF]/60">
                  Persisted locally in your browser · Click any card for full details
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {savedOpportunities.length > 0 && (
                  <>
                    <label className="flex h-9 items-center gap-1.5 border border-[#F6F4EF]/16 bg-[#0B1220] px-2.5 text-xs text-[#F6F4EF]/70">
                      <ArrowUpDown className="h-3.5 w-3.5 text-[#C7F36B]" aria-hidden="true" />
                      <select
                        aria-label="Sort saved opportunities"
                        value={savedSortBy}
                        onChange={(e) =>
                          setSavedSortBy(e.target.value as 'deadline-asc' | 'category-asc')
                        }
                        className="bg-transparent text-xs font-semibold text-[#F6F4EF] focus:outline-none cursor-pointer"
                      >
                        <option value="deadline-asc" className="bg-[#0B1220] text-[#F6F4EF]">
                          Deadline: Soonest First
                        </option>
                        <option value="category-asc" className="bg-[#0B1220] text-[#F6F4EF]">
                          Category: A–Z
                        </option>
                      </select>
                    </label>

                    {confirmClearSaved ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onClearSavedOpportunities();
                            setConfirmClearSaved(false);
                          }}
                          className="h-9 bg-[#FF8066] px-3 text-xs font-bold text-[#0B1220] hover:opacity-90 whitespace-nowrap cursor-pointer"
                        >
                          Confirm Clear
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClearSaved(false)}
                          className="h-9 border border-[#F6F4EF]/18 px-3 text-xs font-semibold text-[#F6F4EF]/80 hover:border-[#F6F4EF]/45 whitespace-nowrap cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmClearSaved(true)}
                        className="inline-flex h-9 items-center gap-1.5 border border-[#F6F4EF]/18 px-3 text-xs font-semibold text-[#F6F4EF]/75 transition-colors hover:border-[#FF8066] hover:text-[#FF8066] whitespace-nowrap cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Clear All</span>
                      </button>
                    )}
                  </>
                )}

                <button
                  type="button"
                  onClick={() => handleViewChange('active')}
                  className="inline-flex h-9 items-center gap-1.5 border border-[#F6F4EF]/18 px-3.5 text-xs font-semibold text-[#F6F4EF]/85 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] whitespace-nowrap cursor-pointer"
                >
                  <span>Back to Active</span>
                </button>
              </div>
            </div>

            {savedOpportunities.length === 0 ? (
              <div className="border border-[#F6F4EF]/12 bg-[#111B2E] px-6 py-16 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#F6F4EF]/16 bg-[#0B1220] text-[#375CFF]">
                  <Bookmark className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-[#F6F4EF]">
                  No saved opportunities yet
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#F6F4EF]/65">
                  Save internships, hackathons, competitions, scholarships, workshops, or ambassador
                  programs from Active or Upcoming listings to track deadlines here.
                </p>
                <button
                  type="button"
                  onClick={() => handleViewChange('active')}
                  className="mt-5 inline-flex items-center justify-center bg-[#C7F36B] px-5 py-2.5 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                >
                  Browse Active Opportunities
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {savedOpportunities.map((evalItem) => renderOpportunityCard(evalItem, true))}
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Detailed Opportunity View Modal */}
      <AnimatePresence>
        {selectedEval && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedOppId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#060A14]/82 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="opp-detail-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]"
            >
              <div
                className="h-[3px] w-full"
                style={{
                  backgroundColor:
                    selectedEval.status === 'expired'
                      ? '#FF8066'
                      : CATEGORY_ACCENT[selectedEval.opportunity.category],
                }}
                aria-hidden="true"
              />

              <div className="p-6 sm:p-7">
                {/* Modal Header */}
                <div className="flex items-start justify-between gap-4 border-b border-[#F6F4EF]/12 pb-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      <span
                        className={`inline-flex border px-2 py-0.5 font-mono-tabular text-[11px] uppercase tracking-wide ${getStatusPillClasses(selectedEval.status)}`}
                      >
                        {selectedEval.statusLabel}
                      </span>
                      {selectedEval.opportunity.isDemoData && (
                        <span className="border border-[#FF8066]/55 bg-[#FF8066]/14 px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-[#FF8066]">
                          DEMO
                        </span>
                      )}
                      <span style={{ color: CATEGORY_ACCENT[selectedEval.opportunity.category] }}>
                        {selectedEval.opportunity.category}
                      </span>
                      <span className="text-[#F6F4EF]/30" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono-tabular text-[#F6F4EF]/75">
                        Deadline: {selectedEval.opportunity.deadline}
                      </span>
                    </div>

                    <h3
                      id="opp-detail-modal-title"
                      className="font-display mt-2 text-xl font-extrabold leading-tight text-[#F6F4EF] sm:text-2xl"
                    >
                      {selectedEval.opportunity.title}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#F6F4EF]/78">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-[#375CFF]" />
                        <span>{selectedEval.opportunity.organizer}</span>
                      </span>
                      <span className="text-[#F6F4EF]/30" aria-hidden="true">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#6FA3FF]">
                        <Globe className="h-3.5 w-3.5 shrink-0" />
                        <span>Source: {selectedEval.opportunity.sourceLabel}</span>
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedOppId(null)}
                    aria-label="Close opportunity details"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#F6F4EF]/18 text-[#F6F4EF]/80 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Modal Body */}
                <div className="mt-5 space-y-5">
                  <p className="text-sm leading-relaxed text-[#F6F4EF]/84">
                    {selectedEval.opportunity.summary}
                  </p>

                  {/* Structured Fact Sheet */}
                  <dl className="grid grid-cols-1 gap-4 border-y border-[#F6F4EF]/10 py-4 text-xs sm:grid-cols-2">
                    <div>
                      <dt className="flex items-center gap-1.5 text-[#F6F4EF]/52">
                        <Users className="h-3.5 w-3.5 text-[#C7F36B]" />
                        Eligibility
                      </dt>
                      <dd className="mt-1 font-semibold text-[#F6F4EF]">
                        {selectedEval.opportunity.eligibility}
                      </dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1.5 text-[#F6F4EF]/52">
                        <Calendar className="h-3.5 w-3.5 text-[#375CFF]" />
                        Application Deadline
                      </dt>
                      <dd
                        className={`font-mono-tabular mt-1 font-semibold ${
                          selectedEval.status === 'expired' ? 'text-[#FF8066]' : 'text-[#F6F4EF]'
                        }`}
                      >
                        {selectedEval.opportunity.openDateIso && selectedEval.status === 'upcoming'
                          ? `Opens ${formatIsoDateDisplay(selectedEval.opportunity.openDateIso)} · Closes ${selectedEval.opportunity.deadline}`
                          : selectedEval.opportunity.deadline}
                      </dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1.5 text-[#F6F4EF]/52">
                        <MapPin className="h-3.5 w-3.5 text-[#C7F36B]" />
                        Location &amp; Format
                      </dt>
                      <dd className="mt-1 font-semibold text-[#F6F4EF]">
                        {selectedEval.opportunity.location} ({selectedEval.opportunity.mode})
                      </dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1.5 text-[#F6F4EF]/52">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#6FA3FF]" />
                        Source &amp; Last Verified
                      </dt>
                      <dd className="font-mono-tabular mt-1 font-semibold text-[#F6F4EF]">
                        {selectedEval.opportunity.sourceLabel} ·{' '}
                        {formatIsoDateDisplay(selectedEval.opportunity.lastVerifiedDate)}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="flex items-center gap-1.5 text-[#F6F4EF]/52">
                        <Clock className="h-3.5 w-3.5 text-[#375CFF]" />
                        Duration &amp; Reward
                      </dt>
                      <dd className="mt-1 font-semibold text-[#F6F4EF]">
                        {selectedEval.opportunity.duration} · {selectedEval.opportunity.reward}
                      </dd>
                    </div>

                    <div className="sm:col-span-2">
                      <dt className="flex items-center gap-1.5 text-[#F6F4EF]/52">
                        {selectedEval.verifiedApplicationUrl && selectedEval.status !== 'expired' ? (
                          <ExternalLink className="h-3.5 w-3.5 text-[#C7F36B]" />
                        ) : (
                          <Link2Off className="h-3.5 w-3.5 text-[#FF8066]" />
                        )}
                        Direct Application URL
                      </dt>
                      <dd className="mt-1 font-mono-tabular text-xs font-semibold text-[#F6F4EF]/85 break-all">
                        {selectedEval.status === 'expired' ? (
                          <span className="text-[#FF8066]">
                            Application Closed — deadline passed ({selectedEval.opportunity.deadline})
                          </span>
                        ) : selectedEval.verifiedApplicationUrl ? (
                          <a
                            href={selectedEval.verifiedApplicationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => onLogInterestApplication(selectedEval.opportunity.title)}
                            className="text-[#C7F36B] underline decoration-[#C7F36B]/60 underline-offset-4 hover:text-[#F6F4EF]"
                          >
                            {selectedEval.verifiedApplicationUrl}
                          </a>
                        ) : (
                          'Application link currently unavailable'
                        )}
                      </dd>
                    </div>

                    {selectedEval.organizationWebsiteUrl && (
                      <div className="sm:col-span-2">
                        <dt className="flex items-center gap-1.5 text-[#F6F4EF]/52">
                          <Globe className="h-3.5 w-3.5 text-[#6FA3FF]" />
                          Organization Website
                        </dt>
                        <dd className="mt-1 font-mono-tabular text-xs font-semibold text-[#F6F4EF]/85 break-all">
                          <a
                            href={selectedEval.organizationWebsiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#6FA3FF] underline decoration-[#6FA3FF]/60 underline-offset-4 hover:text-[#C7F36B]"
                          >
                            {selectedEval.organizationWebsiteUrl}
                          </a>
                        </dd>
                      </div>
                    )}

                    {selectedEval.informationUrl &&
                      selectedEval.informationUrl !== selectedEval.verifiedApplicationUrl &&
                      selectedEval.informationUrl !== selectedEval.organizationWebsiteUrl && (
                        <div className="sm:col-span-2">
                          <dt className="flex items-center gap-1.5 text-[#F6F4EF]/52">
                            <Info className="h-3.5 w-3.5 text-[#C7F36B]" />
                            Official Information / Timeline Page
                          </dt>
                          <dd className="mt-1 font-mono-tabular text-xs font-semibold text-[#F6F4EF]/85 break-all">
                            <a
                              href={selectedEval.informationUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#F6F4EF]/85 underline decoration-[#F6F4EF]/40 underline-offset-4 hover:text-[#C7F36B]"
                            >
                              {selectedEval.informationUrl}
                            </a>
                          </dd>
                        </div>
                      )}
                  </dl>

                  {/* Skills & Highlights */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
                    <div className="sm:col-span-7">
                      <h4 className="text-xs font-bold text-[#C7F36B]">Key Highlights</h4>
                      <ul className="mt-2.5 space-y-2 text-xs text-[#F6F4EF]/80">
                        {selectedEval.opportunity.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C7F36B]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="sm:col-span-5">
                      <h4 className="text-xs font-bold text-[#6FA3FF]">Target Skills</h4>
                      <ul className="mt-2.5 space-y-1.5 text-xs text-[#F6F4EF]/80">
                        {selectedEval.opportunity.skills.map((skill) => (
                          <li
                            key={skill}
                            className="border-b border-[#F6F4EF]/8 pb-1.5 last:border-b-0"
                          >
                            {skill}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Application Verification Panel */}
                  <div
                    className={`border p-4 text-xs ${
                      selectedEval.status === 'expired'
                        ? 'border-[#FF8066]/40 bg-[#FF8066]/10 text-[#F6F4EF]'
                        : selectedEval.verifiedApplicationUrl
                          ? 'border-[#C7F36B]/40 bg-[#C7F36B]/10 text-[#F6F4EF]'
                          : 'border-[#F6F4EF]/14 bg-[#111B2E] text-[#F6F4EF]/80'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <Info
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          selectedEval.status === 'expired'
                            ? 'text-[#FF8066]'
                            : selectedEval.verifiedApplicationUrl
                              ? 'text-[#C7F36B]'
                              : 'text-[#FF8066]'
                        }`}
                      />
                      <div className="space-y-1.5">
                        <p className="font-semibold text-[#F6F4EF]">
                          {selectedEval.status === 'expired'
                            ? 'Expired Opportunity — Archived Out of Active Listings'
                            : selectedEval.verifiedApplicationUrl
                              ? `Verified External Application Portal (${selectedEval.opportunity.sourceLabel})`
                              : 'Application link currently unavailable'}
                        </p>
                        <p className="leading-relaxed text-[#F6F4EF]/75">
                          {selectedEval.status === 'expired'
                            ? 'This listing’s deadline has already passed relative to today’s date. If a new cohort opens, use Edit Listing to update the deadline and application URL.'
                            : selectedEval.verifiedApplicationUrl
                              ? 'Clicking Apply Now opens this opportunity’s verified application page in a new browser tab. Always confirm final dates directly on the host portal.'
                              : selectedEval.organizationWebsiteUrl
                                ? 'This listing does not have a verified direct application URL right now. You can visit the official organization website or save it to your shortlist.'
                                : 'This is a DEMO sample listing without a verified external application URL.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F6F4EF]/12 pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onToggleSaveOpportunity(
                          selectedEval.opportunity.id,
                          selectedEval.opportunity.title
                        )
                      }
                      aria-pressed={savedOpportunityIds.includes(selectedEval.opportunity.id)}
                      className={`inline-flex items-center gap-2 border px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                        savedOpportunityIds.includes(selectedEval.opportunity.id)
                          ? 'border-[#C7F36B] bg-[#C7F36B]/14 text-[#C7F36B]'
                          : 'border-[#F6F4EF]/20 text-[#F6F4EF] hover:border-[#C7F36B] hover:text-[#C7F36B]'
                      }`}
                    >
                      {savedOpportunityIds.includes(selectedEval.opportunity.id) ? (
                        <BookmarkCheck className="h-4 w-4" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                      <span>
                        {savedOpportunityIds.includes(selectedEval.opportunity.id)
                          ? 'Saved to Shortlist'
                          : 'Save Opportunity'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenAdminEdit(selectedEval.opportunity)}
                      className="inline-flex items-center gap-1.5 border border-[#F6F4EF]/20 px-3.5 py-2.5 text-xs font-semibold text-[#F6F4EF]/85 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit Listing</span>
                    </button>
                  </div>

                  {renderApplyAndSourceActions(selectedEval, { inModal: true })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin Opportunity Manager Modal */}
      <OpportunityAdminModal
        isOpen={adminModalOpen}
        opportunities={opportunities}
        initialEditOpp={adminEditTarget}
        onClose={() => {
          setAdminModalOpen(false);
          setAdminEditTarget(null);
        }}
        onAddOpportunity={onAddOpportunity}
        onUpdateOpportunity={onUpdateOpportunity}
        onDeleteOpportunity={onDeleteOpportunity}
        onResetOpportunities={onResetOpportunities}
      />
    </div>
  );
}
