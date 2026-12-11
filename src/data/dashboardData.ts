import {
  INITIATIVES,
  SAMPLE_EVENTS,
  VERIFIED_CONTACT,
  type CommunityEvent,
} from './interactupData';
import type {
  DashboardActivityItem,
  DashboardCommunityPost,
  DashboardSkillItem,
} from '../services/storageService';

export type DashboardOppCategory =
  | 'All'
  | 'Internships'
  | 'Hackathons'
  | 'Competitions'
  | 'Scholarships'
  | 'Workshops'
  | 'Student Ambassador Programs';

export interface DashboardOpportunity {
  id: string;
  title: string;
  category: Exclude<DashboardOppCategory, 'All'>;
  organizer: string;
  /** Clear source label identifying which organization or platform hosts this opportunity. */
  sourceLabel: string;
  /** Human-readable application deadline label (e.g., "Dec 31, 2026" or "Deadline not specified"). */
  deadline: string;
  /** Optional ISO YYYY-MM-DD deadline used for dynamic expiration checks against today's date. Undefined if missing. */
  deadlineIso?: string;
  /** Optional ISO YYYY-MM-DD when applications open (future dates appear in Upcoming). */
  openDateIso?: string;
  /** ISO YYYY-MM-DD date when this opportunity listing & destination URL were last verified. */
  lastVerifiedDate: string;
  mode: string;
  location: string;
  duration: string;
  reward: string;
  summary: string;
  eligibility: string;
  skills: string[];
  interestTags: string[];
  highlights: string[];
  isDemoData: boolean;
  /** Exact verified external application destination URL for this specific opportunity only. Undefined when unavailable. */
  applicationUrl?: string;
  /** Official organization homepage URL, stored separately from applicationUrl. */
  organizationWebsiteUrl?: string;
  /** Separate official information, guidelines, or host directory URL. */
  informationUrl?: string;
  applicationLinkNote: string;
}

export const CATALOG_LAST_VERIFIED_ISO = '2026-12-09';

