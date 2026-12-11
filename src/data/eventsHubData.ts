import hackathonSprintImg from '../assets/images/event_hackathon_sprint_1796830300820.jpg';
import technicalWorkshopImg from '../assets/images/event_technical_workshop_1796830302147.jpg';
import liveWebinarImg from '../assets/images/event_live_webinar_1796830301761.jpg';
import networkingMixerImg from '../assets/images/event_networking_mixer_1796830303952.jpg';
import strategySprintImg from '../assets/images/event_strategy_sprint_1796380604639.jpg';
import youthLeadershipImg from '../assets/images/indian_youth_leadership_1796384091662.jpg';
import youthInnovationImg from '../assets/images/indian_youth_innovation_1796384094518.jpg';
import youthSpeakingImg from '../assets/images/indian_youth_speaking_1796384091918.jpg';
import connectCircleImg from '../assets/images/initiative_connect_circle_1796380602498.jpg';
import speakingLabImg from '../assets/images/initiative_speaking_lab_1796380601224.jpg';
import heroEditorialImg from '../assets/images/hero_editorial_circle_1796380600090.jpg';
import stagePresenceImg from '../assets/images/story_stage_presence_1796380601708.jpg';

export type HubEventCategory =
  | 'All'
  | 'Hackathons'
  | 'Technical Workshops'
  | 'Webinars'
  | 'Leadership Programs'
  | 'Networking Events'
  | 'Competitions';

export type HubEventFormat = 'Online' | 'Offline';

export interface HubEventItem {
  id: string;
  title: string;
  category: Exclude<HubEventCategory, 'All'>;
  image: string;
  imageAlt: string;
  organizer: string;
  dateIso: string; // YYYY-MM-DD
  dateLabel: string;
  startTime: string; // HH:mm (24h local IST reference for .ics)
  endTime: string; // HH:mm
  timeLabel: string;
  format: HubEventFormat;
  location: string;
  description: string;
  registrationDeadline: string;
  registrationDeadlineIso: string;
  /** Strictly optional: only populate when actual live seat data exists. Left undefined on DEMO DATA. */
  availableSeats?: number;
  agenda: string[];
  takeaways: string[];
  tags: string[];
  isDemoData: boolean;
}

