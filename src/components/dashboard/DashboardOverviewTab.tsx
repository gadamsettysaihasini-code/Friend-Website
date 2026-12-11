import { ArrowRight, Bookmark, BookmarkCheck, Calendar, Check } from 'lucide-react';
import type { DashboardOpportunity } from '../../data/dashboardData';
import { DASHBOARD_HUB_EVENTS } from '../../data/eventsHubData';
import type {
  DashboardActivityItem,
  EventRegistrationRecord,
  MemberProfile,
} from '../../services/storageService';
import { evaluateOpportunityLifecycle } from '../../utils/opportunityLifecycle';
import { ProfileCompletionRing } from './DashboardCharts';
import type { DashboardTabId } from './StudentDashboard';
import type { OpportunityHubSection } from './DashboardOpportunitiesTab';
import type { EventsHubView } from './DashboardEventsTab';

interface DashboardOverviewTabProps {
  member: MemberProfile;
  opportunities: DashboardOpportunity[];
  profileCompletion: {
    percent: number;
    missingFields: string[];
  };
  savedOpportunityIds: string[];
  eventRegistrations: EventRegistrationRecord[];
  joinedInitiativeIds: string[];
  activities: DashboardActivityItem[];
  onNavigateTab: (
    tab: DashboardTabId,
    oppSection?: OpportunityHubSection,
    evtView?: EventsHubView
  ) => void;
  onToggleSaveOpportunity: (oppId: string, oppTitle: string) => void;
  onToggleRegisterEvent: (eventId: string, eventTitle: string) => void;
}