export const DASHBOARD_OPPORTUNITIES: DashboardOpportunity[] = [
  // ── VERIFIED CURRENTLY ACTIVE OPPORTUNITIES (Open as of Dec 9, 2026) ──
  {
    id: 'opp-ca-software-innovations-2026',
    title: 'Campus Ambassador Internship — Software Innovations',
    category: 'Student Ambassador Programs',
    organizer: 'Software Innovations',
    sourceLabel: 'Hosted on Unstop · Software Innovations',
    deadline: 'Dec 18, 2026',
    deadlineIso: '2026-12-18',
    openDateIso: '2026-11-25',
    lastVerifiedDate: '2026-12-09',
    mode: 'Remote · Work From Home',
    location: 'Pan-India · Campus Outreach',
    duration: '3 Months',
    reward: 'Certificate + Performance Incentives & LOR',
    summary:
      'Represent Software Innovations on your university campus, engage student developer circles, and coordinate peer outreach workshops.',
    eligibility: 'Undergraduate & postgraduate students across accredited colleges in India',
    skills: ['Community Outreach', 'Peer Engagement', 'Campus Leadership'],
    interestTags: ['Connect Circles', 'Public Speaking', 'Tech & Hackathons'],
    highlights: [
      '3-month remote campus leadership tenure with flexible exam schedule',
      'Direct registration via the official Unstop internship page',
      'Certificate and performance-based Letter of Recommendation',
    ],
    isDemoData: false,
    applicationUrl:
      'https://unstop.com/internships/campus-ambassador-internship-software-innovations-1843190',
    organizationWebsiteUrl: undefined,
    informationUrl:
      'https://unstop.com/internships/campus-ambassador-internship-software-innovations-1843190',
    applicationLinkNote: 'Verified Unstop opportunity page',
  },
  {
    id: 'opp-pragyan27-hardware-hackathon',
    title: "Ingenium PRAGYAN '27 — Hardware Hackathon (NIT Trichy)",
    category: 'Hackathons',
    organizer: 'NIT Tiruchirappalli · Pragyan',
    sourceLabel: 'Hosted on Unstop · NIT Tiruchirappalli',
    deadline: 'Dec 31, 2026',
    deadlineIso: '2026-12-31',
    openDateIso: '2026-11-15',
    lastVerifiedDate: '2026-12-09',
    mode: 'Online Abstract + On-Campus Finale',
    location: 'NIT Tiruchirappalli (Final Round: Feb 18–21, 2027)',
    duration: 'Multi-Stage National Hackathon',
    reward: 'Cash Prize Pool + NIT Trichy Finalist Recognition',
    summary:
      'National hardware and engineering innovation hackathon hosted by NIT Trichy Pragyan, opening with online abstract submission before the February 2027 finale.',
    eligibility: 'Engineering & technology students across India',
    skills: ['Hardware Prototyping', 'Embedded Systems', 'Product Engineering'],
    interestTags: ['Tech & Hackathons', 'Startups & Product'],
    highlights: [
      'Abstract submission open until Dec 31, 2026 via Unstop',
      'Shortlisted teams present prototypes at NIT Tiruchirappalli in Feb 2027',
      'Judged by engineering mentors and industry reviewers',
    ],
    isDemoData: false,
    applicationUrl:
      'https://unstop.com/hackathons/ingenium-pragyan27-hardware-hackathon-national-institute-of-technology-nit-tiruchirappalli-1847928',
    organizationWebsiteUrl: undefined,
    informationUrl:
      'https://unstop.com/hackathons/ingenium-pragyan27-hardware-hackathon-national-institute-of-technology-nit-tiruchirappalli-1847928',
    applicationLinkNote: 'Verified Unstop hackathon page',
  },
  {
    id: 'opp-nsp-central-scholarships-2026',
    title: 'National Scholarship Portal (NSP) — Central Sector Schemes 2026–27',
    category: 'Scholarships',
    organizer: 'Government of India · National Scholarship Portal',
    sourceLabel: 'Hosted on National Scholarship Portal (NSP)',
    deadline: 'Dec 31, 2026',
    deadlineIso: '2026-12-31',
    openDateIso: '2026-07-01',
    lastVerifiedDate: '2026-12-09',
    mode: 'Online National Government Portal',
    location: 'Pan-India · Accredited Colleges & Universities',
    duration: 'Academic Year 2026–27',
    reward: 'Central Sector, AICTE Pragati/Saksham & UGC Financial Grants',
    summary:
      'Official Government of India portal for 2026–27 fresh and renewal applications across PM-USP CSSS, AICTE Pragati, Saksham, Swanath, and UGC scholarship schemes.',
    eligibility: 'Eligible Indian UG/PG students with One-Time Registration (OTR)',
    skills: ['Academic Merit', 'Documentation', 'Financial Planning'],
    interestTags: ['Social Impact & NGO', 'Career & Branding'],
    highlights: [
      'Student applications open through Dec 31, 2026 (L1 verification Jan 15, 2027)',
      'Direct submission on the official scholarships.gov.in student portal',
      'Covers multiple central ministry and AICTE/UGC scholarship schemes',
    ],
    isDemoData: false,
    applicationUrl: 'https://scholarships.gov.in/Students',
    organizationWebsiteUrl: 'https://scholarships.gov.in/home',
    informationUrl: 'https://scholarships.gov.in/home',
    applicationLinkNote: 'Official National Scholarship Portal (Students)',
  },
  {
    id: 'opp-mlh-ghw-workshops-2026',
    title: 'MLH Global Hack Week — Open Source Workshop Series',
    category: 'Workshops',
    organizer: 'Major League Hacking (MLH)',
    sourceLabel: 'Hosted by Major League Hacking (MLH)',
    deadline: 'Dec 31, 2026',
    deadlineIso: '2026-12-31',
    openDateIso: '2026-12-01',
    lastVerifiedDate: '2026-12-09',
    mode: 'Online Live Technical Workshops',
    location: 'Global · Remote Live Streams & Discord',
    duration: '7-Day Technical Festival',
    reward: 'Free Technical Workshops + Developer Swag & Challenges',
    summary:
      'Week-long virtual technical festival offering hands-on coding workshops, open-source contribution sessions, mini-challenges, and live mentor Q&As.',
    eligibility: 'Open to all university students and beginner-to-advanced builders',
    skills: ['Open Source', 'Full-Stack Development', 'Live Coding'],
    interestTags: ['Tech & Hackathons', 'Design & Storytelling', 'Career & Branding'],
    highlights: [
      '100% free technical workshops hosted directly by MLH coaches',
      'Beginner-friendly tracks covering Git, APIs, AI tooling, and web dev',
      'Official registration hosted on ghw.mlh.com',
    ],
    isDemoData: false,
    applicationUrl: 'https://ghw.mlh.com/',
    organizationWebsiteUrl: 'https://www.mlh.com/',
    informationUrl: 'https://www.mlh.com/seasons/2027/events',
    applicationLinkNote: 'Official MLH Global Hack Week portal',
  },
  {
    id: 'opp-mlh-fellowship-spring-2027',
    title: 'MLH Fellowship — Spring 2027 Software Engineering Track',
    category: 'Internships',
    organizer: 'Major League Hacking (MLH)',
    sourceLabel: 'Hosted by Major League Hacking (MLH)',
    deadline: 'Jan 04, 2027',
    deadlineIso: '2027-01-04',
    openDateIso: '2026-10-01',
    lastVerifiedDate: '2026-12-09',
    mode: 'Remote Internship Alternative',
    location: 'Global · Remote Cohort (Jan 25 – Apr 16, 2027)',
    duration: '12 Weeks',
    reward: 'Educational Stipend + Open-Source Production Experience',
    summary:
      '12-week remote engineering fellowship where student developers collaborate in small pods on real-world open-source repositories alongside industry mentors.',
    eligibility: 'Students aged 18+ proficient in at least one programming language',
    skills: ['Software Engineering', 'Git & Code Reviews', 'Open-Source Collaboration'],
    interestTags: ['Tech & Hackathons', 'Startups & Product', 'Career & Branding'],
    highlights: [
      'Spring 2027 cohort runs Jan 25 – Apr 16, 2027 (rolling review until Jan 4)',
      'Dedicated pod mentor and daily engineering standups',
      'Direct application through the official MLH Fellowship portal',
    ],
    isDemoData: false,
    applicationUrl: 'https://fellowship.mlh.com/',
    organizationWebsiteUrl: 'https://www.mlh.com/',
    informationUrl: 'https://fellowship.mlh.com/',
    applicationLinkNote: 'Official MLH Fellowship application portal',
  },
  {
    id: 'opp-bitathon-2027-gim',
    title: 'Bitathon 2027 — Data & Analytics Competition (GIM Goa)',
    category: 'Competitions',
    organizer: 'Goa Institute of Management (GIM)',
    sourceLabel: 'Hosted on Unstop · Goa Institute of Management',
    deadline: 'Jan 22, 2027',
    deadlineIso: '2027-01-22',
    openDateIso: '2026-11-15',
    lastVerifiedDate: '2026-12-09',
    mode: 'Online Round + National Finals',
    location: 'Remote · Hosted by GIM Goa via Unstop',
    duration: 'Multi-Round Analytics Sprint',
    reward: 'Cash Prizes + National Competition Certificates',
    summary:
      'National analytics and data-driven business problem-solving competition hosted by Goa Institute of Management on Unstop.',
    eligibility: 'Undergraduate & postgraduate students across India',
    skills: ['Data Analytics', 'Problem Framing', 'Executive Presentation'],
    interestTags: ['Strategy & Cases', 'Tech & Hackathons'],
    highlights: [
      'Registration & initial online assessment window open through Jan 22, 2027',
      'Real-world data modeling and strategic insight evaluation',
      'Direct registration via the official Unstop listing',
    ],
    isDemoData: false,
    applicationUrl:
      'https://unstop.com/hackathons/bitathon-2027-goa-institute-of-management-gim-goa-1842626',
    organizationWebsiteUrl: undefined,
    informationUrl:
      'https://unstop.com/hackathons/bitathon-2027-goa-institute-of-management-gim-goa-1842626',
    applicationLinkNote: 'Verified Unstop competition page',
  },
  {
    id: 'opp-beyond-limits-2027-hackathon',
    title: 'Beyond Limits 2027 — International Innovation Hackathon',
    category: 'Hackathons',
    organizer: 'BeUnwrapd',
    sourceLabel: 'Hosted on Unstop · BeUnwrapd',
    deadline: 'Jan 31, 2027',
    deadlineIso: '2027-01-31',
    openDateIso: '2026-11-20',
    lastVerifiedDate: '2026-12-09',
    mode: 'Online International Hackathon',
    location: 'Remote · Global via Unstop',
    duration: 'Multi-Stage Build Sprint',
    reward: 'Prize Pool + Mentorship & Certificates',
    summary:
      'International student innovation hackathon inviting multidisciplinary squads to prototype practical digital products and pitch live solutions.',
    eligibility: 'College students & early builders across engineering, design, and product',
    skills: ['Rapid Prototyping', 'UI/UX Design', 'Product Pitching'],
    interestTags: ['Tech & Hackathons', 'Design & Storytelling', 'Startups & Product'],
    highlights: [
      'Official registration open through Jan 31, 2027 on Unstop',
      'Open to cross-campus developer, designer, and business teams',
      'Direct application on the verified Unstop event page',
    ],
    isDemoData: false,
    applicationUrl: 'https://unstop.com/hackathons/beyond-limits-2027-beunwrapd-1844080',
    organizationWebsiteUrl: undefined,
    informationUrl: 'https://unstop.com/hackathons/beyond-limits-2027-beunwrapd-1844080',
    applicationLinkNote: 'Verified Unstop hackathon page',
  },
  {
    id: 'opp-microsoft-imagine-cup-2027',
    title: 'Microsoft Imagine Cup 2027 — Global Student Startup Competition',
    category: 'Competitions',
    organizer: 'Microsoft',
    sourceLabel: 'Hosted by Microsoft',
    deadline: 'Mar 01, 2027',
    deadlineIso: '2027-03-01',
    openDateIso: '2026-11-02',
    lastVerifiedDate: '2026-12-09',
    mode: 'Global Online Competition + World Championship',
    location: 'Global · Remote Submission',
    duration: 'Multi-Round Global Competition',
    reward: 'Global Prize Pool + Azure Credits + Microsoft Mentorship',
    summary:
      'Premier global student technology and startup competition challenging university teams to build scalable AI and cloud-powered solutions with real-world impact.',
    eligibility: 'Enrolled higher-education students globally (teams up to 4)',
    skills: ['Cloud & AI Architecture', 'Startup Strategy', 'Executive Pitching'],
    interestTags: ['Tech & Hackathons', 'Startups & Product', 'Strategy & Cases'],
    highlights: [
      'Applications opened Nov 2, 2026 and remain open until Mar 1, 2027',
      'Dedicated Student Startup tracks with Azure credits and founder coaching',
      'Official registration directly on imaginecup.microsoft.com',
    ],
    isDemoData: false,
    applicationUrl: 'https://imaginecup.microsoft.com/',
    organizationWebsiteUrl: 'https://imaginecup.microsoft.com/',
    informationUrl: 'https://imaginecup.microsoft.com/',
    applicationLinkNote: 'Official Microsoft Imagine Cup portal',
  },

  // ── VERIFIED UPCOMING OPPORTUNITIES (Open Date in Future) ──
  {
    id: 'opp-gsoc-2027',
    title: 'Google Summer of Code (GSoC) 2027 — Contributor Program',
    category: 'Internships',
    organizer: 'Google Open Source',
    sourceLabel: 'Hosted by Google Open Source',
    deadline: 'Mar 30, 2027',
    deadlineIso: '2027-03-30',
    openDateIso: '2027-03-15',
    lastVerifiedDate: '2026-12-09',
    mode: 'Remote Paid Open-Source Program',
    location: 'Global · Remote',
    duration: '12–22 Weeks (Coding starts May 24, 2027)',
    reward: 'Google Stipend + Open-Source Mentorship',
    summary:
      'Global program pairing student and beginner open-source contributors with established mentoring organizations for a summer of production coding.',
    eligibility: 'Students & new open-source contributors aged 18+ worldwide',
    skills: ['Open Source', 'Proposal Writing', 'Production Software Engineering'],
    interestTags: ['Tech & Hackathons', 'Career & Branding'],
    highlights: [
      'Accepted mentoring organizations published Feb 18, 2027',
      'Contributor applications open Mar 15, 2027 and close Mar 30, 2027 (18:00 UTC)',
      'Official timeline verified on developers.google.com/open-source/gsoc/timeline',
    ],
    isDemoData: false,
    applicationUrl: 'https://summerofcode.withgoogle.com/',
    organizationWebsiteUrl: 'https://opensource.google/',
    informationUrl: 'https://developers.google.com/open-source/gsoc/timeline',
    applicationLinkNote: 'Official Google Summer of Code portal',
  },
  {
    id: 'opp-linux-foundation-lift-2027',
    title: 'Shubhra Kar Linux Foundation Training (LiFT) Scholarship 2027',
    category: 'Scholarships',
    organizer: 'The Linux Foundation',
    sourceLabel: 'Hosted by The Linux Foundation',
    deadline: 'Apr 30, 2027',
    deadlineIso: '2027-04-30',
    openDateIso: '2027-04-01',
    lastVerifiedDate: '2026-12-09',
    mode: 'Global Training & Certification Scholarship',
    location: 'Global · Online Courses & Exams',
    duration: '1-Year Course & Exam Voucher',
    reward: 'Free Linux Foundation Training Course + Certification Exam',
    summary:
      'Annual scholarship program expanding access to open-source careers by covering official Linux Foundation technical courses and certification exams at zero cost.',
    eligibility: 'Students and aspiring open-source technologists across diverse backgrounds',
    skills: ['Linux & Cloud Native', 'DevOps', 'Open-Source Fundamentals'],
    interestTags: ['Tech & Hackathons', 'Social Impact & NGO', 'Career & Branding'],
    highlights: [
      '2027 scholarship cycle opens in April 2027',
      'Covers one official training course plus one certification exam fee',
      'Official details published on training.linuxfoundation.org/about/scholarships/',
    ],
    isDemoData: false,
    applicationUrl: 'https://training.linuxfoundation.org/about/scholarships/',
    organizationWebsiteUrl: 'https://training.linuxfoundation.org/',
    informationUrl: 'https://training.linuxfoundation.org/about/scholarships/',
    applicationLinkNote: 'Official Linux Foundation Scholarships page',
  },

  // ── MISSING DEADLINE (Handled Separately — Next Cycle Date Not Announced Yet) ──
  {
    id: 'opp-youth-tech-ambassador',
    title: 'GitHub Campus Experts Program',
    category: 'Student Ambassador Programs',
    organizer: 'GitHub Education',
    sourceLabel: 'Hosted by GitHub Education',
    deadline: 'Deadline not specified',
    deadlineIso: undefined,
    openDateIso: undefined,
    lastVerifiedDate: '2026-12-09',
    mode: 'Remote Training + Campus Leadership',
    location: 'Your College Campus · Global Program',
    duration: 'Academic Year',
    reward: 'GitHub Training + Event Support + Global Speaker Network',
    summary:
      'Student leadership program training university builders to grow inclusive technical communities on campus. Applications open periodically (typically late summer) rather than rolling.',
    eligibility: 'Verified GitHub Student Developer Pack members (18+, 1+ yr until graduation)',
    skills: ['Technical Mentoring', 'Workshop Facilitation', 'Open-Source Advocacy'],
    interestTags: ['Tech & Hackathons', 'Startups & Product', 'Career & Branding'],
    highlights: [
      'Next intake window date has not been published yet — check official portal for countdown',
      'Structured GitHub leadership curriculum, swag, and workshop funding',
      'Official eligibility and application guide published in GitHub Docs',
    ],
    isDemoData: false,
    applicationUrl: 'https://githubcampus.expert/',
    organizationWebsiteUrl: 'https://github.com/education',
    informationUrl:
      'https://docs.github.com/en/education/about-github-education/use-github-at-your-educational-institution/applying-to-be-a-github-campus-expert',
    applicationLinkNote: 'Official GitHub Campus Experts portal',
  },

  // ── EXPIRED OPPORTUNITIES (Past Deadlines — Automatically Excluded from Active) ──
  {
    id: 'opp-stratx-challenge',
    title: 'INTERACTUP STRAT-X: From Idea to National-Level Execution',
    category: 'Competitions',
    organizer: 'INTERACTUP',
    sourceLabel: 'Hosted on Unstop · INTERACTUP',
    deadline: 'May 18, 2026',
    deadlineIso: '2026-05-18',
    openDateIso: '2026-04-20',
    lastVerifiedDate: '2026-12-09',
    mode: 'Online National Competition',
    location: 'Remote · Pan-India via Unstop',
    duration: 'Multi-Round Sprint',
    reward: "Founder's Recommendation Letter + Proof-of-Skill Credential",
    summary:
      'Previous cycle of INTERACTUP’s national strategy competition on Unstop. Retained in the Expired archive for reference until the next season opens.',
    eligibility: 'UG & PG students across India',
    skills: ['Problem Framing', 'Slide Synthesis', 'Live Q&A Defense'],
    interestTags: ['Strategy & Cases', 'Startups & Product'],
    highlights: [
      'Previous May 2026 cycle has concluded',
      'Check INTERACTUP on Unstop for upcoming seasons',
      'Structured evaluation rubric focused on real-world execution',
    ],
    isDemoData: false,
    applicationUrl:
      'https://unstop.com/competitions/interactup-strat-x-from-idea-to-national-level-execution-interactup-1622758',
    organizationWebsiteUrl: VERIFIED_CONTACT.websiteUrl,
    informationUrl: VERIFIED_CONTACT.unstopUrl,
    applicationLinkNote: 'Archived Unstop competition page',
  },
  {
    id: 'opp-civic-impact-hackathon',
    title: 'InteractUp Nexus National Hackathon',
    category: 'Hackathons',
    organizer: 'INTERACTUP',
    sourceLabel: 'Hosted on Unstop · INTERACTUP',
    deadline: 'Jun 02, 2026',
    deadlineIso: '2026-06-02',
    openDateIso: '2026-05-01',
    lastVerifiedDate: '2026-12-09',
    mode: 'Online Build Sprint',
    location: 'Remote · Pan-India via Unstop',
    duration: 'Multi-Stage Build Sprint',
    reward: 'Cash Prize Pool + Internship & PPI Opportunities',
    summary:
      'Previous cycle of InteractUp Nexus National Hackathon. Automatically classified as Expired because its June 2026 deadline has passed.',
    eligibility: 'Student developers, UI/UX designers & product thinkers',
    skills: ['Rapid Prototyping', 'UI/UX Craft', 'Full-Stack Deployment'],
    interestTags: ['Tech & Hackathons', 'Design & Storytelling', 'Startups & Product'],
    highlights: [
      'June 2026 submission window has closed',
      'Archived Unstop page remains viewable for reference',
      'Watch INTERACTUP on Unstop for future build sprints',
    ],
    isDemoData: false,
    applicationUrl:
      'https://unstop.com/hackathons/interactup-nexus-national-hackathon-interactup-1828645',
    organizationWebsiteUrl: VERIFIED_CONTACT.websiteUrl,
    informationUrl: VERIFIED_CONTACT.unstopUrl,
    applicationLinkNote: 'Archived Unstop hackathon page',
  },
  {
    id: 'opp-youth-product-internship',
    title: 'Product Operations & Community Growth Intern',
    category: 'Internships',
    organizer: 'CivicPulse Student Ventures',
    sourceLabel: 'DEMO · Sample Listing',
    deadline: 'May 24, 2026',
    deadlineIso: '2026-05-24',
    openDateIso: '2026-04-15',
    lastVerifiedDate: '2026-12-09',
    mode: 'Remote Part-Time',
    location: 'Remote · 15 Campus Cities',
    duration: '8 Weeks (10 hrs/week)',
    reward: '₹12,000 / month + Letter of Impact (DEMO)',
    summary:
      'Sample demonstration internship entry with an expired May 2026 deadline and no verified external URL. Kept in Expired archive strictly as DEMO data.',
    eligibility: '2nd–4th Year UG or MBA students (10 hrs/week)',
    skills: ['User Research', 'Product Synthesis', 'Community Operations'],
    interestTags: ['Startups & Product', 'Connect Circles', 'Career & Branding'],
    highlights: [
      'DEMO sample record — not an active external opportunity',
      'Automatically excluded from Active Opportunities after deadline passed',
      'Can be edited or removed via the Admin Opportunity Manager',
    ],
    isDemoData: true,
    applicationUrl: undefined,
    organizationWebsiteUrl: undefined,
    informationUrl: undefined,
    applicationLinkNote: 'Application link currently unavailable',
  },
  {
    id: 'opp-speaking-workshop',
    title: 'Executive Composure & 90-Second Impromptu Workshop',
    category: 'Workshops',
    organizer: 'Speaking Sanctuaries Floor',
    sourceLabel: 'DEMO · Sample Listing',
    deadline: 'May 15, 2026',
    deadlineIso: '2026-05-15',
    openDateIso: '2026-04-20',
    lastVerifiedDate: '2026-12-09',
    mode: 'Live Interactive Cohort',
    location: 'Online Live Room · Pan-India',
    duration: '2 Hours',
    reward: 'Peer Rubric Scorecard + Recording Notes (DEMO)',
    summary:
      'Sample demonstration workshop listing whose May 2026 date has passed. Excluded from Active Opportunities and clearly marked as DEMO.',
    eligibility: 'Open to all college students conquering stage anxiety',
    skills: ['Impromptu Speaking', 'Vocal Pacing', 'Structured Argumentation'],
    interestTags: ['Public Speaking', 'Connect Circles'],
    highlights: [
      'DEMO sample record — not an active external opportunity',
      'Excluded from Active Opportunities automatically',
      'Can be updated with a verified future date or removed in Admin Manager',
    ],
    isDemoData: true,
    applicationUrl: undefined,
    organizationWebsiteUrl: VERIFIED_CONTACT.websiteUrl,
    informationUrl: VERIFIED_CONTACT.unstopUrl,
    applicationLinkNote: 'Application link currently unavailable',
  },
];

