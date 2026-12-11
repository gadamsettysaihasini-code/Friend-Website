import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  BookmarkCheck,
  Building2,
  Calendar,
  CalendarCheck2,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Globe,
  Info,
  MapPin,
  Search,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  DASHBOARD_HUB_EVENTS,
  downloadEventIcs,
  type HubEventCategory,
  type HubEventFormat,
  type HubEventItem,
} from '../../data/eventsHubData';
import type { EventRegistrationRecord, MemberProfile } from '../../services/storageService';
import { EventsMonthlyCalendar } from './EventsMonthlyCalendar';

export type EventsHubView = 'explore' | 'calendar' | 'registered' | 'saved';

type DateFilterOption = 'all' | 'this-month' | 'next-month';
type FormatFilterOption = 'All' | HubEventFormat;

interface DashboardEventsTabProps {
  member: MemberProfile;
  eventRegistrations: EventRegistrationRecord[];
  savedEventIds: string[];
  initialView?: EventsHubView;
  onRegisterEvent: (eventId: string, eventTitle: string) => 'registered' | 'duplicate';
  onCancelEventRegistration: (eventId: string, eventTitle: string) => void;
  onToggleSaveEvent: (eventId: string, eventTitle: string) => void;
  onNotify?: (message: string) => void;
}

const CATEGORIES: HubEventCategory[] = [
  'All',
  'Hackathons',
  'Technical Workshops',
  'Webinars',
  'Leadership Programs',
  'Networking Events',
  'Competitions',
];

const CATEGORY_ACCENT: Record<Exclude<HubEventCategory, 'All'>, string> = {
  Hackathons: '#375CFF',
  'Technical Workshops': '#C7F36B',
  Webinars: '#6FA3FF',
  'Leadership Programs': '#C7F36B',
  'Networking Events': '#FF8066',
  Competitions: '#FF8066',
};

