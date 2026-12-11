import { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Calendar,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  MapPin,
} from 'lucide-react';
import {
  downloadEventIcs,
  type HubEventItem,
} from '../../data/eventsHubData';

interface EventsMonthlyCalendarProps {
  events: HubEventItem[];
  registeredEventIds: Set<string>;
  savedEventIds: string[];
  onSelectEvent: (event: HubEventItem) => void;
  onRegisterEvent: (event: HubEventItem) => void;
  onCancelRegistration: (event: HubEventItem) => void;
  onToggleSaveEvent: (event: HubEventItem) => void;
  onCalendarDownloaded: (eventTitle: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function formatIsoDate(year: number, monthIndex: number, day: number): string {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${MONTH_NAMES[m - 1]} ${d}, ${y}`;
}

export function EventsMonthlyCalendar({
  events,
  registeredEventIds,
  savedEventIds,
  onSelectEvent,
  onRegisterEvent,
  onCancelRegistration,
  onToggleSaveEvent,
  onCalendarDownloaded,
}: EventsMonthlyCalendarProps) {
  const firstEventDate = events[0]?.dateIso ?? '2026-12-12';
  const [initialYear, initialMonth] = firstEventDate.split('-').map(Number);

  const [viewYear, setViewYear] = useState<number>(initialYear || 2026);
  const [viewMonth, setViewMonth] = useState<number>((initialMonth || 12) - 1);
  const [selectedDateIso, setSelectedDateIso] = useState<string>(firstEventDate);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, HubEventItem[]>();
    for (const evt of events) {
      const existing = map.get(evt.dateIso) ?? [];
      existing.push(evt);
      map.set(evt.dateIso, existing);
    }
    return map;
  }, [events]);

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; iso: string | null }> = [];

    for (let i = 0; i < firstDayOfMonth; i++) {
      cells.push({ day: null, iso: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, iso: formatIsoDate(viewYear, viewMonth, d) });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ day: null, iso: null });
    }
    return cells;
  }, [viewMonth, viewYear]);

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  const eventsInCurrentMonth = useMemo(
    () => events.filter((e) => e.dateIso.startsWith(monthPrefix)),
    [events, monthPrefix]
  );

  const selectedDateEvents = eventsByDate.get(selectedDateIso) ?? [];

  const goToPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goToNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const jumpToNextScheduledEvent = () => {
    const nextEvt =
      events.find((e) => e.dateIso > selectedDateIso) ?? events[0];
    if (!nextEvt) return;
    const [y, m] = nextEvt.dateIso.split('-').map(Number);
    setViewYear(y);
    setViewMonth(m - 1);
    setSelectedDateIso(nextEvt.dateIso);
  };

  const handleDownloadIcs = (evt: HubEventItem) => {
    downloadEventIcs(evt);
    onCalendarDownloaded(evt.title);
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left 7 cols: Interactive Monthly Calendar Grid */}
      <section
        aria-label="Interactive monthly event calendar"
        className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6 xl:col-span-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F6F4EF]/10 pb-4">
          <div>
            <p className="text-xs font-semibold text-[#FF8066]">
              DEMO DATA · Interactive Event Schedule
            </p>
            <h3 className="font-display mt-0.5 text-xl font-extrabold text-[#F6F4EF]">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={jumpToNextScheduledEvent}
              className="h-9 border border-[#F6F4EF]/18 bg-[#0B1220] px-3 text-xs font-semibold text-[#C7F36B] transition-colors hover:border-[#C7F36B] whitespace-nowrap cursor-pointer"
            >
              Next Scheduled
            </button>
            <button
              type="button"
              onClick={goToPrevMonth}
              aria-label="Previous month"
              className="inline-flex h-9 w-9 items-center justify-center border border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]/80 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goToNextMonth}
              aria-label="Next month"
              className="inline-flex h-9 w-9 items-center justify-center border border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]/80 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Weekday Column Headers */}
        <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="py-1.5 font-mono-tabular text-[11px] font-semibold text-[#F6F4EF]/52"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days Grid */}
        <div className="mt-1 grid grid-cols-7 gap-1.5">
          {calendarCells.map((cell, idx) => {
            if (!cell.day || !cell.iso) {
              return (
                <div
                  key={`empty-${idx}`}
                  className="h-14 border border-[#F6F4EF]/5 bg-[#0B1220]/35 sm:h-16"
                  aria-hidden="true"
                />
              );
            }

            const dayEvents = eventsByDate.get(cell.iso) ?? [];
            const hasEvents = dayEvents.length > 0;
            const hasRegistered = dayEvents.some((e) => registeredEventIds.has(e.id));
            const isSelected = selectedDateIso === cell.iso;

            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => setSelectedDateIso(cell.iso!)}
                aria-pressed={isSelected}
                aria-label={`${formatReadableDate(cell.iso)}${
                  hasEvents ? `, ${dayEvents.length} scheduled event${dayEvents.length > 1 ? 's' : ''}` : ', no scheduled events'
                }`}
                className={`relative flex h-14 flex-col justify-between border p-2 text-left transition-colors sm:h-16 cursor-pointer ${
                  isSelected
                    ? 'border-[#C7F36B] bg-[#C7F36B] text-[#0B1220]'
                    : hasEvents
                      ? 'border-[#375CFF]/65 bg-[#14223D] text-[#F6F4EF] hover:border-[#C7F36B]'
                      : 'border-[#F6F4EF]/10 bg-[#0B1220]/75 text-[#F6F4EF]/65 hover:border-[#F6F4EF]/30 hover:text-[#F6F4EF]'
                }`}
              >
                <span className="font-mono-tabular text-xs font-bold leading-none">
                  {cell.day}
                </span>

                {hasEvents && (
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`font-mono-tabular truncate text-[10px] font-bold ${
                        isSelected
                          ? 'text-[#0B1220]'
                          : hasRegistered
                            ? 'text-[#C7F36B]'
                            : 'text-[#6FA3FF]'
                      }`}
                    >
                      {dayEvents.length} {dayEvents.length === 1 ? 'evt' : 'evts'}
                    </span>
                    {hasRegistered && (
                      <Check
                        className={`h-3 w-3 shrink-0 ${
                          isSelected ? 'text-[#0B1220]' : 'text-[#C7F36B]'
                        }`}
                        aria-label="Registered"
                      />
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Month Legend & Summary */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F6F4EF]/10 pt-3.5 text-xs text-[#F6F4EF]/60">
          <p>
            <span className="font-mono-tabular font-semibold text-[#F6F4EF]">
              {eventsInCurrentMonth.length}
            </span>{' '}
            demo event{eventsInCurrentMonth.length === 1 ? '' : 's'} scheduled in{' '}
            {MONTH_NAMES[viewMonth]} {viewYear}
          </p>
          <p className="text-[11px] text-[#F6F4EF]/52">
            Highlighted dates contain events · Click any date to inspect
          </p>
        </div>
      </section>

      {/* Right 5 cols: Selected Date Schedule Panel */}
      <section
        aria-label="Selected date events"
        className="flex flex-col justify-between border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6 xl:col-span-5"
      >
        <div>
          <div className="border-b border-[#F6F4EF]/10 pb-4">
            <p className="font-mono-tabular text-xs font-semibold text-[#C7F36B]">
              {formatReadableDate(selectedDateIso)}
            </p>
            <h3 className="font-display mt-1 text-lg font-bold text-[#F6F4EF]">
              {selectedDateEvents.length > 0
                ? `${selectedDateEvents.length} Scheduled Event${selectedDateEvents.length > 1 ? 's' : ''}`
                : 'No Events Scheduled'}
            </h3>
          </div>

          {selectedDateEvents.length === 0 ? (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center border border-[#F6F4EF]/16 bg-[#0B1220] text-[#375CFF]">
                <Calendar className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#F6F4EF]">
                Nothing on {formatReadableDate(selectedDateIso)}
              </p>
              <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-[#F6F4EF]/60">
                Select any highlighted date on the monthly calendar or jump straight to the next upcoming demo event.
              </p>
              <button
                type="button"
                onClick={jumpToNextScheduledEvent}
                className="mt-5 inline-flex items-center justify-center bg-[#C7F36B] px-4 py-2 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
              >
                Jump to Next Scheduled Event
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {selectedDateEvents.map((evt) => {
                const isRegistered = registeredEventIds.has(evt.id);
                const isSaved = savedEventIds.includes(evt.id);
                return (
                  <div
                    key={evt.id}
                    className="border border-[#F6F4EF]/12 bg-[#0B1220] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold">
                        <span className="font-mono-tabular text-[#FF8066]">DEMO DATA</span>
                        <span className="text-[#F6F4EF]/30"> · </span>
                        <span className="text-[#C7F36B]">{evt.category}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => onToggleSaveEvent(evt)}
                        aria-pressed={isSaved}
                        aria-label={isSaved ? `Unsave ${evt.title}` : `Save ${evt.title}`}
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center border transition-colors cursor-pointer ${
                          isSaved
                            ? 'border-[#C7F36B] bg-[#C7F36B]/14 text-[#C7F36B]'
                            : 'border-[#F6F4EF]/16 text-[#F6F4EF]/65 hover:border-[#C7F36B] hover:text-[#C7F36B]'
                        }`}
                      >
                        {isSaved ? (
                          <BookmarkCheck className="h-3.5 w-3.5" />
                        ) : (
                          <Bookmark className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectEvent(evt)}
                      className="font-display block text-left text-base font-bold leading-snug text-[#F6F4EF] hover:text-[#C7F36B] cursor-pointer"
                    >
                      {evt.title}
                    </button>

                    <div className="space-y-1 text-xs text-[#F6F4EF]/70">
                      <p className="font-mono-tabular flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-[#375CFF]" />
                        <span>{evt.timeLabel}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        {evt.format === 'Online' ? (
                          <Globe className="h-3.5 w-3.5 shrink-0 text-[#C7F36B]" />
                        ) : (
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FF8066]" />
                        )}
                        <span>
                          {evt.format} · {evt.location}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-[#F6F4EF]/10 pt-3">
                      {isRegistered ? (
                        <button
                          type="button"
                          onClick={() => onCancelRegistration(evt)}
                          className="inline-flex items-center gap-1.5 border border-[#C7F36B]/55 bg-[#C7F36B]/12 px-3 py-1.5 text-xs font-semibold text-[#C7F36B] transition-colors hover:border-[#FF8066] hover:text-[#FF8066] whitespace-nowrap cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Cancel Registration</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onRegisterEvent(evt)}
                          className="inline-flex items-center gap-1.5 bg-[#C7F36B] px-3.5 py-1.5 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] whitespace-nowrap cursor-pointer"
                        >
                          <span>Register Now</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDownloadIcs(evt)}
                        className="inline-flex items-center gap-1.5 border border-[#F6F4EF]/18 px-3 py-1.5 text-xs font-semibold text-[#F6F4EF]/82 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] whitespace-nowrap cursor-pointer"
                      >
                        <CalendarPlus className="h-3.5 w-3.5" />
                        <span>Add to Calendar</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Upcoming Month Quick List */}
        {eventsInCurrentMonth.length > 0 && (
          <div className="mt-6 border-t border-[#F6F4EF]/10 pt-4">
            <p className="text-[11px] font-semibold text-[#F6F4EF]/52">
              Quick jump in {MONTH_NAMES[viewMonth]}:
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {eventsInCurrentMonth.map((evt) => {
                const active = evt.dateIso === selectedDateIso;
                return (
                  <button
                    key={evt.id}
                    type="button"
                    onClick={() => setSelectedDateIso(evt.dateIso)}
                    className={`font-mono-tabular px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#375CFF] text-[#F6F4EF]'
                        : 'border border-[#F6F4EF]/14 bg-[#0B1220] text-[#F6F4EF]/72 hover:border-[#C7F36B] hover:text-[#C7F36B]'
                    }`}
                  >
                    {evt.dateLabel.replace(/, \d{4}$/, '')}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