export interface DashboardInitiative {
  id: string;
  code: string;
  title: string;
  focus: string;
  cadence: string;
  format: string;
  description: string;
  outcomes: string[];
  accent: string;
}

const ACCENT_HEX_MAP: Record<string, string> = {
  electric: '#375CFF',
  lime: '#C7F36B',
  coral: '#FF8066',
  navy: '#F6F4EF',
};

export const DASHBOARD_INITIATIVES: DashboardInitiative[] = [
  ...INITIATIVES.map((item, idx) => ({
    id: item.id,
    code: `0${idx + 1}`,
    title: item.title,
    focus: item.category,
    cadence: item.cadence,
    format: item.format,
    description: item.subtitle,
    outcomes: item.outcomes,
    accent: ACCENT_HEX_MAP[item.accent] ?? '#C7F36B',
  })),
  {
    id: 'campus-micro-hacks',
    code: '05',
    title: 'Weekend Civic Build Pods',
    focus: 'Tech & Hackathons',
    cadence: 'Twice Monthly · Sat–Sun',
    format: '4-Student Demo Pods',
    description:
      'Student developers and designers pairing across campuses for focused 36-hour sprints that end in working links, not unfinished folders.',
    outcomes: [
      'Ship a live web prototype with a cross-campus squad',
      'Practice crisp 2-minute technical demos under live Q&A',
      'Add verified project case studies to your student portfolio',
    ],
    accent: '#C7F36B',
  },
  {
    id: 'peer-mentorship-guild',
    code: '06',
    title: 'First-Year Peer Mentorship Guild',
    focus: 'Social Impact & NGO',
    cadence: 'Bi-Weekly Check-Ins',
    format: 'Senior–Junior Pairs',
    description:
      'Connecting senior student builders with first- and second-year members navigating college societies, internships, and speaking confidence.',
    outcomes: [
      'Honest campus and career navigation with zero gatekeeping',
      'Structured 30-day goal accountability with a peer mentor',
      'Pathway to become a mentor in the following semester',
    ],
    accent: '#FF8066',
  },
];