export const DASHBOARD_HUB_EVENTS: HubEventItem[] = [
  {
    id: 'hub-evt-civic-hackathon',
    title: 'Campus Civic-Tech & Accessibility 36-Hour Hackathon',
    category: 'Hackathons',
    image: hackathonSprintImg,
    imageAlt: 'Students collaborating around laptops and sketches during a campus hackathon sprint',
    organizer: 'INTERACTUP Demo Builders Collective',
    dateIso: '2026-12-12',
    dateLabel: 'Dec 12, 2026',
    startTime: '10:00',
    endTime: '20:00',
    timeLabel: '10:00 AM – 8:00 PM IST',
    format: 'Offline',
    location: 'Demo Innovation Commons · Bengaluru',
    description:
      'Form cross-campus squads to prototype practical student utilities for campus transit, lab accessibility, and study scheduling — ending with live 2-minute demos.',
    registrationDeadline: 'Dec 11, 2026',
    registrationDeadlineIso: '2026-12-11',
    availableSeats: undefined,
    agenda: [
      '10:00 AM · Problem framing & rapid squad matching',
      '12:30 PM · Architecture critique & UI sprint kickoff',
      '05:00 PM · Live mentor code & usability clinic',
      '07:00 PM · Working prototype showcase & peer scoring',
    ],
    takeaways: [
      'Shipped prototype link for your student portfolio',
      'Direct usability and engineering feedback from peer mentors',
      'Cross-campus team connections for future build sprints',
    ],
    tags: ['Prototyping', 'Full-Stack', 'Campus Impact'],
    isDemoData: true,
  },
  {
    id: 'hub-evt-ui-systems-workshop',
    title: 'Design Systems & Accessible React Architecture Lab',
    category: 'Technical Workshops',
    image: technicalWorkshopImg,
    imageAlt: 'Student mentor explaining interface architecture on a screen in a university lab',
    organizer: 'INTERACTUP Demo Engineering Guild',
    dateIso: '2026-12-15',
    dateLabel: 'Dec 15, 2026',
    startTime: '18:00',
    endTime: '20:00',
    timeLabel: '6:00 PM – 8:00 PM IST',
    format: 'Online',
    location: 'Live Interactive Workshop Room (Online)',
    description:
      'Hands-on technical workshop building reusable TypeScript components, keyboard-accessible modals, and responsive grids from scratch with live code walkthroughs.',
    registrationDeadline: 'Dec 14, 2026',
    registrationDeadlineIso: '2026-12-14',
    availableSeats: undefined,
    agenda: [
      '06:00 PM · Component token structure & spacing math',
      '06:40 PM · Live build: accessible modal & filter hooks',
      '07:25 PM · Peer code review in breakout rooms',
      '07:45 PM · Q&A and open starter template handoff',
    ],
    takeaways: [
      'Reusable React + TypeScript component architecture checklist',
      'Practical accessibility testing workflow for hackathons',
    ],
    tags: ['React', 'TypeScript', 'UI Engineering'],
    isDemoData: true,
  },
  {
    id: 'hub-evt-product-career-webinar',
    title: 'Breaking Into Product & Design Without Prior Internships',
    category: 'Webinars',
    image: liveWebinarImg,
    imageAlt: 'Young speaker presenting a live interactive online webinar from a studio desk',
    organizer: 'INTERACTUP Demo Career Desk',
    dateIso: '2026-12-18',
    dateLabel: 'Dec 18, 2026',
    startTime: '19:00',
    endTime: '20:30',
    timeLabel: '7:00 PM – 8:30 PM IST',
    format: 'Online',
    location: 'INTERACTUP Live Broadcast Studio (Online)',
    description:
      'An honest, no-fluff webinar walking through real proof-of-work portfolios, cold outreach teardown examples, and how students from non-metro colleges land product interviews.',
    registrationDeadline: 'Dec 17, 2026',
    registrationDeadlineIso: '2026-12-17',
    availableSeats: undefined,
    agenda: [
      '07:00 PM · What hiring managers inspect in the first 45 seconds',
      '07:30 PM · Live teardown of 3 anonymized student case studies',
      '08:00 PM · Open audience Q&A and 30-day portfolio roadmap',
    ],
    takeaways: [
      'Concrete 1-page case study narrative template',
      'Actionable cold-email and portfolio review rubric',
    ],
    tags: ['Product', 'Portfolios', 'Career Strategy'],
    isDemoData: true,
  },
  {
    id: 'hub-evt-speaking-leadership',
    title: 'Executive Presence & First-Time Campus Leaders Cohort',
    category: 'Leadership Programs',
    image: youthLeadershipImg,
    imageAlt: 'Young Indian student leaders collaborating during a structured leadership cohort',
    organizer: 'INTERACTUP Demo Leadership Lab',
    dateIso: '2026-12-20',
    dateLabel: 'Dec 20, 2026',
    startTime: '11:00',
    endTime: '14:00',
    timeLabel: '11:00 AM – 2:00 PM IST',
    format: 'Offline',
    location: 'Demo Civic Studio · Pune',
    description:
      'Interactive leadership intensive for club founders, society coordinators, and first-year students stepping into public speaking, conflict facilitation, and team delegation.',
    registrationDeadline: 'Dec 18, 2026',
    registrationDeadlineIso: '2026-12-18',
    availableSeats: undefined,
    agenda: [
      '11:00 AM · Running high-trust 12-person student circles',
      '12:00 PM · 90-second impromptu clarity drills',
      '01:15 PM · Semester planning & peer accountability pairing',
    ],
    takeaways: [
      'Facilitator playbook for running campus circles',
      'Personalized peer rubric on vocal composure and structure',
    ],
    tags: ['Leadership', 'Public Speaking', 'Facilitation'],
    isDemoData: true,
  },
  {
    id: 'hub-evt-builders-networking-salon',
    title: 'Pan-India Student Builders & Founders Evening Salon',
    category: 'Networking Events',
    image: networkingMixerImg,
    imageAlt: 'Students and campus builders in lively conversation at an evening networking salon',
    organizer: 'INTERACTUP Demo Connect Circles',
    dateIso: '2026-12-22',
    dateLabel: 'Dec 22, 2026',
    startTime: '18:30',
    endTime: '20:30',
    timeLabel: '6:30 PM – 8:30 PM IST',
    format: 'Offline',
    location: 'Demo Courtyard Gallery · Mumbai',
    description:
      'Structured small-table networking with zero awkward small talk — rotate across curated themes covering side projects, design critiques, and cross-college collaborations.',
    registrationDeadline: 'Dec 21, 2026',
    registrationDeadlineIso: '2026-12-21',
    availableSeats: undefined,
    agenda: [
      '06:30 PM · Prompted 1-minute builder introductions',
      '07:05 PM · Two 30-minute themed roundtable rotations',
      '08:05 PM · Open collaboration wall & squad sign-ups',
    ],
    takeaways: [
      'Meaningful peer connections across engineering, design, and business',
      'Follow-up directory of collaborators open to winter projects',
    ],
    tags: ['Networking', 'Founders', 'Collaboration'],
    isDemoData: true,
  },
  {
    id: 'hub-evt-stratx-competition',
    title: 'STRAT-X Winter National Strategy Case Competition',
    category: 'Competitions',
    image: strategySprintImg,
    imageAlt: 'Students analyzing strategy boards and case slides in a collaborative room',
    organizer: 'INTERACTUP Demo Strategy Guild',
    dateIso: '2026-12-27',
    dateLabel: 'Dec 27, 2026',
    startTime: '14:00',
    endTime: '18:00',
    timeLabel: '2:00 PM – 6:00 PM IST',
    format: 'Online',
    location: 'National Case Arena (Online)',
    description:
      'Solve an urban youth mobility and campus sustainability prompt in a crisp 6-slide executive deck and defend your recommendations under live 4-minute judge Q&A.',
    registrationDeadline: 'Dec 25, 2026',
    registrationDeadlineIso: '2026-12-25',
    availableSeats: undefined,
    agenda: [
      '02:00 PM · Case brief release & issue-tree scoping',
      '03:30 PM · Rapid quantitative sanity-check clinic',
      '04:45 PM · Live 6-slide finalist defense rounds',
    ],
    takeaways: [
      'Structured judge rubric covering logic, feasibility, and delivery',
      'Publishable 6-slide strategy artifact for your portfolio',
    ],
    tags: ['Case Study', 'Strategy', 'Live Defense'],
    isDemoData: true,
  },
  {
    id: 'hub-evt-ai-workflow-hackathon',
    title: 'Student Study-Workflow & Open-Source Build Sprint',
    category: 'Hackathons',
    image: youthInnovationImg,
    imageAlt: 'University student builders testing a prototype on laptops together',
    organizer: 'INTERACTUP Demo Open-Source Collective',
    dateIso: '2027-01-08',
    dateLabel: 'Jan 08, 2027',
    startTime: '09:30',
    endTime: '19:30',
    timeLabel: '9:30 AM – 7:30 PM IST',
    format: 'Online',
    location: 'Distributed Build Rooms (Online)',
    description:
      'One-day online build sprint focused on clean, lightweight tools that help college students organize exam notes, group assignments, and campus events.',
    registrationDeadline: 'Jan 06, 2027',
    registrationDeadlineIso: '2027-01-06',
    availableSeats: undefined,
    agenda: [
      '09:30 AM · Pitch ideas & form 2–3 member squads',
      '11:00 AM · Core build block with live mentor check-ins',
      '05:30 PM · Live demo reel & community spotlight voting',
    ],
    takeaways: [
      'Deployed open-source student utility repository',
      'Structured peer feedback on code clarity and UX',
    ],
    tags: ['Open Source', 'Web Apps', 'Build Sprint'],
    isDemoData: true,
  },
  {
    id: 'hub-evt-backend-apis-workshop',
    title: 'Full-Stack API Design & Data Modeling Clinic',
    category: 'Technical Workshops',
    image: heroEditorialImg,
    imageAlt: 'Students seated in a modern studio circle discussing technical systems',
    organizer: 'INTERACTUP Demo Systems Circle',
    dateIso: '2027-01-12',
    dateLabel: 'Jan 12, 2027',
    startTime: '18:30',
    endTime: '20:30',
    timeLabel: '6:30 PM – 8:30 PM IST',
    format: 'Offline',
    location: 'Demo Makerspace Lab · Hyderabad',
    description:
      'Practical lab covering clean REST endpoint design, input validation, error boundaries, and state persistence patterns for student web applications.',
    registrationDeadline: 'Jan 10, 2027',
    registrationDeadlineIso: '2027-01-10',
    availableSeats: undefined,
    agenda: [
      '06:30 PM · Designing clean contracts between UI and API',
      '07:15 PM · Validation, loading states & resilient error handling',
      '08:00 PM · Hands-on debugging clinic with sample payloads',
    ],
    takeaways: [
      'Production-ready API design & validation reference sheet',
      'Hands-on debugging strategies for demo-day reliability',
    ],
    tags: ['Full-Stack', 'APIs', 'Architecture'],
    isDemoData: true,
  },
  {
    id: 'hub-evt-storytelling-webinar',
    title: 'Visual Storytelling & Editorial Craft for Student Creators',
    category: 'Webinars',
    image: speakingLabImg,
    imageAlt: 'Student presenter explaining visual storytelling concepts to peers',
    organizer: 'INTERACTUP Demo Creative Studio',
    dateIso: '2027-01-16',
    dateLabel: 'Jan 16, 2027',
    startTime: '17:30',
    endTime: '19:00',
    timeLabel: '5:30 PM – 7:00 PM IST',
    format: 'Online',
    location: 'Live Creative Broadcast (Online)',
    description:
      'Learn Swiss grid fundamentals, typography hierarchy, and clear visual pacing so your hackathon decks, campus posters, and personal websites stand out immediately.',
    registrationDeadline: 'Jan 15, 2027',
    registrationDeadlineIso: '2027-01-15',
    availableSeats: undefined,
    agenda: [
      '05:30 PM · Fixing the top 5 visual hierarchy mistakes in student decks',
      '06:10 PM · Live before-and-after redesign walkthrough',
      '06:40 PM · Audience portfolio Q&A',
    ],
    takeaways: [
      'Editorial grid and typography pairing guide',
      'Repeatable 15-minute visual polish checklist',
    ],
    tags: ['Editorial Design', 'Typography', 'Storytelling'],
    isDemoData: true,
  },
  {
    id: 'hub-evt-campus-catalyst-leadership',
    title: 'Student Community Organizers & Campus Catalyst Intensive',
    category: 'Leadership Programs',
    image: stagePresenceImg,
    imageAlt: 'Student speaker addressing peers with confidence on a modern stage',
    organizer: 'INTERACTUP Demo Campus Network',
    dateIso: '2027-01-20',
    dateLabel: 'Jan 20, 2027',
    startTime: '16:00',
    endTime: '18:30',
    timeLabel: '4:00 PM – 6:30 PM IST',
    format: 'Online',
    location: 'Interactive Leadership Room (Online)',
    description:
      'Equip student organizers with practical frameworks for launching zero-budget peer circles, sustaining semester attendance, and measuring genuine member growth.',
    registrationDeadline: 'Jan 19, 2027',
    registrationDeadlineIso: '2027-01-19',
    availableSeats: undefined,
    agenda: [
      '04:00 PM · Designing repeatable weekly peer formats',
      '04:50 PM · Avoiding organizer burnout in small campus teams',
      '05:45 PM · Peer workshop: draft your 60-day campus launch plan',
    ],
    takeaways: [
      '60-day student community launch canvas',
      'Peer mentorship pairing with fellow campus leads',
    ],
    tags: ['Campus Leadership', 'Community', 'Operations'],
    isDemoData: true,
  },
  {
    id: 'hub-evt-cross-campus-mixer',
    title: 'First-Year & Senior Mentor Speed-Connect Circle',
    category: 'Networking Events',
    image: connectCircleImg,
    imageAlt: 'Small circle of college students sharing ideas in a supportive peer session',
    organizer: 'INTERACTUP Demo Mentorship Guild',
    dateIso: '2027-01-23',
    dateLabel: 'Jan 23, 2027',
    startTime: '18:00',
    endTime: '19:45',
    timeLabel: '6:00 PM – 7:45 PM IST',
    format: 'Online',
    location: 'Breakout Connect Rooms (Online)',
    description:
      'Small-group networking pairing 1st and 2nd year students with final-year builders across colleges to swap honest advice on projects, clubs, and internships.',
    registrationDeadline: 'Jan 22, 2027',
    registrationDeadlineIso: '2027-01-22',
    availableSeats: undefined,
    agenda: [
      '06:00 PM · Track selection & micro-circle room assignment',
      '06:15 PM · Three 20-minute candid peer Q&A rounds',
      '07:20 PM · Accountability buddy match & wrap-up',
    ],
    takeaways: [
      'Direct peer mentor contact in your discipline',
      'Clear 30-day action commitment with an accountability partner',
    ],
    tags: ['Mentorship', 'Connect Circles', 'First-Years'],
    isDemoData: true,
  },
  {
    id: 'hub-evt-policy-pitch-competition',
    title: 'National Youth Civic Policy & Live Pitch Showdown',
    category: 'Competitions',
    image: youthSpeakingImg,
    imageAlt: 'Confident student delivering a live pitch during a campus speaking competition',
    organizer: 'INTERACTUP Demo Civic Forum',
    dateIso: '2027-01-27',
    dateLabel: 'Jan 27, 2027',
    startTime: '15:00',
    endTime: '18:30',
    timeLabel: '3:00 PM – 6:30 PM IST',
    format: 'Offline',
    location: 'Demo Civic Auditorium · New Delhi',
    description:
      'Interdisciplinary teams present concise, evidence-backed proposals addressing youth mental wellbeing, sustainable hostels, and digital literacy across Indian campuses.',
    registrationDeadline: 'Jan 25, 2027',
    registrationDeadlineIso: '2027-01-25',
    availableSeats: undefined,
    agenda: [
      '03:00 PM · Opening briefing & team pitch order draw',
      '03:30 PM · 5-minute live team pitches + 3-minute rebuttals',
      '05:45 PM · Feedback synthesis & top team recognition',
    ],
    takeaways: [
      'Published policy brief summary in the Student Showcase',
      'High-stakes live rebuttal and stage composure practice',
    ],
    tags: ['Public Policy', 'Live Pitch', 'Social Impact'],
    isDemoData: true,
  },
];

/**
 * Generates and downloads a valid RFC 5545 .ics calendar file for a hub event.
 */
export function downloadEventIcs(event: HubEventItem): void {
  const datePart = event.dateIso.replace(/-/g, '');
  const startPart = event.startTime.replace(':', '') + '00';
  const endPart = event.endTime.replace(':', '') + '00';
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const escapeIcs = (str: string) =>
    str.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//INTERACTUP//Events & Experience Hub (DEMO DATA)//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.id}@interactup.demo`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${datePart}T${startPart}`,
    `DTEND:${datePart}T${endPart}`,
    `SUMMARY:${escapeIcs(`[DEMO] ${event.title}`)}`,
    `DESCRIPTION:${escapeIcs(`${event.description} (Organizer: ${event.organizer} · DEMO DATA)`)}`,
    `LOCATION:${escapeIcs(`${event.format} - ${event.location}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.id}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