export function DashboardEventsTab({
  member,
  eventRegistrations,
  savedEventIds,
  initialView = 'explore',
  onRegisterEvent,
  onCancelEventRegistration,
  onToggleSaveEvent,
  onNotify,
}: DashboardEventsTabProps) {
  const [activeView, setActiveView] = useState<EventsHubView>(initialView);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<HubEventCategory>('All');
  const [formatFilter, setFormatFilter] = useState<FormatFilterOption>('All');
  const [dateFilter, setDateFilter] = useState<DateFilterOption>('all');
  const [selectedEvent, setSelectedEvent] = useState<HubEventItem | null>(null);
  const [registrationBanner, setRegistrationBanner] = useState<{
    type: 'success' | 'duplicate' | 'cancelled';
    event: HubEventItem;
    message: string;
  } | null>(null);

  useEffect(() => {
    setActiveView(initialView);
  }, [initialView]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedEvent) {
        setSelectedEvent(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedEvent]);

  const registeredMap = useMemo(() => {
    const map = new Map<string, EventRegistrationRecord>();
    for (const rec of eventRegistrations) {
      map.set(rec.eventId, rec);
    }
    return map;
  }, [eventRegistrations]);

  const registeredIds = useMemo(
    () => new Set(eventRegistrations.map((r) => r.eventId)),
    [eventRegistrations]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<HubEventCategory, number> = {
      All: DASHBOARD_HUB_EVENTS.length,
      Hackathons: 0,
      'Technical Workshops': 0,
      Webinars: 0,
      'Leadership Programs': 0,
      'Networking Events': 0,
      Competitions: 0,
    };
    for (const evt of DASHBOARD_HUB_EVENTS) {
      counts[evt.category] += 1;
    }
    return counts;
  }, []);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DASHBOARD_HUB_EVENTS.filter((evt) => {
      if (activeCategory !== 'All' && evt.category !== activeCategory) return false;
      if (formatFilter !== 'All' && evt.format !== formatFilter) return false;
      if (dateFilter === 'this-month' && !evt.dateIso.startsWith('2026-12')) return false;
      if (dateFilter === 'next-month' && !evt.dateIso.startsWith('2027-01')) return false;
      if (!q) return true;
      return (
        evt.title.toLowerCase().includes(q) ||
        evt.category.toLowerCase().includes(q) ||
        evt.organizer.toLowerCase().includes(q) ||
        evt.location.toLowerCase().includes(q) ||
        evt.format.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q) ||
        evt.tags.some((t) => t.toLowerCase().includes(q))
      );
    }).sort((a, b) => a.dateIso.localeCompare(b.dateIso));
  }, [activeCategory, dateFilter, formatFilter, searchQuery]);

  const registeredHubEvents = useMemo(
    () =>
      DASHBOARD_HUB_EVENTS.filter((evt) => registeredIds.has(evt.id)).sort((a, b) =>
        a.dateIso.localeCompare(b.dateIso)
      ),
    [registeredIds]
  );

  const savedHubEvents = useMemo(() => {
    const savedSet = new Set(savedEventIds);
    return DASHBOARD_HUB_EVENTS.filter((evt) => savedSet.has(evt.id)).sort((a, b) =>
      a.dateIso.localeCompare(b.dateIso)
    );
  }, [savedEventIds]);

  const handleRegister = (evt: HubEventItem) => {
    const status = onRegisterEvent(evt.id, evt.title);
    if (status === 'duplicate') {
      setRegistrationBanner({
        type: 'duplicate',
        event: evt,
        message: `You are already registered for "${evt.title}" — duplicate registration prevented.`,
      });
    } else {
      setRegistrationBanner({
        type: 'success',
        event: evt,
        message: `Registration confirmed for "${evt.title}" using your profile (${member.fullName}).`,
      });
    }
  };

  const handleCancel = (evt: HubEventItem) => {
    onCancelEventRegistration(evt.id, evt.title);
    setRegistrationBanner({
      type: 'cancelled',
      event: evt,
      message: `Demo registration cancelled for "${evt.title}". My Registered Events updated.`,
    });
  };

  const handleDownloadIcs = (evt: HubEventItem) => {
    downloadEventIcs(evt);
    onNotify?.(`Calendar file downloaded for "${evt.title}".`);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    setFormatFilter('All');
    setDateFilter('all');
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    activeCategory !== 'All' ||
    formatFilter !== 'All' ||
    dateFilter !== 'all';

  const renderEventCard = (evt: HubEventItem, context: 'explore' | 'registered' | 'saved') => {
    const isRegistered = registeredIds.has(evt.id);
    const isSaved = savedEventIds.includes(evt.id);
    const accentColor = CATEGORY_ACCENT[evt.category];
    const regRecord = registeredMap.get(evt.id);

    return (
      <motion.article
        layout
        key={`${context}-${evt.id}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        role="button"
        tabIndex={0}
        onClick={() => setSelectedEvent(evt)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setSelectedEvent(evt);
          }
        }}
        aria-label={`View event details for ${evt.title}`}
        className="group flex flex-col justify-between overflow-hidden border border-[#F6F4EF]/12 bg-[#111B2E] text-left transition-colors hover:border-[#C7F36B]/55 hover:bg-[#142038] focus-visible:border-[#C7F36B] focus-visible:outline-none cursor-pointer"
      >
        <div>
          {/* Top 2px Category Hairline */}
          <div
            className="h-[2px] w-full opacity-85 transition-opacity group-hover:opacity-100"
            style={{ backgroundColor: accentColor }}
            aria-hidden="true"
          />

          {/* Event Photograph with Clean Measured Scrim */}
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B1220]">
            <img
              src={evt.image}
              alt={evt.imageAlt}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1220]/90 via-[#0B1220]/25 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
              <p className="font-mono-tabular text-xs font-semibold text-[#F6F4EF]">
                {evt.dateLabel} · {evt.format}
              </p>
              {isRegistered && (
                <span className="inline-flex items-center gap-1 bg-[#C7F36B] px-2 py-0.5 text-[11px] font-bold text-[#0B1220]">
                  <Check className="h-3 w-3" />
                  Registered
                </span>
              )}
            </div>
          </div>

          <div className="p-5 sm:p-6">
            {/* Unboxed Metadata Line + Save Bookmark */}
            <div className="flex items-start justify-between gap-3">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold">
                <span className="font-mono-tabular font-bold text-[#FF8066]">DEMO DATA</span>
                <span className="text-[#F6F4EF]/30" aria-hidden="true">
                  ·
                </span>
                <span style={{ color: accentColor }}>{evt.category}</span>
                <span className="text-[#F6F4EF]/30" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#F6F4EF]/75">{evt.format}</span>
              </p>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSaveEvent(evt.id, evt.title);
                }}
                aria-pressed={isSaved}
                aria-label={isSaved ? `Remove ${evt.title} from saved events` : `Save ${evt.title}`}
                className={`inline-flex shrink-0 items-center gap-1.5 border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isSaved
                    ? 'border-[#C7F36B] bg-[#C7F36B]/14 text-[#C7F36B]'
                    : 'border-[#F6F4EF]/16 text-[#F6F4EF]/72 hover:border-[#C7F36B] hover:text-[#C7F36B]'
                }`}
              >
                {isSaved ? (
                  <BookmarkCheck className="h-3.5 w-3.5" />
                ) : (
                  <Bookmark className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            {/* Event Title & Organizer */}
            <h3 className="font-display mt-3 text-lg font-bold leading-snug text-[#F6F4EF] transition-colors group-hover:text-[#C7F36B]">
              {evt.title}
            </h3>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#F6F4EF]/68">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-[#375CFF]" aria-hidden="true" />
              <span className="truncate">{evt.organizer}</span>
            </p>

            {/* Description */}
            <p className="mt-3 text-sm leading-relaxed text-[#F6F4EF]/76">{evt.description}</p>

            {/* Structured Date, Location, Deadline (and Available Seats ONLY when real data exists) */}
            <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-[#F6F4EF]/10 pt-3.5 text-xs sm:grid-cols-2">
              <div>
                <dt className="flex items-center gap-1.5 text-[11px] text-[#F6F4EF]/52">
                  <Calendar className="h-3 w-3 text-[#C7F36B]" aria-hidden="true" />
                  Event Date
                </dt>
                <dd className="font-mono-tabular mt-0.5 font-semibold text-[#F6F4EF]">
                  {evt.dateLabel}
                </dd>
                <dd className="font-mono-tabular text-[11px] text-[#F6F4EF]/58">
                  {evt.timeLabel}
                </dd>
              </div>

              <div>
                <dt className="flex items-center gap-1.5 text-[11px] text-[#F6F4EF]/52">
                  {evt.format === 'Online' ? (
                    <Globe className="h-3 w-3 text-[#375CFF]" aria-hidden="true" />
                  ) : (
                    <MapPin className="h-3 w-3 text-[#FF8066]" aria-hidden="true" />
                  )}
                  Format & Location
                </dt>
                <dd className="mt-0.5 font-medium text-[#F6F4EF]/90">
                  {evt.format} · {evt.location}
                </dd>
              </div>

              <div>
                <dt className="flex items-center gap-1.5 text-[11px] text-[#F6F4EF]/52">
                  <Clock className="h-3 w-3 text-[#375CFF]" aria-hidden="true" />
                  Registration Deadline
                </dt>
                <dd className="font-mono-tabular mt-0.5 font-semibold text-[#F6F4EF]/90">
                  {evt.registrationDeadline}
                </dd>
              </div>

              {typeof evt.availableSeats === 'number' && (
                <div>
                  <dt className="flex items-center gap-1.5 text-[11px] text-[#F6F4EF]/52">
                    <Users className="h-3 w-3 text-[#C7F36B]" aria-hidden="true" />
                    Available Seats
                  </dt>
                  <dd className="font-mono-tabular mt-0.5 font-semibold text-[#C7F36B]">
                    {evt.availableSeats} seats remaining
                  </dd>
                </div>
              )}
            </dl>

            {context === 'registered' && regRecord && (
              <p className="mt-3 border-t border-[#F6F4EF]/10 pt-3 text-xs text-[#C7F36B]">
                Registered as <strong className="text-[#F6F4EF]">{regRecord.name}</strong> ({regRecord.email})
              </p>
            )}
          </div>
        </div>

        {/* Card Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#F6F4EF]/10 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[#F6F4EF]/80 underline decoration-[#375CFF] underline-offset-4 transition-colors group-hover:text-[#C7F36B]">
              View Details
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleDownloadIcs(evt);
              }}
              aria-label={`Add ${evt.title} to calendar`}
              title="Add to Calendar (.ics)"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#F6F4EF]/65 transition-colors hover:text-[#C7F36B] whitespace-nowrap cursor-pointer"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Add to Calendar</span>
            </button>
          </div>

          {isRegistered ? (
            context === 'registered' ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCancel(evt);
                }}
                className="inline-flex items-center gap-1.5 border border-[#FF8066]/55 bg-[#FF8066]/10 px-3.5 py-2 text-xs font-bold text-[#FF8066] transition-colors hover:bg-[#FF8066] hover:text-[#0B1220] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Cancel Registration</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRegister(evt);
                }}
                className="inline-flex items-center gap-1.5 border border-[#C7F36B]/55 bg-[#C7F36B]/14 px-3.5 py-2 text-xs font-bold text-[#C7F36B] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Registered</span>
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleRegister(evt);
              }}
              className="inline-flex items-center gap-1.5 bg-[#C7F36B] px-4 py-2 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Register Now</span>
            </button>
          )}
        </div>
      </motion.article>
    );
  };

  return (
    <div className="space-y-6">
      {/* Events Hub KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="border border-[#F6F4EF]/12 bg-[#111B2E] p-4 sm:p-5">
          <p className="text-xs text-[#F6F4EF]/58">Upcoming Demo Events</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#F6F4EF]">
            {DASHBOARD_HUB_EVENTS.length}
          </p>
          <p className="mt-1 text-[11px] font-semibold text-[#FF8066]">
            DEMO DATA · Sample calendar
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveView('calendar')}
          className="border border-[#F6F4EF]/12 bg-[#111B2E] p-4 text-left transition-colors hover:border-[#375CFF] hover:bg-[#142038] sm:p-5 cursor-pointer"
        >
          <p className="text-xs text-[#F6F4EF]/58">Event Categories</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#C7F36B]">6</p>
          <p className="mt-1 text-[11px] text-[#F6F4EF]/58">Open Monthly Calendar</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('registered')}
          className="border border-[#F6F4EF]/12 bg-[#111B2E] p-4 text-left transition-colors hover:border-[#C7F36B] hover:bg-[#142038] sm:p-5 cursor-pointer"
        >
          <p className="text-xs text-[#F6F4EF]/58">My Registered Events</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#C7F36B]">
            {registeredHubEvents.length}
          </p>
          <p className="mt-1 text-[11px] text-[#F6F4EF]/58">Manage registrations</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('saved')}
          className="border border-[#F6F4EF]/12 bg-[#111B2E] p-4 text-left transition-colors hover:border-[#375CFF] hover:bg-[#142038] sm:p-5 cursor-pointer"
        >
          <p className="text-xs text-[#F6F4EF]/58">Saved Events</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#375CFF]">
            {savedHubEvents.length}
          </p>
          <p className="mt-1 text-[11px] text-[#F6F4EF]/58">Bookmarked locally</p>
        </button>
      </div>

      {/* Registration Success / Duplicate / Cancellation Feedback Banner */}
      <AnimatePresence>
        {registrationBanner && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`flex flex-col gap-3 border p-4 sm:flex-row sm:items-center sm:justify-between ${
              registrationBanner.type === 'success'
                ? 'border-[#C7F36B]/55 bg-[#C7F36B]/12 text-[#F6F4EF]'
                : registrationBanner.type === 'duplicate'
                  ? 'border-[#375CFF]/60 bg-[#375CFF]/15 text-[#F6F4EF]'
                  : 'border-[#FF8066]/55 bg-[#FF8066]/12 text-[#F6F4EF]'
            }`}
          >
            <div className="flex items-start gap-2.5 text-xs sm:text-sm">
              {registrationBanner.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C7F36B]" />
              ) : (
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#6FA3FF]" />
              )}
              <div>
                <p className="font-semibold text-[#F6F4EF]">{registrationBanner.message}</p>
                {registrationBanner.type === 'success' && (
                  <p className="mt-0.5 text-xs text-[#F6F4EF]/70">
                    Saved locally in your browser for {member.college} · {member.email}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {registrationBanner.type === 'success' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleDownloadIcs(registrationBanner.event)}
                    className="inline-flex items-center gap-1.5 border border-[#C7F36B]/50 bg-[#0B1220] px-3 py-1.5 text-xs font-semibold text-[#C7F36B] hover:border-[#C7F36B] whitespace-nowrap cursor-pointer"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                    <span>Add to Calendar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveView('registered')}
                    className="bg-[#C7F36B] px-3 py-1.5 text-xs font-bold text-[#0B1220] hover:bg-[#375CFF] hover:text-[#F6F4EF] whitespace-nowrap cursor-pointer"
                  >
                    View My Registered
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setRegistrationBanner(null)}
                aria-label="Dismiss notification"
                className="inline-flex h-7 w-7 items-center justify-center text-[#F6F4EF]/70 hover:text-[#F6F4EF] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hub Header, Navigation Tabs & Filter Bar */}
      <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#FF8066]">
              DEMO DATA · Student Events & Interactive Calendar
            </p>
            <h2 className="font-display mt-1 text-xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-2xl">
              Events & Experience Hub
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#F6F4EF]/70">
              Discover hackathons, technical workshops, webinars, leadership cohorts, networking salons, and competitions. Register instantly using your profile (<strong className="text-[#F6F4EF]">{member.fullName}</strong>) and export events to your calendar.
            </p>
          </div>

          {/* 4-View Hub Switcher */}
          <div
            className="flex shrink-0 flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Events Hub views"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'explore'}
              onClick={() => setActiveView('explore')}
              className={`inline-flex h-10 items-center gap-1.5 px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'explore'
                  ? 'bg-[#C7F36B] text-[#0B1220]'
                  : 'border border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]/80 hover:border-[#C7F36B] hover:text-[#C7F36B]'
              }`}
            >
              <span>Explore Events</span>
              <span className="font-mono-tabular opacity-80">({DASHBOARD_HUB_EVENTS.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'calendar'}
              onClick={() => setActiveView('calendar')}
              className={`inline-flex h-10 items-center gap-1.5 px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'calendar'
                  ? 'bg-[#375CFF] text-[#F6F4EF]'
                  : 'border border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]/80 hover:border-[#375CFF] hover:text-[#F6F4EF]'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Monthly Calendar</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'registered'}
              onClick={() => setActiveView('registered')}
              className={`inline-flex h-10 items-center gap-1.5 px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'registered'
                  ? 'bg-[#C7F36B] text-[#0B1220]'
                  : 'border border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]/80 hover:border-[#C7F36B] hover:text-[#C7F36B]'
              }`}
            >
              <CalendarCheck2 className="h-3.5 w-3.5" />
              <span>My Registered Events</span>
              <span className="font-mono-tabular opacity-85">({registeredHubEvents.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'saved'}
              onClick={() => setActiveView('saved')}
              className={`inline-flex h-10 items-center gap-1.5 px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'saved'
                  ? 'bg-[#375CFF] text-[#F6F4EF]'
                  : 'border border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]/80 hover:border-[#375CFF] hover:text-[#F6F4EF]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>Saved</span>
              <span className="font-mono-tabular opacity-85">({savedHubEvents.length})</span>
            </button>
          </div>
        </div>

        {/* Search, Date, Format & Category Filters (Explore Events View) */}
        {activeView === 'explore' && (
          <div className="mt-5 space-y-4 border-t border-[#F6F4EF]/10 pt-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              {/* Working Search Input */}
              <div className="relative flex-1 lg:max-w-md">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F6F4EF]/45"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search events by title, city, organizer, or topic..."
                  aria-label="Search events"
                  className="h-11 w-full border border-[#F6F4EF]/18 bg-[#0B1220] pr-10 pl-10 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/42 transition-colors focus:border-[#C7F36B] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear event search"
                    className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center text-[#F6F4EF]/55 hover:text-[#C7F36B] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Date & Format Filter Controls */}
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="flex h-11 items-center gap-2 border border-[#F6F4EF]/18 bg-[#0B1220] px-3 text-xs text-[#F6F4EF]/65">
                  <Calendar className="h-3.5 w-3.5 shrink-0 text-[#C7F36B]" aria-hidden="true" />
                  <span className="sr-only">Filter events by date</span>
                  <select
                    aria-label="Filter events by date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value as DateFilterOption)}
                    className="bg-transparent pr-1 text-xs font-semibold text-[#F6F4EF] focus:outline-none cursor-pointer"
                  >
                    <option value="all" className="bg-[#0B1220] text-[#F6F4EF]">
                      Date: All Upcoming
                    </option>
                    <option value="this-month" className="bg-[#0B1220] text-[#F6F4EF]">
                      Date: December 2026
                    </option>
                    <option value="next-month" className="bg-[#0B1220] text-[#F6F4EF]">
                      Date: January 2027
                    </option>
                  </select>
                </label>

                <div
                  className="inline-flex h-11 items-center border border-[#F6F4EF]/18 bg-[#0B1220] p-1"
                  role="group"
                  aria-label="Filter by event format"
                >
                  {(['All', 'Online', 'Offline'] as FormatFilterOption[]).map((fmt) => {
                    const active = formatFilter === fmt;
                    return (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setFormatFilter(fmt)}
                        aria-pressed={active}
                        className={`h-full px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#375CFF] text-[#F6F4EF]'
                            : 'text-[#F6F4EF]/70 hover:text-[#F6F4EF]'
                        }`}
                      >
                        {fmt === 'All' ? 'All Formats' : fmt}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 6 Required Category Filter Tabs */}
            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Filter events by category"
            >
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(cat)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#375CFF] text-[#F6F4EF]'
                        : 'border border-[#F6F4EF]/14 bg-[#0B1220]/80 text-[#F6F4EF]/75 hover:border-[#C7F36B]/60 hover:text-[#F6F4EF]'
                    }`}
                  >
                    <span>{cat}</span>
                    <span className="font-mono-tabular text-[11px] opacity-75">
                      {categoryCounts[cat]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#F6F4EF]/58">
              <p>
                Showing{' '}
                <span className="font-mono-tabular font-semibold text-[#F6F4EF]">
                  {filteredEvents.length}
                </span>{' '}
                of{' '}
                <span className="font-mono-tabular text-[#F6F4EF]">
                  {DASHBOARD_HUB_EVENTS.length}
                </span>{' '}
                upcoming demo events · DEMO DATA
              </p>
              {hasActiveFilters && (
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

      {/* Active View Body */}
      <AnimatePresence mode="wait">
        {activeView === 'explore' && (
          <motion.div
            key="events-explore"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-8"
          >
            {filteredEvents.length === 0 ? (
              <div className="border border-[#F6F4EF]/12 bg-[#111B2E] px-6 py-14 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#F6F4EF]/16 bg-[#0B1220] text-[#C7F36B]">
                  <Search className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-[#F6F4EF]">
                  No matching events found
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#F6F4EF]/65">
                  No demo events match your current search, category, date, or format filters. Reset filters to browse all six event tracks.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 inline-flex items-center justify-center bg-[#C7F36B] px-5 py-2.5 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {filteredEvents.map((evt) => renderEventCard(evt, 'explore'))}
              </div>
            )}

            {/* Dedicated My Registered Events Section (Always Accessible Below Explore Grid) */}
            <section
              id="my-registered-events-section"
              aria-labelledby="my-registered-events-heading"
              className="border border-[#F6F4EF]/14 bg-[#0D1628] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F6F4EF]/10 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <CalendarCheck2 className="h-4 w-4 text-[#C7F36B]" aria-hidden="true" />
                    <h3
                      id="my-registered-events-heading"
                      className="font-display text-lg font-bold text-[#F6F4EF]"
                    >
                      My Registered Events
                    </h3>
                    <span className="font-mono-tabular text-xs font-semibold text-[#C7F36B]">
                      ({registeredHubEvents.length})
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#F6F4EF]/60">
                    Demo registrations linked to {member.fullName} · Persisted locally in your browser
                  </p>
                </div>

                {registeredHubEvents.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveView('registered')}
                    className="text-xs font-semibold text-[#C7F36B] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Open full My Registered view
                  </button>
                )}
              </div>

              {registeredHubEvents.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm font-medium text-[#F6F4EF]/82">
                    You have not registered for any events yet.
                  </p>
                  <p className="mt-1 text-xs text-[#F6F4EF]/52">
                    Click <strong className="text-[#F6F4EF]/85">Register Now</strong> on any event above to reserve your demo spot instantly with your profile.
                  </p>
                </div>
              ) : (
                <div className="mt-4 divide-y divide-[#F6F4EF]/10">
                  {registeredHubEvents.map((evt) => (
                    <div
                      key={evt.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedEvent(evt)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedEvent(evt);
                        }
                      }}
                      className="flex flex-col gap-3 py-4 first:pt-1 last:pb-0 transition-colors hover:bg-[#111B2E]/60 sm:flex-row sm:items-center sm:justify-between sm:px-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-x-2 text-xs">
                          <span className="font-mono-tabular font-bold text-[#FF8066]">
                            DEMO DATA
                          </span>
                          <span className="text-[#F6F4EF]/30">·</span>
                          <span className="font-semibold text-[#C7F36B]">{evt.category}</span>
                          <span className="text-[#F6F4EF]/30">·</span>
                          <span className="font-mono-tabular text-[#F6F4EF]/75">
                            {evt.dateLabel} · {evt.format}
                          </span>
                        </p>
                        <p className="font-display mt-1 text-sm font-bold text-[#F6F4EF]">
                          {evt.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[#F6F4EF]/58">
                          {evt.organizer} · {evt.location}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadIcs(evt);
                          }}
                          className="inline-flex h-8 items-center gap-1.5 border border-[#F6F4EF]/18 px-3 text-xs font-semibold text-[#F6F4EF]/85 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] whitespace-nowrap cursor-pointer"
                        >
                          <CalendarPlus className="h-3.5 w-3.5" />
                          <span>Add to Calendar</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCancel(evt);
                          }}
                          className="inline-flex h-8 items-center gap-1.5 border border-[#FF8066]/45 px-3 text-xs font-semibold text-[#FF8066] transition-colors hover:bg-[#FF8066] hover:text-[#0B1220] whitespace-nowrap cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Cancel Registration</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </motion.div>
        )}

        {activeView === 'calendar' && (
          <motion.div
            key="events-calendar"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <EventsMonthlyCalendar
              events={DASHBOARD_HUB_EVENTS}
              registeredEventIds={registeredIds}
              savedEventIds={savedEventIds}
              onSelectEvent={setSelectedEvent}
              onRegisterEvent={handleRegister}
              onCancelRegistration={handleCancel}
              onToggleSaveEvent={(evt) => onToggleSaveEvent(evt.id, evt.title)}
              onCalendarDownloaded={(title) =>
                onNotify?.(`Calendar file downloaded for "${title}".`)
              }
            />
          </motion.div>
        )}

        {activeView === 'registered' && (
          <motion.section
            key="events-registered"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            aria-label="My Registered Events"
            className="space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border border-[#F6F4EF]/12 bg-[#111B2E] px-5 py-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#F6F4EF]">
                  My Registered Events{' '}
                  <span className="font-mono-tabular text-[#C7F36B]">
                    ({registeredHubEvents.length})
                  </span>
                </h3>
                <p className="mt-0.5 text-xs text-[#F6F4EF]/60">
                  Registered with your profile ({member.fullName} · {member.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveView('explore')}
                className="inline-flex h-9 items-center border border-[#F6F4EF]/18 px-3.5 text-xs font-semibold text-[#F6F4EF]/85 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] whitespace-nowrap cursor-pointer"
              >
                Explore All Events
              </button>
            </div>

            {registeredHubEvents.length === 0 ? (
              <div className="border border-[#F6F4EF]/12 bg-[#111B2E] px-6 py-16 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#F6F4EF]/16 bg-[#0B1220] text-[#C7F36B]">
                  <CalendarCheck2 className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-[#F6F4EF]">
                  No registered events yet
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#F6F4EF]/65">
                  Browse hackathons, technical workshops, webinars, leadership cohorts, and networking salons to reserve your spot using your existing profile.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveView('explore')}
                  className="mt-5 inline-flex items-center justify-center bg-[#C7F36B] px-5 py-2.5 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                >
                  Browse Upcoming Events
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {registeredHubEvents.map((evt) => renderEventCard(evt, 'registered'))}
              </div>
            )}
          </motion.section>
        )}

        {activeView === 'saved' && (
          <motion.section
            key="events-saved"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            aria-label="Saved Events"
            className="space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border border-[#F6F4EF]/12 bg-[#111B2E] px-5 py-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#F6F4EF]">
                  Saved Events{' '}
                  <span className="font-mono-tabular text-[#6FA3FF]">
                    ({savedHubEvents.length})
                  </span>
                </h3>
                <p className="mt-0.5 text-xs text-[#F6F4EF]/60">
                  Bookmarked locally in your browser · Click any event to inspect or register
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveView('explore')}
                className="inline-flex h-9 items-center border border-[#F6F4EF]/18 px-3.5 text-xs font-semibold text-[#F6F4EF]/85 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] whitespace-nowrap cursor-pointer"
              >
                Explore All Events
              </button>
            </div>

            {savedHubEvents.length === 0 ? (
              <div className="border border-[#F6F4EF]/12 bg-[#111B2E] px-6 py-16 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#F6F4EF]/16 bg-[#0B1220] text-[#375CFF]">
                  <Bookmark className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-[#F6F4EF]">
                  No saved events yet
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#F6F4EF]/65">
                  Save events you want to revisit later from the Events Hub or Monthly Calendar. Your bookmarks persist automatically in this browser.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveView('explore')}
                  className="mt-5 inline-flex items-center justify-center bg-[#C7F36B] px-5 py-2.5 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                >
                  Explore Events
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {savedHubEvents.map((evt) => renderEventCard(evt, 'saved'))}
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Complete Event Details Modal */}
      <AnimatePresence>
        {selectedEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedEvent(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#060A14]/84 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="hub-event-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]"
            >
              {/* Banner Photo */}
              <div className="relative aspect-[16/8] w-full overflow-hidden bg-[#111B2E]">
                <img
                  src={selectedEvent.image}
                  alt={selectedEvent.imageAlt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/35 to-transparent"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  aria-label="Close event details"
                  className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center border border-[#F6F4EF]/25 bg-[#0B1220]/85 text-[#F6F4EF] transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6 sm:p-7">
                {/* Header Metadata */}
                <p className="flex flex-wrap items-center gap-x-2 text-xs font-semibold">
                  <span className="font-mono-tabular font-bold text-[#FF8066]">DEMO DATA</span>
                  <span className="text-[#F6F4EF]/30">·</span>
                  <span style={{ color: CATEGORY_ACCENT[selectedEvent.category] }}>
                    {selectedEvent.category}
                  </span>
                  <span className="text-[#F6F4EF]/30">·</span>
                  <span className="text-[#F6F4EF]/75">{selectedEvent.format}</span>
                </p>

                <h3
                  id="hub-event-modal-title"
                  className="font-display mt-2 text-xl font-extrabold leading-tight text-[#F6F4EF] sm:text-2xl"
                >
                  {selectedEvent.title}
                </h3>
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#F6F4EF]/68">
                  <Building2 className="h-3.5 w-3.5 text-[#375CFF]" />
                  <span>{selectedEvent.organizer}</span>
                </p>

                {/* Description */}
                <p className="mt-4 text-sm leading-relaxed text-[#F6F4EF]/84">
                  {selectedEvent.description}
                </p>

                {/* Structured Fact Sheet */}
                <dl className="mt-5 grid grid-cols-1 gap-4 border-y border-[#F6F4EF]/10 py-4 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="flex items-center gap-1.5 text-[#F6F4EF]/52">
                      <Calendar className="h-3.5 w-3.5 text-[#C7F36B]" />
                      Event Date & Time
                    </dt>
                    <dd className="font-mono-tabular mt-1 font-semibold text-[#F6F4EF]">
                      {selectedEvent.dateLabel} · {selectedEvent.timeLabel}
                    </dd>
                  </div>

                  <div>
                    <dt className="flex items-center gap-1.5 text-[#F6F4EF]/52">
                      {selectedEvent.format === 'Online' ? (
                        <Globe className="h-3.5 w-3.5 text-[#375CFF]" />
                      ) : (
                        <MapPin className="h-3.5 w-3.5 text-[#FF8066]" />
                      )}
                      Format & Location
                    </dt>
                    <dd className="mt-1 font-semibold text-[#F6F4EF]">
                      {selectedEvent.format} · {selectedEvent.location}
                    </dd>
                  </div>

                  <div>
                    <dt className="flex items-center gap-1.5 text-[#F6F4EF]/52">
                      <Clock className="h-3.5 w-3.5 text-[#375CFF]" />
                      Registration Deadline
                    </dt>
                    <dd className="font-mono-tabular mt-1 font-semibold text-[#F6F4EF]">
                      {selectedEvent.registrationDeadline}
                    </dd>
                  </div>

                  {typeof selectedEvent.availableSeats === 'number' && (
                    <div>
                      <dt className="flex items-center gap-1.5 text-[#F6F4EF]/52">
                        <Users className="h-3.5 w-3.5 text-[#C7F36B]" />
                        Available Seats
                      </dt>
                      <dd className="font-mono-tabular mt-1 font-semibold text-[#C7F36B]">
                        {selectedEvent.availableSeats} seats remaining
                      </dd>
                    </div>
                  )}
                </dl>

                {/* Agenda & Takeaways */}
                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-12">
                  <div className="sm:col-span-7">
                    <h4 className="text-xs font-bold text-[#C7F36B]">Session Agenda</h4>
                    <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#F6F4EF]/82">
                      {selectedEvent.agenda.map((step, idx) => (
                        <li key={step} className="flex items-start gap-2">
                          <span className="font-mono-tabular shrink-0 text-[#6FA3FF]">
                            0{idx + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="sm:col-span-5">
                    <h4 className="text-xs font-bold text-[#6FA3FF]">Key Takeaways</h4>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#F6F4EF]/80">
                      {selectedEvent.takeaways.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C7F36B]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Member Profile Registration Context & DEMO DATA Notice */}
                <div className="mt-5 border border-[#F6F4EF]/14 bg-[#111B2E] p-4 text-xs">
                  <div className="flex items-start gap-2.5">
                    <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#C7F36B]" />
                    <div className="space-y-1">
                      <p className="font-semibold text-[#F6F4EF]">
                        {registeredIds.has(selectedEvent.id)
                          ? `Registered as ${member.fullName} (${member.email})`
                          : `One-Click Registration Using Your Profile`}
                      </p>
                      <p className="text-[#F6F4EF]/70">
                        {member.fullName} · {member.department}, {member.college} ({member.academicYear})
                      </p>
                      <p className="pt-1 text-[11px] text-[#F6F4EF]/52">
                        DEMO DATA — Sample event schedule stored locally in your browser. Live seat availability and external registration portals are omitted for demo listings.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Modal Action Footer */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F6F4EF]/12 pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleSaveEvent(selectedEvent.id, selectedEvent.title)}
                      aria-pressed={savedEventIds.includes(selectedEvent.id)}
                      className={`inline-flex items-center gap-1.5 border px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        savedEventIds.includes(selectedEvent.id)
                          ? 'border-[#C7F36B] bg-[#C7F36B]/14 text-[#C7F36B]'
                          : 'border-[#F6F4EF]/20 text-[#F6F4EF] hover:border-[#C7F36B] hover:text-[#C7F36B]'
                      }`}
                    >
                      {savedEventIds.includes(selectedEvent.id) ? (
                        <BookmarkCheck className="h-3.5 w-3.5" />
                      ) : (
                        <Bookmark className="h-3.5 w-3.5" />
                      )}
                      <span>{savedEventIds.includes(selectedEvent.id) ? 'Saved' : 'Save Event'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadIcs(selectedEvent)}
                      className="inline-flex items-center gap-1.5 border border-[#F6F4EF]/20 px-3.5 py-2.5 text-xs font-semibold text-[#F6F4EF] transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] whitespace-nowrap cursor-pointer"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      <span>Add to Calendar</span>
                    </button>
                  </div>

                  {registeredIds.has(selectedEvent.id) ? (
                    <button
                      type="button"
                      onClick={() => handleCancel(selectedEvent)}
                      className="inline-flex items-center gap-1.5 border border-[#FF8066]/60 bg-[#FF8066]/12 px-5 py-2.5 text-xs font-bold text-[#FF8066] transition-colors hover:bg-[#FF8066] hover:text-[#0B1220] whitespace-nowrap cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Cancel Registration</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRegister(selectedEvent)}
                      className="inline-flex items-center gap-1.5 bg-[#C7F36B] px-5 py-2.5 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] whitespace-nowrap cursor-pointer"
                    >
                      <span>Register Now</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