export const DASHBOARD_UPCOMING_EVENTS: CommunityEvent[] = SAMPLE_EVENTS.filter(
  (evt) => evt.timeline === 'upcoming'
);

export const DEFAULT_DASHBOARD_SKILLS: DashboardSkillItem[] = [
  {
    id: 'sk-framing',
    name: 'Structured Problem Framing',
    category: 'Strategy & Cases',
    sessionsCompleted: 3,
    targetSessions: 6,
    lastPracticed: '2 days ago',
  },
  {
    id: 'sk-speaking',
    name: 'Public Speaking & Impromptu Delivery',
    category: 'Public Speaking',
    sessionsCompleted: 2,
    targetSessions: 6,
    lastPracticed: '4 days ago',
  },
  {
    id: 'sk-prototyping',
    name: 'Rapid Prototyping & Product Craft',
    category: 'Tech & Hackathons',
    sessionsCompleted: 4,
    targetSessions: 6,
    lastPracticed: 'Yesterday',
  },
  {
    id: 'sk-storytelling',
    name: 'Portfolio & Narrative Writing',
    category: 'Career & Branding',
    sessionsCompleted: 2,
    targetSessions: 5,
    lastPracticed: '5 days ago',
  },
  {
    id: 'sk-facilitation',
    name: 'Peer Circle Facilitation',
    category: 'Connect Circles',
    sessionsCompleted: 1,
    targetSessions: 5,
    lastPracticed: 'Last week',
  },
];

