import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Download,
  History,
  MapPin,
  Users,
  X,
} from 'lucide-react';
import {
  RECURRING_CALENDAR_CADENCE,
  SAMPLE_EVENTS,
  type CommunityEvent,
  type EventCategory,
  type EventFormat,
  type EventTimeline,
} from '../data/interactupData';
import { EditorialImage } from './EditorialImage';
import {
  storageService,
  type EventRegistrationRecord,
} from '../services/storageService';

interface EventsSectionProps {
  studentName?: string;
}

function formatRegistrationDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Saved locally';
  }
}

const CATEGORIES: EventCategory[] = ['All', 'Speaking', 'Networking', 'Strategy', 'Workshop'];
const FORMATS: EventFormat[] = ['All', 'Live Online', 'Campus Chapter'];

function downloadIcsReminder(event: CommunityEvent) {
  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  const formatStamp = (d: Date) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T140000Z`;
  const formatEnd = (d: Date) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T153000Z`;

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//INTERACTUP//Community Events//EN',
    'BEGIN:VEVENT',
    `UID:${event.id}@interactup.in`,
    `DTSTAMP:${formatStamp(now)}`,
    `DTSTART:${formatStamp(nextWeek)}`,
    `DTEND:${formatEnd(nextWeek)}`,
    `SUMMARY:INTERACTUP — ${event.title}`,
    `DESCRIPTION:${event.summary.replace(/\n/g, ' ')} (Check official live cohort time at https://www.interactup.in)`,
    `LOCATION:${event.location}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.id}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function EventsSection({ studentName = '' }: EventsSectionProps) {
  const [timeline, setTimeline] = useState<EventTimeline>('upcoming');
  const [category, setCategory] = useState<EventCategory>('All');
  const [format, setFormat] = useState<EventFormat>('All');
  const [showCadenceStrip, setShowCadenceStrip] = useState(true);
  const [activeEvent, setActiveEvent] = useState<CommunityEvent | null>(null);
  const [registrations, setRegistrations] = useState<EventRegistrationRecord[]>(() =>
    storageService.getEventRegistrations()
  );

  // RSVP inline modal form state
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpEmail, setRsvpEmail] = useState('');
  const [rsvpError, setRsvpError] = useState('');
  const [duplicateNotice, setDuplicateNotice] = useState('');
  const [rsvpConfirmed, setRsvpConfirmed] = useState(false);

  useEffect(() => {
    storageService.saveEventRegistrations(registrations);
  }, [registrations]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveEvent(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!activeEvent) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [activeEvent]);

  const upcomingCount = useMemo(
    () => SAMPLE_EVENTS.filter((e) => e.timeline === 'upcoming').length,
    []
  );
  const pastCount = useMemo(
    () => SAMPLE_EVENTS.filter((e) => e.timeline === 'past').length,
    []
  );

  const filteredEvents = useMemo(() => {
    return SAMPLE_EVENTS.filter((evt) => {
      const matchTimeline = evt.timeline === timeline;
      const matchCat = category === 'All' || evt.category === category;
      const matchFormat = format === 'All' || evt.format === format;
      return matchTimeline && matchCat && matchFormat;
    });
  }, [timeline, category, format]);

  const featuredEvent = filteredEvents.find((e) => e.featured) ?? filteredEvents[0] ?? null;
  const remainingEvents = filteredEvents.filter((e) => e.id !== featuredEvent?.id);

  const getRegistration = (eventId: string) =>
    registrations.find((record) => record.eventId === eventId) ?? null;

  const activeRegistration = activeEvent ? getRegistration(activeEvent.id) : null;

  const openEventModal = (evt: CommunityEvent) => {
    const existing = getRegistration(evt.id);
    const latestKnown = registrations[registrations.length - 1];
    setActiveEvent(evt);
    setRsvpError('');
    setDuplicateNotice('');
    setRsvpConfirmed(Boolean(existing));
    setRsvpName(existing?.name ?? (studentName || latestKnown?.name || ''));
    setRsvpEmail(existing?.email ?? (latestKnown?.email !== 'saved@local.demo' ? latestKnown?.email ?? '' : ''));
  };

  const handleOpenById = (eventId: string) => {
    const found = SAMPLE_EVENTS.find((e) => e.id === eventId);
    if (found) openEventModal(found);
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent) return;

    const cleanName = rsvpName.trim();
    const cleanEmail = rsvpEmail.trim().toLowerCase();

    if (cleanName.length < 2) {
      setRsvpError('Please enter your full name (at least 2 characters).');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setRsvpError('Please enter a valid email address.');
      return;
    }

    // Explicit duplicate registration prevention by eventId or matching event + email
    const existing = registrations.find(
      (record) =>
        record.eventId === activeEvent.id ||
        (record.eventId === activeEvent.id && record.email.toLowerCase() === cleanEmail)
    );
    if (existing) {
      setRsvpError('');
      setDuplicateNotice(
        `Duplicate registration prevented: ${existing.email} is already registered for ${activeEvent.title}.`
      );
      setRsvpConfirmed(true);
      return;
    }

    setRsvpError('');
    setDuplicateNotice('');
    const newRecord: EventRegistrationRecord = {
      eventId: activeEvent.id,
      eventTitle: activeEvent.title,
      name: cleanName,
      email: cleanEmail,
      registeredAt: new Date().toISOString(),
    };
    setRegistrations((prev) => [...prev, newRecord]);
    setRsvpConfirmed(true);
  };

  const handleCancelRsvp = () => {
    if (!activeEvent) return;
    setRegistrations((prev) => prev.filter((record) => record.eventId !== activeEvent.id));
    setRsvpConfirmed(false);
    setDuplicateNotice('');
  };

  return (
    <section
      id="events"
      className="w-full max-w-full overflow-x-clip border-b border-[#0B1220]/12 bg-[#EAE6DC]/55 py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-14">
        {/* Header */}
        <div className="grid grid-cols-1 gap-6 border-b border-[#0B1220]/14 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-8">
            <div className="flex items-center gap-3">
              <span className="font-editorial italic text-2xl font-semibold text-[#375CFF]">05</span>
              <span className="h-px w-8 bg-[#0B1220]/25" aria-hidden="true" />
              <p className="font-mono-tabular text-xs font-semibold tracking-widest text-[#0B1220]/65 uppercase">
                Editorial Event Calendar
              </p>
            </div>
            <h2 className="font-display mt-4 text-balance text-3xl font-extrabold leading-[1.02] tracking-[-0.035em] text-[#0B1220] sm:text-5xl lg:text-[3.5rem]">
              Rooms worth clearing your{' '}
              <span className="font-editorial italic font-semibold text-[#375CFF]">
                calendar for.
              </span>
            </h2>
          </div>
          <div className="min-w-0 lg:col-span-4 lg:text-right">
            <p className="text-xs leading-relaxed text-[#0B1220]/70 lg:ml-auto lg:max-w-sm">
              Illustrative recurring season formats & format recaps reflecting InteractUp’s live rooms and Unstop sprints. Live batch dates are published via interactup.in.
            </p>
          </div>
        </div>

        {/* Top Timeline Switcher (Upcoming vs Past Archive) + Cadence Calendar Toggle */}
        <div className="mt-8 flex flex-col gap-4 border-b border-[#0B1220]/12 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Event timeline"
            className="inline-flex border border-[#0B1220] bg-[#F6F4EF] p-1 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={timeline === 'upcoming'}
              onClick={() => {
                setTimeline('upcoming');
                setCategory('All');
                setFormat('All');
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold tracking-wide uppercase transition-colors cursor-pointer ${
                timeline === 'upcoming'
                  ? 'bg-[#0B1220] text-[#C7F36B]'
                  : 'text-[#0B1220]/70 hover:text-[#0B1220]'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Upcoming Formats ({upcomingCount})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={timeline === 'past'}
              onClick={() => {
                setTimeline('past');
                setCategory('All');
                setFormat('All');
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold tracking-wide uppercase transition-colors cursor-pointer ${
                timeline === 'past'
                  ? 'bg-[#0B1220] text-[#C7F36B]'
                  : 'text-[#0B1220]/70 hover:text-[#0B1220]'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              <span>Past Editions Archive ({pastCount})</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
            {registrations.length > 0 && (
              <span className="inline-flex items-center gap-1.5 border border-[#0B1220] bg-[#C7F36B] px-3 py-2 font-mono-tabular text-[11px] font-bold text-[#0B1220]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{registrations.length} ACTIVE RSVP{registrations.length > 1 ? 'S' : ''}</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowCadenceStrip((prev) => !prev)}
              aria-expanded={showCadenceStrip}
              className="inline-flex shrink-0 items-center gap-2 border border-[#0B1220]/20 bg-[#F6F4EF] px-4 py-2 text-xs font-semibold text-[#0B1220] transition-colors hover:border-[#375CFF] hover:text-[#375CFF] cursor-pointer"
            >
              <CalendarPlus className="h-3.5 w-3.5 text-[#375CFF]" />
              <span>{showCadenceStrip ? 'Hide Rhythm Calendar' : 'Show Rhythm Calendar'}</span>
            </button>
          </div>
        </div>

        {/* Interactive Weekly & Seasonal Rhythm Calendar Bar */}
        <AnimatePresence initial={false}>
          {showCadenceStrip && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-6 grid grid-cols-1 divide-y divide-[#0B1220]/12 border border-[#0B1220]/20 bg-[#0B1220] text-[#F6F4EF] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-[#F6F4EF]/14">
                {RECURRING_CALENDAR_CADENCE.map((slot) => {
                  const targetEvent = SAMPLE_EVENTS.find((e) => e.id === slot.eventId);
                  return (
                    <div
                      key={slot.dayCode}
                      className="flex min-w-0 flex-col justify-between p-5 transition-colors hover:bg-[#141D30]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="font-mono-tabular text-[11px] font-bold tracking-widest"
                            style={{
                              color: slot.accent === '#0B1220' ? '#C7F36B' : slot.accent,
                            }}
                          >
                            {slot.dayCode}
                          </span>
                          <span className="font-mono-tabular text-[10px] text-[#F6F4EF]/45 uppercase">
                            Recurring
                          </span>
                        </div>
                        <p className="font-display mt-2 text-sm font-bold text-[#F6F4EF]">
                          {slot.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#F6F4EF]/65">
                          {slot.detail}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F6F4EF]/12 pt-3">
                        <button
                          type="button"
                          onClick={() => handleOpenById(slot.eventId)}
                          className="text-[11px] font-semibold text-[#C7F36B] hover:underline cursor-pointer"
                        >
                          Inspect Room
                        </button>
                        {targetEvent && (
                          <button
                            type="button"
                            onClick={() => downloadIcsReminder(targetEvent)}
                            className="inline-flex items-center gap-1 font-mono-tabular text-[10px] text-[#F6F4EF]/75 transition-colors hover:text-[#C7F36B] cursor-pointer"
                            title={`Download calendar reminder for ${targetEvent.title}`}
                          >
                            <Download className="h-3 w-3" />
                            <span>.ICS</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Functional Category & Format Filter Controls */}
        <div className="mt-6 flex flex-col gap-4 border-b border-[#0B1220]/12 pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filter events by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`shrink-0 whitespace-nowrap px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0B1220] text-[#F6F4EF]'
                      : 'border border-[#0B1220]/15 bg-[#F6F4EF] text-[#0B1220]/75 hover:border-[#0B1220] hover:text-[#0B1220]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Filter events by format"
            className="flex flex-wrap items-center gap-1 self-start border border-[#0B1220]/15 bg-[#F6F4EF] p-1 lg:self-auto"
          >
            {FORMATS.map((fmt) => {
              const active = format === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
                  className={`shrink-0 whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#375CFF] text-[#F6F4EF]'
                      : 'text-[#0B1220]/70 hover:text-[#0B1220]'
                  }`}
                >
                  {fmt === 'All' ? 'All Formats' : fmt}
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty State */}
        {filteredEvents.length === 0 ? (
          <div className="mt-10 border border-[#0B1220]/15 bg-[#F6F4EF] p-10 text-center">
            <p className="font-display text-xl font-semibold text-[#0B1220]">
              No matching sessions in this combination.
            </p>
            <p className="mt-2 text-sm text-[#0B1220]/65">
              Try resetting your format or category filter to inspect all {timeline === 'upcoming' ? 'upcoming formats' : 'archive recaps'}.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setFormat('All');
              }}
              className="mt-5 bg-[#0B1220] px-5 py-2.5 text-xs font-semibold text-[#F6F4EF] hover:bg-[#375CFF] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : timeline === 'past' ? (
          /* Distinct Asymmetric Dark Archive Showcase for Past Editions */
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {filteredEvents.map((evt, idx) => {
              const isLead = idx === 0;
              return (
                <motion.article
                  key={evt.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.06 }}
                  className={`group flex min-w-0 flex-col justify-between border border-[#0B1220] bg-[#0B1220] text-[#F6F4EF] ${
                    isLead ? 'lg:col-span-12 lg:grid lg:grid-cols-12' : 'lg:col-span-6'
                  }`}
                >
                  {evt.image && (
                    <div
                      onClick={() => openEventModal(evt)}
                      data-cursor="RECAP"
                      className={`min-w-0 cursor-pointer overflow-hidden ${
                        isLead ? 'lg:col-span-6' : ''
                      }`}
                    >
                      <EditorialImage
                        src={evt.image}
                        alt={evt.title}
                        aspectClassName={isLead ? 'aspect-[16/10] lg:h-full lg:aspect-auto' : 'aspect-[16/9]'}
                        className="group-hover:[&_img]:scale-[1.035]"
                        fallbackTitle={evt.title}
                      />
                    </div>
                  )}
                  <div
                    className={`flex min-w-0 flex-col justify-between p-6 sm:p-8 ${
                      isLead ? 'lg:col-span-6' : ''
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-[11px]">
                        <span className="font-semibold text-[#C7F36B]">
                          ARCHIVE · {evt.category.toUpperCase()}
                        </span>
                        <span className="text-[#F6F4EF]/55">{evt.calendarDayHint}</span>
                      </div>
                      <h3 className="font-display mt-3 text-2xl font-bold tracking-tight text-[#F6F4EF] sm:text-3xl">
                        {evt.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#F6F4EF]/75">
                        {evt.summary}
                      </p>
                      <div className="mt-5 border-t border-[#F6F4EF]/14 pt-4 text-xs text-[#F6F4EF]/70">
                        <span className="font-semibold text-[#C7F36B]">Carry-forward Takeaway: </span>
                        {evt.takeaway}
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F6F4EF]/14 pt-4">
                      <span className="text-[11px] text-[#F6F4EF]/50">
                        Illustrative Format Archive
                      </span>
                      <button
                        type="button"
                        onClick={() => openEventModal(evt)}
                        className="inline-flex shrink-0 items-center gap-2 bg-[#C7F36B] px-4 py-2.5 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                      >
                        <span>Read Recap & Notify Next</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : (
          <div className="mt-10 space-y-8">
            {/* Featured Highlight Event */}
            {featuredEvent && (
              <motion.article
                layout
                className="group grid grid-cols-1 items-stretch border border-[#0B1220]/15 bg-[#F6F4EF] lg:grid-cols-12"
              >
                {featuredEvent.image ? (
                  <div className="min-w-0 overflow-hidden lg:col-span-6">
                    <EditorialImage
                      src={featuredEvent.image}
                      alt={featuredEvent.title}
                      aspectClassName="aspect-[16/9] lg:h-full lg:aspect-auto"
                      className="group-hover:[&_img]:scale-[1.03]"
                      fallbackTitle={featuredEvent.title}
                    />
                  </div>
                ) : (
                  <div className="flex min-w-0 flex-col justify-between bg-[#0B1220] p-8 text-[#F6F4EF] lg:col-span-5">
                    <span className="font-mono-tabular text-xs text-[#C7F36B]">
                      FEATURED SESSION · {featuredEvent.category.toUpperCase()}
                    </span>
                    <p className="font-display mt-8 text-3xl font-bold leading-tight">
                      {featuredEvent.seasonLabel}
                    </p>
                    <span className="mt-6 text-xs text-[#F6F4EF]/65">{featuredEvent.location}</span>
                  </div>
                )}

                <div
                  className={`flex min-w-0 flex-col justify-between p-6 sm:p-9 ${
                    featuredEvent.image ? 'lg:col-span-6' : 'lg:col-span-7'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#0B1220]/65">
                      <span className="font-semibold text-[#375CFF]">Spotlight Highlight</span>
                      <span aria-hidden="true">·</span>
                      <span>{featuredEvent.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{featuredEvent.format}</span>
                      {getRegistration(featuredEvent.id) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="bg-[#C7F36B] px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-[#0B1220]">
                            REGISTERED ({getRegistration(featuredEvent.id)?.name.split(' ')[0]})
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="font-display mt-3 text-2xl font-bold tracking-tight text-[#0B1220] sm:text-3xl">
                      {featuredEvent.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#0B1220]/75 sm:text-base">
                      {featuredEvent.summary}
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#0B1220]/12 pt-5 text-xs text-[#0B1220]/70 sm:grid-cols-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-[#375CFF]" />
                        <span>{featuredEvent.calendarDayHint}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-[#375CFF]" />
                        <span>{featuredEvent.duration}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 shrink-0 text-[#375CFF]" />
                        <span>{featuredEvent.cohortSize}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => downloadIcsReminder(featuredEvent)}
                      className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#0B1220]/75 transition-colors hover:text-[#375CFF] cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Add Reminder (.ics)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEventModal(featuredEvent)}
                      className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 bg-[#375CFF] px-6 py-3 text-xs font-semibold text-[#F6F4EF] transition-colors hover:bg-[#0B1220] cursor-pointer"
                    >
                      <span>{getRegistration(featuredEvent.id) ? 'Manage Saved RSVP' : 'View Event & RSVP'}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.article>
            )}

            {/* Editorial Ledger List for Remaining Events */}
            {remainingEvents.length > 0 && (
              <div className="divide-y divide-[#0B1220]/12 border border-[#0B1220]/15 bg-[#F6F4EF]">
                {remainingEvents.map((evt, index) => {
                  const savedReg = getRegistration(evt.id);
                  const isSaved = Boolean(savedReg);
                  return (
                    <div
                      key={evt.id}
                      className="grid grid-cols-1 items-center gap-5 p-6 transition-colors hover:bg-[#EAE6DC]/55 sm:px-8 lg:grid-cols-12"
                    >
                      <div className="min-w-0 lg:col-span-3">
                        <span className="font-mono-tabular text-xs font-semibold text-[#375CFF]">
                          0{index + 2} · {evt.category}
                        </span>
                        <p className="mt-1 text-xs font-medium text-[#0B1220]/70">
                          {evt.calendarDayHint}
                        </p>
                      </div>

                      <div className="min-w-0 lg:col-span-5">
                        <h3 className="font-display text-xl font-bold tracking-tight text-[#0B1220]">
                          {evt.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#0B1220]/70">
                          {evt.summary}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#0B1220]/65 lg:col-span-2 lg:flex-col lg:items-start">
                        <span>{evt.format}</span>
                        <span className="hidden lg:inline text-[#0B1220]/45">{evt.duration}</span>
                        <span className="lg:hidden" aria-hidden="true">·</span>
                        <span>{evt.cohortSize}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 lg:col-span-2 lg:justify-end">
                        <button
                          type="button"
                          onClick={() => openEventModal(evt)}
                          className={`inline-flex shrink-0 whitespace-nowrap items-center gap-2 px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                            isSaved
                              ? 'border border-[#0B1220] bg-[#C7F36B] text-[#0B1220]'
                              : 'border border-[#0B1220]/25 bg-transparent text-[#0B1220] hover:bg-[#0B1220] hover:text-[#F6F4EF]'
                          }`}
                        >
                          <span>{isSaved ? 'Manage RSVP' : 'Details & RSVP'}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Detailed Event View & Working RSVP + Calendar Export Modal */}
      <AnimatePresence>
        {activeEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1220]/75 p-4 backdrop-blur-sm"
            onClick={() => setActiveEvent(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-modal-title"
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
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-[#375CFF]">
                    <span>
                      {activeEvent.timeline === 'past' ? 'ARCHIVE RECAP' : activeEvent.category.toUpperCase()}
                    </span>
                    <span aria-hidden="true">/</span>
                    <span>{activeEvent.format.toUpperCase()}</span>
                  </div>
                  <h3
                    id="event-modal-title"
                    className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl"
                  >
                    {activeEvent.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveEvent(null)}
                  aria-label="Close event details"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#0B1220]/15 text-[#0B1220] transition-colors hover:bg-[#0B1220] hover:text-[#F6F4EF] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 space-y-6">
                <div className="grid grid-cols-1 gap-3 border-b border-[#0B1220]/12 pb-5 text-xs text-[#0B1220]/75 sm:grid-cols-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 shrink-0 text-[#375CFF]" />
                    <span>{activeEvent.seasonLabel}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-[#375CFF]" />
                    <span>{activeEvent.duration}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-[#375CFF]" />
                    <span>{activeEvent.location}</span>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[#0B1220]/80 sm:text-base">
                  {activeEvent.summary}
                </p>

                {activeEvent.archiveNote && (
                  <p className="border-l-2 border-[#375CFF] bg-white px-4 py-3 text-xs leading-relaxed text-[#0B1220]/75">
                    {activeEvent.archiveNote}
                  </p>
                )}

                <div>
                  <h4 className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#0B1220]/55">
                    {activeEvent.timeline === 'past' ? 'Format Breakdown' : 'Session Flow'}
                  </h4>
                  <ol className="mt-3 space-y-2">
                    {activeEvent.agenda.map((step, i) => (
                      <li key={step} className="flex items-baseline gap-3 text-sm text-[#0B1220]/85">
                        <span className="font-mono-tabular text-xs font-semibold text-[#375CFF]">
                          0{i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="border border-[#0B1220]/12 bg-[#EAE6DC]/60 p-4 text-xs text-[#0B1220]/80">
                  <span className="font-semibold text-[#0B1220]">Key Takeaway: </span>
                  {activeEvent.takeaway}
                </div>

                {/* Working Validated RSVP / Next Edition Alert Form */}
                <div className="border-t border-[#0B1220]/12 pt-5">
                  {rsvpConfirmed && activeRegistration ? (
                    <div className="space-y-4 border border-[#0B1220]/15 bg-[#0B1220] p-5 text-[#F6F4EF]">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#C7F36B]" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="bg-[#C7F36B] px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-[#0B1220]">
                              STATUS: REGISTERED
                            </span>
                            <span className="font-mono-tabular text-[10px] text-[#F6F4EF]/55">
                              {formatRegistrationDate(activeRegistration.registeredAt)}
                            </span>
                          </div>
                          <p className="font-display mt-2 text-base font-semibold">
                            {activeEvent.timeline === 'past'
                              ? `Next-edition reminder saved for ${activeEvent.title}`
                              : `Seat confirmed for ${activeRegistration.name}`}
                          </p>
                          <p className="mt-1 font-mono-tabular text-[11px] text-[#C7F36B]">
                            Attendee: {activeRegistration.name} · {activeRegistration.email}
                          </p>
                          {duplicateNotice && (
                            <p role="status" className="mt-2 border-l-2 border-[#FF8066] pl-2.5 text-xs text-[#FF8066]">
                              {duplicateNotice}
                            </p>
                          )}
                          <p className="mt-2 text-xs leading-relaxed text-[#F6F4EF]/75">
                            Saved locally in your browser (duplicate registrations for this session are automatically blocked). Official live batch links are dispatched via interactup.in.
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F6F4EF]/15 pt-4">
                        <button
                          type="button"
                          onClick={() => downloadIcsReminder(activeEvent)}
                          className="inline-flex items-center gap-2 bg-[#C7F36B] px-4 py-2 text-xs font-semibold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Download Calendar Reminder (.ics)</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleCancelRsvp}
                          className="text-xs font-medium text-[#F6F4EF]/65 underline underline-offset-4 transition-colors hover:text-[#FF8066] cursor-pointer"
                        >
                          Cancel RSVP
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleRsvpSubmit} noValidate className="space-y-4">
                      <p className="font-display text-base font-semibold text-[#0B1220]">
                        {activeEvent.timeline === 'past'
                          ? 'Get notified when the next edition drops'
                          : 'Reserve your spot for the next cohort drop'}
                      </p>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="rsvp-name" className="block text-xs font-medium text-[#0B1220]/70">
                            Full Name
                          </label>
                          <input
                            id="rsvp-name"
                            type="text"
                            required
                            value={rsvpName}
                            onChange={(e) => setRsvpName(e.target.value)}
                            placeholder="Aarav Sharma"
                            className="mt-1 w-full border border-[#0B1220]/20 bg-white px-3.5 py-2.5 text-sm text-[#0B1220] placeholder:text-[#0B1220]/35 focus:border-[#375CFF]"
                          />
                        </div>
                        <div>
                          <label htmlFor="rsvp-email" className="block text-xs font-medium text-[#0B1220]/70">
                            Email Address
                          </label>
                          <input
                            id="rsvp-email"
                            type="email"
                            required
                            value={rsvpEmail}
                            onChange={(e) => setRsvpEmail(e.target.value)}
                            placeholder="you@university.edu"
                            className="mt-1 w-full border border-[#0B1220]/20 bg-white px-3.5 py-2.5 text-sm text-[#0B1220] placeholder:text-[#0B1220]/35 focus:border-[#375CFF]"
                          />
                        </div>
                      </div>
                      {rsvpError && (
                        <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                          {rsvpError}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => downloadIcsReminder(activeEvent)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1220]/70 hover:text-[#375CFF] cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Save .ICS Reminder</span>
                        </button>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 bg-[#375CFF] px-6 py-2.5 text-xs font-semibold text-[#F6F4EF] transition-colors hover:bg-[#0B1220] cursor-pointer"
                        >
                          <span>
                            {activeEvent.timeline === 'past'
                              ? 'Notify Me Next Edition'
                              : 'Confirm Event RSVP'}
                          </span>
                          <ArrowUpRight className="h-4 w-4" />
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
