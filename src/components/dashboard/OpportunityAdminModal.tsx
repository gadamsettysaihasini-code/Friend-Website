import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import type { DashboardOppCategory, DashboardOpportunity } from '../../data/dashboardData';
import {
  evaluateOpportunityLifecycle,
  formatIsoDateDisplay,
  getSafeExternalUrl,
  getTodayLocalIso,
  getVerifiedApplicationUrl,
  isValidIsoDate,
  type OpportunityLifecycleStatus,
} from '../../utils/opportunityLifecycle';

interface OpportunityAdminModalProps {
  isOpen: boolean;
  opportunities: DashboardOpportunity[];
  initialEditOpp?: DashboardOpportunity | null;
  onClose: () => void;
  onAddOpportunity: (opp: DashboardOpportunity) => void;
  onUpdateOpportunity: (opp: DashboardOpportunity) => void;
  onDeleteOpportunity: (oppId: string, oppTitle: string) => void;
  onResetOpportunities: () => void;
}

const EDITABLE_CATEGORIES: Array<Exclude<DashboardOppCategory, 'All'>> = [
  'Internships',
  'Hackathons',
  'Competitions',
  'Scholarships',
  'Workshops',
  'Student Ambassador Programs',
];

const MODE_OPTIONS: Array<DashboardOpportunity['mode']> = ['Online', 'Hybrid', 'Offline'];

interface FormState {
  id: string | null;
  title: string;
  category: Exclude<DashboardOppCategory, 'All'>;
  organizer: string;
  sourceLabel: string;
  mode: DashboardOpportunity['mode'];
  location: string;
  duration: string;
  eligibility: string;
  openDateIso: string;
  deadlineIso: string;
  lastVerifiedDate: string;
  reward: string;
  summary: string;
  applicationUrl: string;
  organizationWebsiteUrl: string;
  informationUrl: string;
  skillsText: string;
  highlightsText: string;
  isDemoData: boolean;
}

function createEmptyForm(): FormState {
  const todayIso = getTodayLocalIso();
  return {
    id: null,
    title: '',
    category: 'Internships',
    organizer: '',
    sourceLabel: 'Official Portal',
    mode: 'Online',
    location: 'Remote / Pan-India',
    duration: 'Flexible',
    eligibility: 'Undergraduate & postgraduate college students',
    openDateIso: '',
    deadlineIso: '',
    lastVerifiedDate: todayIso,
    reward: '',
    summary: '',
    applicationUrl: '',
    organizationWebsiteUrl: '',
    informationUrl: '',
    skillsText: '',
    highlightsText: '',
    isDemoData: false,
  };
}

function opportunityToForm(opp: DashboardOpportunity): FormState {
  return {
    id: opp.id,
    title: opp.title,
    category: opp.category,
    organizer: opp.organizer,
    sourceLabel: opp.sourceLabel,
    mode: opp.mode,
    location: opp.location,
    duration: opp.duration,
    eligibility: opp.eligibility,
    openDateIso: opp.openDateIso ?? '',
    deadlineIso: opp.deadlineIso ?? '',
    lastVerifiedDate: opp.lastVerifiedDate || getTodayLocalIso(),
    reward: opp.reward,
    summary: opp.summary,
    applicationUrl: opp.applicationUrl ?? '',
    organizationWebsiteUrl: opp.organizationWebsiteUrl ?? '',
    informationUrl: opp.informationUrl ?? '',
    skillsText: opp.skills.join(', '),
    highlightsText: opp.highlights.join('\n'),
    isDemoData: opp.isDemoData,
  };
}

function getStatusBadgeStyle(status: OpportunityLifecycleStatus): string {
  if (status === 'active') return 'border-[#C7F36B]/50 bg-[#C7F36B]/14 text-[#C7F36B]';
  if (status === 'upcoming') return 'border-[#375CFF]/60 bg-[#375CFF]/18 text-[#8DB0FF]';
  if (status === 'expired') return 'border-[#FF8066]/55 bg-[#FF8066]/14 text-[#FF8066]';
  return 'border-[#F6F4EF]/25 bg-[#F6F4EF]/8 text-[#F6F4EF]/75';
}