export const DEFAULT_COMMUNITY_POSTS: DashboardCommunityPost[] = [
  {
    id: 'post-announcement-1',
    authorName: 'INTERACTUP Community Desk',
    authorCollege: 'Pan-India Student Collective (Demo)',
    authorRole: 'Cohort Announcement',
    kind: 'Announcement',
    title: 'May Connect Circle Seatings & STRAT-X Squad Matching Are Now Open',
    body: 'New 10–12 member Connect Circles open this weekend. If you are looking for teammates for the upcoming STRAT-X strategy sprint, drop your campus and primary skill below to pair up.',
    createdAt: '2 hours ago',
    likedByMe: false,
    likesCount: 24,
    comments: [
      {
        id: 'cmt-1',
        authorName: 'Riya Kulkarni',
        authorMeta: 'Economics · Pune (Demo)',
        body: 'Looking for 1 designer and 1 finance/research partner for STRAT-X! Happy to handle issue trees and Q&A prep.',
        createdAt: '1 hour ago',
      },
    ],
  },
  {
    id: 'post-discussion-1',
    authorName: 'Arjun Menon',
    authorCollege: 'B.Tech CS · Bengaluru (Demo)',
    authorRole: 'Hackathon Builder',
    kind: 'Discussion',
    title: 'How we cut our hackathon pitch from 14 slides to a 2-minute live demo',
    body: 'In our last weekend pod, we stopped explaining tech stacks and opened directly with the live user problem in 20 seconds. Judges asked three times as many product questions. Happy to share our demo script!',
    createdAt: '5 hours ago',
    likedByMe: true,
    likesCount: 19,
    comments: [
      {
        id: 'cmt-2',
        authorName: 'Nandini Sen',
        authorMeta: 'MBA Aspirant · Kolkata (Demo)',
        body: 'Leading with the live workflow instead of an architecture diagram made a massive difference in our Speaking Sanctuary rehearsal too.',
        createdAt: '3 hours ago',
      },
    ],
  },
  {
    id: 'post-discussion-2',
    authorName: 'Devansh Patel',
    authorCollege: 'Design & Policy · Ahmedabad (Demo)',
    authorRole: 'Connect Circle Host',
    kind: 'Discussion',
    title: 'What helped you overcome hesitation before your first live speaking floor?',
    body: 'Hosting a Saturday Fluency Arena for first-year students this week. Would love to gather 3 practical tips from members who felt nervous in their first 90-second round.',
    createdAt: '1 day ago',
    likedByMe: false,
    likesCount: 15,
    comments: [],
  },
  {
    id: 'post-announcement-2',
    authorName: 'INTERACTUP Studio Editors',
    authorCollege: 'Editorial Review Desk (Demo)',
    authorRole: 'Showcase Call',
    kind: 'Announcement',
    title: 'Submit Your Spring Case Decks, Prototypes & Reflections to Student Studio',
    body: 'Every published artifact receives peer structural feedback before being featured in the national showcase. First-time builders are especially welcome.',
    createdAt: '2 days ago',
    likedByMe: false,
    likesCount: 31,
    comments: [],
  },
];

export const DEFAULT_DASHBOARD_ACTIVITIES: DashboardActivityItem[] = [
  {
    id: 'act-welcome',
    action: 'Completed registration',
    target: 'INTERACTUP Student Member Dashboard',
    category: 'profile',
    timestamp: 'Just now',
  },
  {
    id: 'act-seed-1',
    action: 'Explored recommended track',
    target: 'Connect Circles & Live Speaking Floors',
    category: 'initiative',
    timestamp: 'Today',
  },
];

export const ACADEMIC_YEAR_OPTIONS = [
  '1st Year Undergraduate',
  '2nd Year Undergraduate',
  '3rd Year Undergraduate',
  '4th / Final Year Undergraduate',
  'Postgraduate / MBA / Masters',
  'Recent Graduate / Early Career',
];

export const PROFILE_INTEREST_OPTIONS = [
  'Connect Circles',
  'Public Speaking',
  'Strategy & Cases',
  'Tech & Hackathons',
  'Design & Storytelling',
  'Startups & Product',
  'Social Impact & NGO',
  'Career & Branding',
];