export function DashboardOverviewTab({
  member,
  opportunities,
  profileCompletion,
  savedOpportunityIds,
  eventRegistrations,
  joinedInitiativeIds,
  activities,
  onNavigateTab,
  onToggleSaveOpportunity,
  onToggleRegisterEvent,
}: DashboardOverviewTabProps) {
  const activeOpportunities = opportunities.filter(
    (opp) => evaluateOpportunityLifecycle(opp).status === 'active'
  );

  const recommendedOpportunities = [...activeOpportunities]
    .map((opp) => {
      const overlap = opp.interestTags.filter((tag) =>
        member.areasOfInterest.some(
          (interest) =>
            interest.toLowerCase().includes(tag.toLowerCase()) ||
            tag.toLowerCase().includes(interest.toLowerCase())
        )
      ).length;
      return { opp, overlap };
    })
    .sort((a, b) => b.overlap - a.overlap)
    .slice(0, 3);

  const registeredIds = new Set(eventRegistrations.map((r) => r.eventId));
  const upcomingPreview = DASHBOARD_HUB_EVENTS.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* KPI Metric Strip — Single Elevation */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: 'Profile Completion',
            value: `${profileCompletion.percent}%`,
            detail:
              profileCompletion.percent === 100
                ? 'All details completed'
                : `${profileCompletion.missingFields.length} item left`,
            action: () => onNavigateTab('profile'),
            accent: '#C7F36B',
          },
          {
            label: 'Saved Opportunities',
            value: String(savedOpportunityIds.length),
            detail: `of ${activeOpportunities.length} active listings`,
            action: () => onNavigateTab('opportunities', 'saved'),
            accent: '#375CFF',
          },
          {
            label: 'Registered Events',
            value: String(eventRegistrations.length),
            detail: `${DASHBOARD_HUB_EVENTS.length} DEMO DATA events`,
            action: () => onNavigateTab('events', 'explore', 'registered'),
            accent: '#F6F4EF',
          },
          {
            label: 'Initiatives Joined',
            value: String(joinedInitiativeIds.length),
            detail: 'Active student circles',
            action: () => onNavigateTab('initiatives'),
            accent: '#C7F36B',
          },
        ].map((metric) => (
          <button
            key={metric.label}
            type="button"
            onClick={metric.action}
            className="group border border-[#F6F4EF]/12 bg-[#111B2E] p-5 text-left transition-colors hover:border-[#C7F36B]/55 hover:bg-[#142038] cursor-pointer"
          >
            <p className="text-xs font-medium text-[#F6F4EF]/60">{metric.label}</p>
            <p
              className="font-mono-tabular mt-2 text-3xl font-bold tracking-tight"
              style={{ color: metric.accent }}
            >
              {metric.value}
            </p>
            <p className="mt-1.5 text-xs text-[#F6F4EF]/52 group-hover:text-[#F6F4EF]/75">
              {metric.detail}
            </p>
          </button>
        ))}
      </div>

      {/* Main Two-Column Overview Workspace */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Column (7 cols): Recommended Opportunities + Upcoming Events */}
        <div className="space-y-6 xl:col-span-7">
          {/* Recommended Opportunities */}
          <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F6F4EF]/10 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#F6F4EF]">
                  Recommended Opportunities
                </h2>
                <p className="mt-0.5 text-xs text-[#F6F4EF]/60">
                  Ranked by your areas of interest · Currently open verified opportunities
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('opportunities')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C7F36B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Browse all</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-4 divide-y divide-[#F6F4EF]/10">
              {recommendedOpportunities.map(({ opp, overlap }) => {
                const isSaved = savedOpportunityIds.includes(opp.id);
                return (
                  <div
                    key={opp.id}
                    className="flex flex-col gap-3 py-4 first:pt-1 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-[#F6F4EF]/55">
                        {opp.isDemoData && (
                          <>
                            <span className="font-mono-tabular font-semibold text-[#FF8066]">
                              DEMO DATA
                            </span>
                            <span aria-hidden="true"> · </span>
                          </>
                        )}
                        <span className="font-medium text-[#C7F36B]">{opp.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="text-[#6FA3FF]">{opp.sourceLabel}</span>
                        <span aria-hidden="true"> · </span>
                        <span>Due {opp.deadline}</span>
                        {overlap > 0 && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="text-[#375CFF]">Matches your interests</span>
                          </>
                        )}
                      </p>
                      <h3 className="font-display mt-1 text-base font-bold text-[#F6F4EF]">
                        {opp.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#F6F4EF]/68">{opp.reward}</p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleSaveOpportunity(opp.id, opp.title)}
                        aria-pressed={isSaved}
                        className={`inline-flex items-center gap-1.5 border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSaved
                            ? 'border-[#C7F36B] bg-[#C7F36B]/14 text-[#C7F36B]'
                            : 'border-[#F6F4EF]/18 text-[#F6F4EF]/80 hover:border-[#C7F36B] hover:text-[#C7F36B]'
                        }`}
                      >
                        {isSaved ? (
                          <BookmarkCheck className="h-3.5 w-3.5" />
                        ) : (
                          <Bookmark className="h-3.5 w-3.5" />
                        )}
                        <span>{isSaved ? 'Saved' : 'Save'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Upcoming Events */}
          <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F6F4EF]/10 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#F6F4EF]">
                  Upcoming Events
                </h2>
                <p className="mt-0.5 text-xs text-[#F6F4EF]/60">
                  Live speaking floors, case sprints, and circles · Demo schedule
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('events', 'explore', 'calendar')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C7F36B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open calendar</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-4 divide-y divide-[#F6F4EF]/10">
              {upcomingPreview.map((evt) => {
                const isRegistered = registeredIds.has(evt.id);
                return (
                  <div
                    key={evt.id}
                    className="flex flex-col gap-3 py-4 first:pt-1 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-mono-tabular flex items-center gap-1.5 text-xs text-[#F6F4EF]/58">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-[#375CFF]" />
                        <span className="font-semibold text-[#FF8066]">DEMO DATA</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {evt.dateLabel} · {evt.format}
                        </span>
                      </p>
                      <h3 className="font-display mt-1 text-base font-bold text-[#F6F4EF]">
                        {evt.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#F6F4EF]/60">
                        {evt.category} · {evt.location}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleRegisterEvent(evt.id, evt.title)}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isRegistered
                          ? 'border border-[#C7F36B]/55 bg-[#C7F36B]/14 text-[#C7F36B] hover:border-[#FF8066] hover:text-[#FF8066]'
                          : 'bg-[#375CFF] text-[#F6F4EF] hover:bg-[#C7F36B] hover:text-[#0B1220]'
                      }`}
                    >
                      {isRegistered && <Check className="h-3.5 w-3.5" />}
                      <span>{isRegistered ? 'Registered' : 'Register'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column (5 cols): Profile Completion + Recent Activities */}
        <div className="space-y-6 xl:col-span-5">
          {/* Profile Completion Card */}
          <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-[#F6F4EF]">
                  Profile Completion
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#F6F4EF]/65">
                  {member.college} · {member.department}
                </p>
                <p className="mt-0.5 text-xs text-[#F6F4EF]/52">{member.academicYear}</p>
              </div>
              <ProfileCompletionRing percent={profileCompletion.percent} />
            </div>

            <div className="mt-5 border-t border-[#F6F4EF]/10 pt-4">
              {profileCompletion.missingFields.length > 0 ? (
                <p className="text-xs leading-relaxed text-[#F6F4EF]/72">
                  Add your <strong className="text-[#C7F36B]">{profileCompletion.missingFields.join(', ')}</strong> to reach 100% completion and strengthen peer matching.
                </p>
              ) : (
                <p className="text-xs leading-relaxed text-[#C7F36B]">
                  Your student member profile is 100% complete and synced locally across your dashboard.
                </p>
              )}

              <button
                type="button"
                onClick={() => onNavigateTab('profile')}
                className="mt-4 inline-flex items-center gap-2 border border-[#F6F4EF]/20 px-4 py-2 text-xs font-semibold text-[#F6F4EF] transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] whitespace-nowrap cursor-pointer"
              >
                <span>{profileCompletion.percent === 100 ? 'View or Edit Profile' : 'Complete Profile'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>

          {/* Recent Activities */}
          <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-6">
            <div className="flex items-center justify-between gap-3 border-b border-[#F6F4EF]/10 pb-4">
              <h2 className="font-display text-lg font-bold text-[#F6F4EF]">
                Recent Activities
              </h2>
              <span className="font-mono-tabular text-xs text-[#F6F4EF]/50">
                {activities.length} logged
              </span>
            </div>

            {activities.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-[#F6F4EF]/65">No activity logged yet.</p>
                <p className="mt-1 text-xs text-[#F6F4EF]/48">
                  Save an opportunity, join an initiative, or register for an event to see updates here.
                </p>
              </div>
            ) : (
              <ol className="mt-4 divide-y divide-[#F6F4EF]/10">
                {activities.slice(0, 6).map((act) => (
                  <li key={act.id} className="py-3 first:pt-1 last:pb-0">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-xs font-semibold text-[#C7F36B]">{act.action}</p>
                      <span className="font-mono-tabular shrink-0 text-[11px] text-[#F6F4EF]/48">
                        {act.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-[#F6F4EF]/85">{act.target}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