export function OpportunityAdminModal({
  isOpen,
  opportunities,
  initialEditOpp = null,
  onClose,
  onAddOpportunity,
  onUpdateOpportunity,
  onDeleteOpportunity,
  onResetOpportunities,
}: OpportunityAdminModalProps) {
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [form, setForm] = useState<FormState>(() => createEmptyForm());
  const [listSearch, setListSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OpportunityLifecycleStatus>('all');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (initialEditOpp) {
      setForm(opportunityToForm(initialEditOpp));
      setViewMode('form');
    } else {
      setViewMode('list');
      setForm(createEmptyForm());
    }
    setPendingDeleteId(null);
    setConfirmReset(false);
    setFormError(null);
  }, [isOpen, initialEditOpp]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const evaluatedList = useMemo(
    () => opportunities.map((opp) => evaluateOpportunityLifecycle(opp)),
    [opportunities]
  );

  const counts = useMemo(() => {
    const map = {
      all: evaluatedList.length,
      active: 0,
      upcoming: 0,
      expired: 0,
      'missing-deadline': 0,
    };
    for (const item of evaluatedList) {
      map[item.status] += 1;
    }
    return map;
  }, [evaluatedList]);

  const filteredList = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    return evaluatedList.filter(({ opportunity, status }) => {
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (!q) return true;
      return (
        opportunity.title.toLowerCase().includes(q) ||
        opportunity.organizer.toLowerCase().includes(q) ||
        opportunity.category.toLowerCase().includes(q) ||
        opportunity.sourceLabel.toLowerCase().includes(q)
      );
    });
  }, [evaluatedList, listSearch, statusFilter]);

  // Live preview of the form draft's dynamic status & URL validation
  const draftEvaluation = useMemo(() => {
    const trimmedDeadline = form.deadlineIso.trim();
    const trimmedOpen = form.openDateIso.trim();
    const draftOpp: DashboardOpportunity = {
      id: form.id ?? 'draft',
      title: form.title.trim() || 'Untitled Opportunity',
      category: form.category,
      organizer: form.organizer.trim() || 'Organizer',
      sourceLabel: form.sourceLabel.trim() || 'Official Portal',
      mode: form.mode,
      location: form.location.trim() || 'Online',
      duration: form.duration.trim() || 'Flexible',
      eligibility: form.eligibility.trim() || 'College students',
      deadline: isValidIsoDate(trimmedDeadline)
        ? formatIsoDateDisplay(trimmedDeadline)
        : 'Deadline not specified',
      deadlineIso: isValidIsoDate(trimmedDeadline) ? trimmedDeadline : undefined,
      openDateIso: isValidIsoDate(trimmedOpen) ? trimmedOpen : undefined,
      lastVerifiedDate: isValidIsoDate(form.lastVerifiedDate)
        ? form.lastVerifiedDate
        : getTodayLocalIso(),
      reward: form.reward.trim() || 'See official listing',
      summary: form.summary.trim() || 'Details provided on official website.',
      skills: [],
      interestTags: [],
      highlights: [],
      isDemoData: form.isDemoData,
      applicationUrl: form.applicationUrl.trim() || undefined,
      organizationWebsiteUrl: form.organizationWebsiteUrl.trim() || undefined,
      informationUrl: form.informationUrl.trim() || undefined,
      applicationLinkNote: '',
    };
    return evaluateOpportunityLifecycle(draftOpp);
  }, [form]);

  const rawAppUrlWarning = useMemo(() => {
    const raw = form.applicationUrl.trim();
    if (!raw) return null;
    if (!getSafeExternalUrl(raw)) {
      return 'Must be a valid http:// or https:// URL.';
    }
    const verified = getVerifiedApplicationUrl({
      ...(opportunities[0] ?? ({} as DashboardOpportunity)),
      applicationUrl: raw,
    });
    if (!verified) {
      return 'Blocked fallback URL: INTERACTUP homepage and generic Unstop homepage/profile links cannot be used as direct application URLs.';
    }
    return null;
  }, [form.applicationUrl, opportunities]);

  const openNewForm = () => {
    setForm(createEmptyForm());
    setFormError(null);
    setViewMode('form');
  };

  const openEditForm = (opp: DashboardOpportunity) => {
    setForm(opportunityToForm(opp));
    setFormError(null);
    setViewMode('form');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.title.trim()) {
      setFormError('Please enter an opportunity title.');
      return;
    }
    if (!form.organizer.trim()) {
      setFormError('Please enter the source organization or organizer name.');
      return;
    }
    if (form.deadlineIso.trim() && !isValidIsoDate(form.deadlineIso.trim())) {
      setFormError('Application deadline must be a valid YYYY-MM-DD date or left blank.');
      return;
    }
    if (form.openDateIso.trim() && !isValidIsoDate(form.openDateIso.trim())) {
      setFormError('Application open date must be a valid YYYY-MM-DD date or left blank.');
      return;
    }
    if (
      isValidIsoDate(form.openDateIso.trim()) &&
      isValidIsoDate(form.deadlineIso.trim()) &&
      form.openDateIso.trim() > form.deadlineIso.trim()
    ) {
      setFormError('Application open date cannot be after the application deadline.');
      return;
    }
    if (rawAppUrlWarning) {
      setFormError(rawAppUrlWarning);
      return;
    }
    if (form.organizationWebsiteUrl.trim() && !getSafeExternalUrl(form.organizationWebsiteUrl)) {
      setFormError('Organization Website URL must start with http:// or https://.');
      return;
    }
    if (form.informationUrl.trim() && !getSafeExternalUrl(form.informationUrl)) {
      setFormError('Official Information URL must start with http:// or https://.');
      return;
    }

    const cleanDeadlineIso = isValidIsoDate(form.deadlineIso.trim())
      ? form.deadlineIso.trim()
      : undefined;
    const cleanOpenDateIso = isValidIsoDate(form.openDateIso.trim())
      ? form.openDateIso.trim()
      : undefined;
    const cleanVerifiedDate = isValidIsoDate(form.lastVerifiedDate.trim())
      ? form.lastVerifiedDate.trim()
      : getTodayLocalIso();
    const cleanAppUrl = form.applicationUrl.trim() || undefined;
    const cleanOrgUrl = form.organizationWebsiteUrl.trim() || undefined;
    const cleanInfoUrl = form.informationUrl.trim() || undefined;

    const skills = form.skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const highlights = form.highlightsText
      .split('\n')
      .map((h) => h.trim())
      .filter(Boolean);

    const existing = form.id ? opportunities.find((o) => o.id === form.id) : undefined;
    let hostNote = 'Application link currently unavailable';
    if (cleanAppUrl) {
      try {
        const parsed = new URL(cleanAppUrl);
        hostNote = `Verified direct portal (${parsed.hostname.replace(/^www\./, '')})`;
      } catch {
        hostNote = 'Verified external application page';
      }
    }

    const nextOpp: DashboardOpportunity = {
      id: form.id ?? `opp-admin-${Date.now()}`,
      title: form.title.trim(),
      category: form.category,
      organizer: form.organizer.trim(),
      sourceLabel: form.sourceLabel.trim() || form.organizer.trim(),
      mode: form.mode,
      location: form.location.trim() || 'Online',
      duration: form.duration.trim() || 'See official details',
      eligibility: form.eligibility.trim() || 'College students',
      deadline: cleanDeadlineIso ? formatIsoDateDisplay(cleanDeadlineIso) : 'Deadline not specified',
      deadlineIso: cleanDeadlineIso,
      openDateIso: cleanOpenDateIso,
      lastVerifiedDate: cleanVerifiedDate,
      reward: form.reward.trim() || 'See official listing',
      summary:
        form.summary.trim() ||
        'Opportunity details added via Opportunity Manager. Refer to the official portal for complete guidelines.',
      skills: skills.length > 0 ? skills : existing?.skills ?? ['Student Program'],
      interestTags: existing?.interestTags ?? [form.category],
      highlights:
        highlights.length > 0
          ? highlights
          : existing?.highlights ?? ['Managed through Opportunity Discovery Hub Admin Manager'],
      isDemoData: form.isDemoData,
      applicationUrl: cleanAppUrl,
      organizationWebsiteUrl: cleanOrgUrl,
      informationUrl: cleanInfoUrl,
      applicationLinkNote: hostNote,
    };

    if (form.id) {
      onUpdateOpportunity(nextOpp);
    } else {
      onAddOpportunity(nextOpp);
    }
    setViewMode('list');
    setForm(createEmptyForm());
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060A14]/84 p-3 sm:p-5 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="opp-admin-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-4xl flex-col border border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]"
          >
            {/* Top Accent Bar */}
            <div className="h-[3px] w-full bg-[#C7F36B]" aria-hidden="true" />

            {/* Modal Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F6F4EF]/12 px-5 py-4 sm:px-6 sm:py-5">
              <div>
                <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#C7F36B]">
                  Admin Opportunity Manager · Today: {formatIsoDateDisplay(getTodayLocalIso())}
                </p>
                <h2
                  id="opp-admin-modal-title"
                  className="font-display mt-1 text-xl font-extrabold tracking-tight text-[#F6F4EF]"
                >
                  {viewMode === 'list'
                    ? 'Manage Opportunity Listings'
                    : form.id
                      ? 'Edit Opportunity Details'
                      : 'Add Verified Opportunity'}
                </h2>
                <p className="mt-1 text-xs text-[#F6F4EF]/65">
                  Add, edit, or remove opportunities locally in this browser. Lifecycle statuses (Active, Upcoming, Expired, Missing Deadline) recalculate automatically against today&apos;s date.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Opportunity Manager"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#F6F4EF]/18 text-[#F6F4EF]/80 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {viewMode === 'list' ? (
                <div className="space-y-5">
                  {/* Action Bar */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1 sm:max-w-sm">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#F6F4EF]/45"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={listSearch}
                        onChange={(e) => setListSearch(e.target.value)}
                        placeholder="Search catalog by title, organizer..."
                        aria-label="Search managed opportunities"
                        className="h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] pr-3 pl-9 text-xs text-[#F6F4EF] placeholder-[#F6F4EF]/42 focus:border-[#C7F36B] focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {confirmReset ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onResetOpportunities();
                              setConfirmReset(false);
                            }}
                            className="h-10 bg-[#FF8066] px-3 text-xs font-bold text-[#0B1220] hover:opacity-90 cursor-pointer"
                          >
                            Confirm Reset
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmReset(false)}
                            className="h-10 border border-[#F6F4EF]/20 px-3 text-xs font-semibold text-[#F6F4EF]/80 hover:border-[#F6F4EF]/45 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmReset(true)}
                          className="inline-flex h-10 items-center gap-1.5 border border-[#F6F4EF]/18 px-3.5 text-xs font-semibold text-[#F6F4EF]/80 transition-colors hover:border-[#FF8066] hover:text-[#FF8066] cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Reset Defaults</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={openNewForm}
                        className="inline-flex h-10 items-center gap-1.5 bg-[#C7F36B] px-4 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add Opportunity</span>
                      </button>
                    </div>
                  </div>

                  {/* Lifecycle Filter Tabs */}
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { id: 'all', label: 'All', count: counts.all },
                        { id: 'active', label: 'Active', count: counts.active },
                        { id: 'upcoming', label: 'Upcoming', count: counts.upcoming },
                        { id: 'expired', label: 'Expired', count: counts.expired },
                        {
                          id: 'missing-deadline',
                          label: 'Missing Deadline',
                          count: counts['missing-deadline'],
                        },
                      ] as const
                    ).map((tab) => {
                      const active = statusFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setStatusFilter(tab.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#375CFF] text-[#F6F4EF]'
                              : 'border border-[#F6F4EF]/14 bg-[#111B2E] text-[#F6F4EF]/75 hover:border-[#C7F36B]/55 hover:text-[#F6F4EF]'
                          }`}
                        >
                          <span>{tab.label}</span>
                          <span className="font-mono-tabular text-[11px] opacity-80">
                            ({tab.count})
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Catalog List */}
                  {filteredList.length === 0 ? (
                    <div className="border border-[#F6F4EF]/12 bg-[#111B2E] px-6 py-12 text-center">
                      <p className="text-sm font-semibold text-[#F6F4EF]">
                        No listings match this filter.
                      </p>
                      <p className="mt-1 text-xs text-[#F6F4EF]/60">
                        Try switching lifecycle status or add a new opportunity.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#F6F4EF]/10 border border-[#F6F4EF]/12 bg-[#111B2E]">
                      {filteredList.map(({ opportunity, status, statusLabel, verifiedApplicationUrl }) => (
                        <div
                          key={opportunity.id}
                          className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                              <span
                                className={`inline-flex items-center border px-2 py-0.5 font-mono-tabular uppercase tracking-wide ${getStatusBadgeStyle(status)}`}
                              >
                                {statusLabel}
                              </span>
                              {opportunity.isDemoData && (
                                <span className="border border-[#FF8066]/55 bg-[#FF8066]/14 px-2 py-0.5 font-mono-tabular text-[#FF8066]">
                                  DEMO
                                </span>
                              )}
                              <span className="text-[#C7F36B]">{opportunity.category}</span>
                              <span className="text-[#F6F4EF]/35">·</span>
                              <span className="text-[#6FA3FF]">{opportunity.sourceLabel}</span>
                            </div>

                            <p className="font-display text-sm font-bold text-[#F6F4EF]">
                              {opportunity.title}
                            </p>

                            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#F6F4EF]/62">
                              <span>{opportunity.organizer}</span>
                              <span className="font-mono-tabular">
                                Deadline: {opportunity.deadline}
                              </span>
                              <span className="font-mono-tabular">
                                Verified: {formatIsoDateDisplay(opportunity.lastVerifiedDate)}
                              </span>
                              <span
                                className={
                                  verifiedApplicationUrl ? 'text-[#C7F36B]' : 'text-[#FF8066]'
                                }
                              >
                                {verifiedApplicationUrl ? 'Verified Apply URL' : 'No Direct URL'}
                              </span>
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditForm(opportunity)}
                              aria-label={`Edit ${opportunity.title}`}
                              className="inline-flex h-9 items-center gap-1.5 border border-[#F6F4EF]/18 bg-[#0B1220] px-3 text-xs font-semibold text-[#F6F4EF] transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>

                            {pendingDeleteId === opportunity.id ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteOpportunity(opportunity.id, opportunity.title);
                                    setPendingDeleteId(null);
                                  }}
                                  className="h-9 bg-[#FF8066] px-3 text-xs font-bold text-[#0B1220] hover:opacity-90 cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPendingDeleteId(null)}
                                  className="h-9 border border-[#F6F4EF]/18 px-2.5 text-xs text-[#F6F4EF]/75 hover:border-[#F6F4EF]/45 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(opportunity.id)}
                                aria-label={`Delete ${opportunity.title}`}
                                className="inline-flex h-9 items-center gap-1.5 border border-[#F6F4EF]/18 bg-[#0B1220] px-3 text-xs font-semibold text-[#F6F4EF]/75 transition-colors hover:border-[#FF8066] hover:text-[#FF8066] cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                /* Add / Edit Opportunity Form */
                <form id="opp-admin-form" onSubmit={handleSubmit} className="space-y-5">
                  {/* Live Computed Status Preview */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border border-[#F6F4EF]/14 bg-[#111B2E] p-4">
                    <div className="flex items-center gap-2.5">
                      {draftEvaluation.status === 'active' ? (
                        <CheckCircle2 className="h-4 w-4 text-[#C7F36B]" />
                      ) : draftEvaluation.status === 'expired' ? (
                        <AlertTriangle className="h-4 w-4 text-[#FF8066]" />
                      ) : (
                        <Clock className="h-4 w-4 text-[#6FA3FF]" />
                      )}
                      <div className="text-xs">
                        <span className="text-[#F6F4EF]/65">Computed section: </span>
                        <span
                          className={`ml-1 inline-flex border px-2 py-0.5 font-mono-tabular font-bold uppercase ${getStatusBadgeStyle(draftEvaluation.status)}`}
                        >
                          {draftEvaluation.status === 'missing-deadline'
                            ? 'Missing Deadline'
                            : draftEvaluation.status}
                        </span>
                        <span className="ml-2 text-[#F6F4EF]/65">
                          ({draftEvaluation.statusLabel})
                        </span>
                      </div>
                    </div>

                    <div className="text-xs font-medium">
                      {draftEvaluation.status === 'expired' ? (
                        <span className="text-[#FF8066]">
                          Excluded from Active · Apply Now disabled
                        </span>
                      ) : draftEvaluation.verifiedApplicationUrl ? (
                        <span className="inline-flex items-center gap-1 text-[#C7F36B]">
                          <ExternalLink className="h-3.5 w-3.5" />
                          Apply Now link verified
                        </span>
                      ) : (
                        <span className="text-[#F6F4EF]/65">
                          Shows &ldquo;Application link currently unavailable&rdquo;
                        </span>
                      )}
                    </div>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 border border-[#FF8066]/55 bg-[#FF8066]/12 px-4 py-3 text-xs font-medium text-[#FF8066]"
                    >
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="admin-opp-title"
                        className="block text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        Opportunity Title *
                      </label>
                      <input
                        id="admin-opp-title"
                        type="text"
                        required
                        value={form.title}
                        onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                        placeholder="e.g., Smart India Hackathon 2027"
                        className="mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/40 focus:border-[#C7F36B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-opp-category"
                        className="block text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        Category *
                      </label>
                      <select
                        id="admin-opp-category"
                        value={form.category}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            category: e.target.value as Exclude<DashboardOppCategory, 'All'>,
                          }))
                        }
                        className="mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-sm text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none"
                      >
                        {EDITABLE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat} className="bg-[#0B1220]">
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="admin-opp-organizer"
                        className="block text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        Organizer / Institution *
                      </label>
                      <input
                        id="admin-opp-organizer"
                        type="text"
                        required
                        value={form.organizer}
                        onChange={(e) => setForm((f) => ({ ...f, organizer: e.target.value }))}
                        placeholder="e.g., IIT Madras / Microsoft"
                        className="mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/40 focus:border-[#C7F36B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-opp-source"
                        className="block text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        Source Organization / Platform
                      </label>
                      <input
                        id="admin-opp-source"
                        type="text"
                        value={form.sourceLabel}
                        onChange={(e) => setForm((f) => ({ ...f, sourceLabel: e.target.value }))}
                        placeholder="e.g., Unstop, MLH, Official Portal"
                        className="mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/40 focus:border-[#C7F36B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-opp-verified-date"
                        className="block text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        Last Verified Date
                      </label>
                      <input
                        id="admin-opp-verified-date"
                        type="date"
                        value={form.lastVerifiedDate}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, lastVerifiedDate: e.target.value }))
                        }
                        className="font-mono-tabular mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-sm text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-opp-open-date"
                        className="flex items-center gap-1.5 text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        <Calendar className="h-3.5 w-3.5 text-[#6FA3FF]" />
                        Applications Open Date (Optional)
                      </label>
                      <input
                        id="admin-opp-open-date"
                        type="date"
                        value={form.openDateIso}
                        onChange={(e) => setForm((f) => ({ ...f, openDateIso: e.target.value }))}
                        className="font-mono-tabular mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-sm text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none"
                      />
                      <p className="mt-1 text-[11px] text-[#F6F4EF]/52">
                        Set a future date to categorize under Upcoming.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="admin-opp-deadline"
                        className="flex items-center gap-1.5 text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        <Calendar className="h-3.5 w-3.5 text-[#C7F36B]" />
                        Application Deadline (Blank = Missing Deadline)
                      </label>
                      <input
                        id="admin-opp-deadline"
                        type="date"
                        value={form.deadlineIso}
                        onChange={(e) => setForm((f) => ({ ...f, deadlineIso: e.target.value }))}
                        className="font-mono-tabular mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-sm text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none"
                      />
                      <p className="mt-1 text-[11px] text-[#F6F4EF]/52">
                        Past dates auto-move to Expired; blank moves to Missing Deadline.
                      </p>
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="admin-opp-app-url"
                        className="block text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        Verified Direct Application URL (Optional)
                      </label>
                      <input
                        id="admin-opp-app-url"
                        type="url"
                        value={form.applicationUrl}
                        onChange={(e) => setForm((f) => ({ ...f, applicationUrl: e.target.value }))}
                        placeholder="https://... (specific opportunity application page)"
                        className="font-mono-tabular mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-xs text-[#F6F4EF] placeholder-[#F6F4EF]/40 focus:border-[#C7F36B] focus:outline-none"
                      />
                      {rawAppUrlWarning && (
                        <p className="mt-1 text-[11px] font-medium text-[#FF8066]">
                          {rawAppUrlWarning}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="admin-opp-org-url"
                        className="block text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        Organization Website URL (Optional)
                      </label>
                      <input
                        id="admin-opp-org-url"
                        type="url"
                        value={form.organizationWebsiteUrl}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, organizationWebsiteUrl: e.target.value }))
                        }
                        placeholder="https://organization.org"
                        className="font-mono-tabular mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-xs text-[#F6F4EF] placeholder-[#F6F4EF]/40 focus:border-[#C7F36B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-opp-info-url"
                        className="block text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        Official Information Page URL (Optional)
                      </label>
                      <input
                        id="admin-opp-info-url"
                        type="url"
                        value={form.informationUrl}
                        onChange={(e) => setForm((f) => ({ ...f, informationUrl: e.target.value }))}
                        placeholder="https://.../timeline-or-faq"
                        className="font-mono-tabular mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-xs text-[#F6F4EF] placeholder-[#F6F4EF]/40 focus:border-[#C7F36B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-opp-mode"
                        className="block text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        Format / Mode
                      </label>
                      <select
                        id="admin-opp-mode"
                        value={form.mode}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            mode: e.target.value as DashboardOpportunity['mode'],
                          }))
                        }
                        className="mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-sm text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none"
                      >
                        {MODE_OPTIONS.map((mode) => (
                          <option key={mode} value={mode} className="bg-[#0B1220]">
                            {mode}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="admin-opp-location"
                        className="block text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        Location
                      </label>
                      <input
                        id="admin-opp-location"
                        type="text"
                        value={form.location}
                        onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                        placeholder="e.g., Remote / Bengaluru"
                        className="mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/40 focus:border-[#C7F36B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-opp-eligibility"
                        className="block text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        Eligibility
                      </label>
                      <input
                        id="admin-opp-eligibility"
                        type="text"
                        value={form.eligibility}
                        onChange={(e) => setForm((f) => ({ ...f, eligibility: e.target.value }))}
                        placeholder="e.g., Undergraduate students across India"
                        className="mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/40 focus:border-[#C7F36B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-opp-reward"
                        className="block text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        Reward / Stipend / Benefit
                      </label>
                      <input
                        id="admin-opp-reward"
                        type="text"
                        value={form.reward}
                        onChange={(e) => setForm((f) => ({ ...f, reward: e.target.value }))}
                        placeholder="e.g., Stipend + Certificate / Prize Pool"
                        className="mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/40 focus:border-[#C7F36B] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="admin-opp-summary"
                        className="block text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        Description / Summary
                      </label>
                      <textarea
                        id="admin-opp-summary"
                        rows={3}
                        value={form.summary}
                        onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
                        placeholder="Concise, factual summary of the opportunity and selection process..."
                        className="mt-1.5 w-full border border-[#F6F4EF]/18 bg-[#111B2E] p-3 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/40 focus:border-[#C7F36B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-opp-skills"
                        className="block text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        Target Skills (comma-separated)
                      </label>
                      <input
                        id="admin-opp-skills"
                        type="text"
                        value={form.skillsText}
                        onChange={(e) => setForm((f) => ({ ...f, skillsText: e.target.value }))}
                        placeholder="Python, Product Strategy, Open Source"
                        className="mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-xs text-[#F6F4EF] placeholder-[#F6F4EF]/40 focus:border-[#C7F36B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-opp-duration"
                        className="block text-xs font-semibold text-[#F6F4EF]/80"
                      >
                        Duration / Timeline
                      </label>
                      <input
                        id="admin-opp-duration"
                        type="text"
                        value={form.duration}
                        onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))}
                        placeholder="e.g., 12 Weeks / 36-Hour Sprint"
                        className="mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#111B2E] px-3 text-xs text-[#F6F4EF] placeholder-[#F6F4EF]/40 focus:border-[#C7F36B] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="flex cursor-pointer items-start gap-2.5 border border-[#F6F4EF]/14 bg-[#111B2E] p-3 text-xs">
                        <input
                          type="checkbox"
                          checked={form.isDemoData}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, isDemoData: e.target.checked }))
                          }
                          className="mt-0.5 h-4 w-4 accent-[#FF8066]"
                        />
                        <span>
                          <strong className="text-[#FF8066]">Label as DEMO sample listing</strong>
                          <span className="block text-[#F6F4EF]/60">
                            DEMO entries are always visibly marked as DEMO and are kept out of the verified Active Opportunities list.
                          </span>
                        </span>
                      </label>
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F6F4EF]/12 px-5 py-4 sm:px-6">
              {viewMode === 'list' ? (
                <>
                  <p className="text-xs text-[#F6F4EF]/58">
                    Changes save automatically to this browser&apos;s local storage.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-10 border border-[#F6F4EF]/20 px-4 text-xs font-semibold text-[#F6F4EF] transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
                  >
                    Done
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('list');
                      setFormError(null);
                    }}
                    className="h-10 border border-[#F6F4EF]/20 px-4 text-xs font-semibold text-[#F6F4EF]/85 transition-colors hover:border-[#F6F4EF]/45 cursor-pointer"
                  >
                    Back to Listings
                  </button>
                  <button
                    type="submit"
                    form="opp-admin-form"
                    className="h-10 bg-[#C7F36B] px-5 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                  >
                    {form.id ? 'Save Opportunity Changes' : 'Add to Opportunity Hub'}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
