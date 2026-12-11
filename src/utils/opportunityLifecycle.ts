import type { DashboardOpportunity } from '../data/dashboardData';

export type OpportunityLifecycleStatus =
  | 'active'
  | 'upcoming'
  | 'expired'
  | 'missing-deadline';

export interface EvaluatedOpportunity {
  opportunity: DashboardOpportunity;
  status: OpportunityLifecycleStatus;
  verifiedApplicationUrl: string | null;
  organizationWebsiteUrl: string | null;
  informationUrl: string | null;
  daysRemaining: number | null;
  daysUntilOpen: number | null;
  statusLabel: string;
}

/** Returns today's local calendar date formatted as YYYY-MM-DD. */
export function getTodayLocalIso(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const day = String(referenceDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidIsoDate(value?: string): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) return false;
  const [y, m, d] = value.trim().split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function formatIsoDateDisplay(iso?: string): string {
  if (!isValidIsoDate(iso)) return 'Deadline not specified';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function diffDaysIso(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split('-').map(Number);
  const [ty, tm, td] = toIso.split('-').map(Number);
  const utcFrom = Date.UTC(fy, fm - 1, fd);
  const utcTo = Date.UTC(ty, tm - 1, td);
  return Math.round((utcTo - utcFrom) / (1000 * 60 * 60 * 24));
}

export function getSafeExternalUrl(rawUrl?: string): string | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Validates that an opportunity's applicationUrl is a genuine, specific application destination.
 * Explicitly blocks fallback redirects such as the INTERACTUP homepage or Unstop homepage/profile pages.
 */
export function getVerifiedApplicationUrl(opp: DashboardOpportunity): string | null {
  const safe = getSafeExternalUrl(opp.applicationUrl);
  if (!safe) return null;
  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    const path = parsed.pathname.replace(/\/+$/, '');

    // Never use the INTERACTUP homepage as a default application link.
    if (host === 'interactup.in' && (path === '' || path === '/')) {
      return null;
    }

    // For Unstop opportunities, require a specific opportunity page path (never root or /o/ organizer profile).
    if (host === 'unstop.com') {
      const isSpecificUnstopOpportunity =
        /^\/(competitions|hackathons|internships|workshops|scholarships|jobs|quizzes|events)\/[^/]+/i.test(
          path
        );
      if (!isSpecificUnstopOpportunity) {
        return null;
      }
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

export function getOrganizationWebsiteUrl(opp: DashboardOpportunity): string | null {
  return getSafeExternalUrl(opp.organizationWebsiteUrl);
}

export function getInformationUrl(opp: DashboardOpportunity): string | null {
  return getSafeExternalUrl(opp.informationUrl);
}

/**
 * Dynamically evaluates an opportunity's lifecycle status against today's local date.
 * - Expired: deadlineIso exists and is strictly before todayIso.
 * - Missing Deadline: deadlineIso is missing/invalid (handled separately, never treated as active).
 * - Upcoming: openDateIso exists and is strictly after todayIso (and deadlineIso >= todayIso).
 * - Active: verified non-demo opportunity with a valid open period covering todayIso.
 *   (Note: DEMO listings with future deadlines are marked 'missing-deadline' or 'expired' rather than verified Active.)
 */
export function evaluateOpportunityLifecycle(
  opp: DashboardOpportunity,
  referenceDate: Date = new Date()
): EvaluatedOpportunity {
  const todayIso = getTodayLocalIso(referenceDate);
  const verifiedApplicationUrl = getVerifiedApplicationUrl(opp);
  const organizationWebsiteUrl = getOrganizationWebsiteUrl(opp);
  const informationUrl = getInformationUrl(opp);

  const hasValidDeadline = isValidIsoDate(opp.deadlineIso);
  const hasValidOpenDate = isValidIsoDate(opp.openDateIso);

  // 1. Missing deadline handled separately
  if (!hasValidDeadline) {
    return {
      opportunity: opp,
      status: 'missing-deadline',
      verifiedApplicationUrl,
      organizationWebsiteUrl,
      informationUrl,
      daysRemaining: null,
      daysUntilOpen:
        hasValidOpenDate && opp.openDateIso! > todayIso
          ? diffDaysIso(todayIso, opp.openDateIso!)
          : null,
      statusLabel: 'Deadline Not Specified',
    };
  }

  const deadlineIso = opp.deadlineIso!.trim();
  const daysRemaining = diffDaysIso(todayIso, deadlineIso);

  // 2. Expired: deadline strictly before today
  if (daysRemaining < 0) {
    return {
      opportunity: opp,
      status: 'expired',
      verifiedApplicationUrl,
      organizationWebsiteUrl,
      informationUrl,
      daysRemaining,
      daysUntilOpen: null,
      statusLabel: 'Expired',
    };
  }

  // 3. Upcoming: openDateIso strictly in the future
  if (hasValidOpenDate && opp.openDateIso!.trim() > todayIso) {
    const daysUntilOpen = diffDaysIso(todayIso, opp.openDateIso!.trim());
    return {
      opportunity: opp,
      status: 'upcoming',
      verifiedApplicationUrl,
      organizationWebsiteUrl,
      informationUrl,
      daysRemaining,
      daysUntilOpen,
      statusLabel: `Opens in ${daysUntilOpen}d`,
    };
  }

  // 4. Active: currently open (deadline >= today and openDate <= today)
  // Guard: DEMO listings are never treated as verified currently open opportunities.
  if (opp.isDemoData) {
    return {
      opportunity: opp,
      status: 'missing-deadline',
      verifiedApplicationUrl,
      organizationWebsiteUrl,
      informationUrl,
      daysRemaining,
      daysUntilOpen: null,
      statusLabel: 'DEMO · Unverified Window',
    };
  }

  return {
    opportunity: opp,
    status: 'active',
    verifiedApplicationUrl,
    organizationWebsiteUrl,
    informationUrl,
    daysRemaining,
    daysUntilOpen: 0,
    statusLabel:
      daysRemaining === 0
        ? 'Closes Today'
        : daysRemaining <= 7
          ? `${daysRemaining}d left`
          : 'Open Now',
  };
}
