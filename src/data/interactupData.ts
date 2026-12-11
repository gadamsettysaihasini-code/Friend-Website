import heroEditorialImg from '../assets/images/hero_editorial_circle_1796380600090.jpg';
import storyStageImg from '../assets/images/story_stage_presence_1796380601708.jpg';
import connectCircleImg from '../assets/images/initiative_connect_circle_1796380602498.jpg';
import speakingLabImg from '../assets/images/initiative_speaking_lab_1796380601224.jpg';
import strategySprintImg from '../assets/images/event_strategy_sprint_1796380604639.jpg';
import indianYouthLeadershipImg from '../assets/images/indian_youth_leadership_1796384091662.jpg';
import indianYouthInnovationImg from '../assets/images/indian_youth_innovation_1796384094518.jpg';
import indianYouthSpeakingImg from '../assets/images/indian_youth_speaking_1796384091918.jpg';

export const ASSETS = {
  heroEditorial: heroEditorialImg,
  storyStage: storyStageImg,
  connectCircle: connectCircleImg,
  speakingLab: speakingLabImg,
  strategySprint: strategySprintImg,
  indianYouthLeadership: indianYouthLeadershipImg,
  indianYouthInnovation: indianYouthInnovationImg,
  indianYouthSpeaking: indianYouthSpeakingImg,
} as const;

export interface HeroCollageFrame {
  id: string;
  code: string;
  title: string;
  caption: string;
  trackId: string;
  image: string;
  alt: string;
  accent: string;
}

export const HERO_COLLAGE_FRAMES: HeroCollageFrame[] = [
  {
    id: 'collage-leadership',
    code: '01A',
    title: 'Youth Leadership & Collaboration',
    caption: 'Indian university builders trading rehearsed networking for candid, high-trust studio dialogue.',
    trackId: 'connect-circles',
    image: ASSETS.indianYouthLeadership,
    alt: 'Three young Indian university leaders collaborating energetically over sketches and notebooks in a sunlit architectural studio courtyard',
    accent: '#C7F36B',
  },
  {
    id: 'collage-innovation',
    code: '02B',
    title: 'Strategy & Applied Innovation',
    caption: 'Cross-campus squads dissecting live problem briefs during national STRAT-X case sprints.',
    trackId: 'strat-x-labs',
    image: ASSETS.indianYouthInnovation,
    alt: 'Young Indian student strategists leaning over a sunlit studio table covered with strategy charts and notebooks',
    accent: '#375CFF',
  },
  {
    id: 'collage-voice',
    code: '03C',
    title: 'Voice & Peer Sanctuaries',
    caption: 'Intimate evening speaking circles where stage hesitation turns into poised executive presence.',
    trackId: 'speaking-sanctuaries',
    image: ASSETS.indianYouthSpeaking,
    alt: 'A charismatic young Indian student speaking expressively to an attentive circle of peers in an evening architectural amphitheater',
    accent: '#FF8066',
  },
];

export const VERIFIED_CONTACT = {
  websiteUrl: 'https://www.interactup.in',
  websiteLabel: 'interactup.in',
  whatsappDisplay: '+91-8383848516',
  whatsappHref: 'https://wa.me/918383848516',
  unstopUrl: 'https://unstop.com/o/interactup',
  linkedinUrl: 'https://www.linkedin.com/company/interactup/',
  instagramUrl: 'https://www.instagram.com/interactup.in/',
} as const;

export interface StoryAct {
  id: string;
  index: string;
  label: string;
  headline: string;
  body: string;
  detail: string;
  accentColor: string;
}

export const BRAND_STORY_ACTS: StoryAct[] = [
  {
    id: 'beyond-transactional',
    index: '01',
    label: 'Beyond Transactional Networking',
    headline: 'Replacing surface-level small talk with real dialogue.',
    body: 'Most student networking feels performative—collecting contacts without building trust. InteractUp was founded as a youth-led community and NGO to replace business-card exchanges with honest peer conversations that actually stay with you.',
    detail: 'Curated cohorts where curiosity matters more than credentials.',
    accentColor: '#375CFF',
  },
  {
    id: 'peer-sanctuaries',
    index: '02',
    label: 'Peer-Led Sanctuaries',
    headline: 'A low-judgment room to lose stage anxiety for good.',
    body: 'Confidence does not come from passive webinars. Inside small peer groups, weekend debates, and structured fluency labs, students and early-career professionals practice articulating sharp ideas until executive presence becomes second nature.',
    detail: 'Structured feedback loops built around encouragement and clarity.',
    accentColor: '#C7F36B',
  },
  {
    id: 'campus-to-industry',
    index: '03',
    label: 'Campus to Industry Bridge',
    headline: 'Turning academic potential into applied leadership.',
    body: 'Textbooks rarely teach how to frame ambiguous strategy problems, run a room, or narrate your own career growth. Through national case challenges, university immersions, and personal branding studios, InteractUp closes the gap between lecture halls and leadership.',
    detail: 'Experiential learning tracks across campuses, B-schools, and early-career cohorts.',
    accentColor: '#FF8066',
  },
];

export type InitiativeFilterCategory =
  | 'All'
  | 'Peer Circles'
  | 'Public Speaking'
  | 'Strategy & Cases'
  | 'Career & Branding';

export interface Initiative {
  id: string;
  index: string;
  filterKey: Exclude<InitiativeFilterCategory, 'All'>;
  category: string;
  title: string;
  subtitle: string;
  description: string;
  format: string;
  cadence: string;
  idealFor: string;
  outcomes: string[];
  relatedSectionId: string;
  relatedSectionLabel: string;
  image?: string;
  imageAlt?: string;
  accent: 'electric' | 'lime' | 'coral' | 'navy';
}

export const INITIATIVES: Initiative[] = [
  {
    id: 'connect-circles',
    index: '01',
    filterKey: 'Peer Circles',
    category: 'Peer Wellness & Authentic Networking',
    title: 'Connect Circles',
    subtitle: 'Intimate 10–12 member peer rings built for candor, reflection, and lifelong belonging.',
    description:
      'Step away from noisy auditoriums into tightly curated groups of 10 to 12 peers. Each circle meets around guided prompts covering career crossroads, creative blocks, emotional resilience, and personal ambition—creating trust without transactional agendas.',
    format: 'Small-Group Curated Circles (10–12 Peers)',
    cadence: 'Bi-weekly Guided Sessions',
    idealFor: 'Students, MBA/CA aspirants, and young professionals craving genuine community',
    outcomes: [
      'Sustained peer accountability across campuses and cities',
      'Safe, moderated space for emotional clarity and honest conversation',
      'Cross-disciplinary friendships beyond your immediate college bubble',
    ],
    relatedSectionId: 'find-your-circle',
    relatedSectionLabel: 'Match Your Circle',
    image: ASSETS.indianYouthLeadership,
    imageAlt: 'Three young Indian university leaders collaborating energetically over sketches in a sunlit studio courtyard',
    accent: 'electric',
  },
  {
    id: 'speaking-sanctuaries',
    index: '02',
    filterKey: 'Public Speaking',
    category: 'Public Speaking & Fluency',
    title: 'Speaking Sanctuaries',
    subtitle: 'Structured speaking cohorts and weekend debates engineered to dismantle stage fear.',
    description:
      'Designed as a judgment-free laboratory for voice, pacing, and persuasive structure. Members move from impromptu 90-second prompts to live weekend debates and panel moderation—backed by actionable peer and mentor feedback.',
    format: 'Live Speaking Cohorts & Weekend Debates',
    cadence: 'Weekly Practice Arenas',
    idealFor: 'Anyone who freezes during interviews, presentations, or group discussions',
    outcomes: [
      'Structured storytelling frameworks for impromptu and prepared talks',
      'Measurable reduction in stage anxiety through progressive live reps',
      'Verifiable participation certificates upon cohort completion',
    ],
    relatedSectionId: 'events',
    relatedSectionLabel: 'See Speaking Arenas',
    image: ASSETS.indianYouthSpeaking,
    imageAlt: 'A charismatic young Indian student leader addressing an attentive circle of peers in an evening architectural amphitheater',
    accent: 'coral',
  },
  {
    id: 'strat-x-labs',
    index: '03',
    filterKey: 'Strategy & Cases',
    category: 'Strategy & Experiential Learning',
    title: 'STRAT-X & Case Challenges',
    subtitle: 'Pan-India strategic competitions and live problem-solving sprints bridging campus and industry.',
    description:
      'Put structured thinking under pressure. Through national-level case challenges like STRAT-X and university immersion sprints hosted across community platforms including Unstop, multidisciplinary teams dissect real organizational puzzles and pitch crisp recommendations.',
    format: 'National Case Sprints & Team Immersions',
    cadence: 'Seasonal Flagship Editions',
    idealFor: 'Analytical thinkers, aspiring consultants, product builders, and B-school teams',
    outcomes: [
      'Hands-on practice structuring ambiguous business and social strategy decks',
      'Live Q&A defense in front of experienced evaluators and peers',
      'Portfolio-ready case documentation and competition credentials',
    ],
    relatedSectionId: 'opportunities',
    relatedSectionLabel: 'Explore Case Tracks',
    image: ASSETS.indianYouthInnovation,
    imageAlt: 'Diverse young Indian strategists and student innovators collaborating over strategy charts and laptops in a sunlit loft',
    accent: 'lime',
  },
  {
    id: 'career-branding-studio',
    index: '04',
    filterKey: 'Career & Branding',
    category: 'LinkedIn & Personal Positioning',
    title: 'Career & Branding Labs',
    subtitle: 'Translating your real workshops, debates, and wins into credible professional presence.',
    description:
      'Doing meaningful work is only half the equation; articulating it clearly opens doors. Our personal branding labs help students document their upskilling streaks, speaking breakthroughs, and competition learnings on LinkedIn without sounding generic or performative.',
    format: 'Interactive Workshops & Portfolio Critiques',
    cadence: 'Monthly Studio Drops',
    idealFor: 'Early-career builders, interns, and student leaders preparing for placements',
    outcomes: [
      'Clear narrative architecture for LinkedIn profiles and reflection posts',
      'Peer-reviewed resume and portfolio positioning sessions',
      'Practical frameworks to convert community involvement into career conversations',
    ],
    relatedSectionId: 'portfolio-builder',
    relatedSectionLabel: 'Open Portfolio Builder',
    image: ASSETS.speakingLab,
    imageAlt: 'Young speaker presenting structured portfolio ideas inside a modern sunlit university hall',
    accent: 'navy',
  },
];

export type EventCategory = 'All' | 'Speaking' | 'Networking' | 'Strategy' | 'Workshop';
export type EventFormat = 'All' | 'Live Online' | 'Campus Chapter';
export type EventTimeline = 'upcoming' | 'past';

export interface CommunityEvent {
  id: string;
  title: string;
  timeline: EventTimeline;
  category: Exclude<EventCategory, 'All'>;
  format: Exclude<EventFormat, 'All'>;
  seasonLabel: string;
  calendarDayHint: string;
  duration: string;
  cohortSize: string;
  location: string;
  summary: string;
  agenda: string[];
  takeaway: string;
  featured?: boolean;
  image?: string;
  archiveNote?: string;
}

export const SAMPLE_EVENTS: CommunityEvent[] = [
  {
    id: 'evt-stratx-edition',
    title: 'STRAT-X National Strategy Case Sprint',
    timeline: 'upcoming',
    category: 'Strategy',
    format: 'Live Online',
    seasonLabel: 'Upcoming Format · Weekend Sprint',
    calendarDayHint: 'Seasonal Flagship · Fri–Sun',
    duration: '48 Hours + Live Pitch Finale',
    cohortSize: 'Teams of 2–4',
    location: 'Online via InteractUp & Unstop Portal',
    summary:
      'Dissect a real-world youth ecosystem strategy brief, craft a crisp 6-slide executive deck, and defend your logic in a live Q&A room.',
    agenda: [
      'Brief release & problem-scoping clinic',
      '24-hour structured deck sprint with mentor office hours',
      'Top-team live presentation and peer Q&A showcase',
    ],
    takeaway: 'Portfolio-ready strategy deck, structured judge critique, and verified certificate of participation.',
    featured: true,
    image: ASSETS.strategySprint,
  },
  {
    id: 'evt-open-mic-fluency',
    title: 'Weekend Fluency Arena: Impromptu & Debate Night',
    timeline: 'upcoming',
    category: 'Speaking',
    format: 'Live Online',
    seasonLabel: 'Weekly Recurring · Saturday Evening',
    calendarDayHint: 'Saturdays · 90 Min Floor',
    duration: '90 Minutes',
    cohortSize: '20 Active Speakers',
    location: 'Interactive Live Room',
    summary:
      'High-energy 2-minute impromptu prompts followed by structured parliamentary-style rebuttal rounds designed to build composure under time limits.',
    agenda: [
      'Warm-up vocal grounding & pacing drill',
      'Rapid-fire 90-second perspective prompts',
      'Constructive peer rubric debrief',
    ],
    takeaway: 'Concrete vocal pacing notes and one recorded reflection takeaway to track improvement.',
  },
  {
    id: 'evt-connect-circle-intake',
    title: 'Connect Circle Open Room: Beyond Small Talk',
    timeline: 'upcoming',
    category: 'Networking',
    format: 'Campus Chapter',
    seasonLabel: 'Bi-Weekly Intake · Curated Seatings',
    calendarDayHint: 'Bi-Weekly · Thu / Sat',
    duration: '75 Minutes',
    cohortSize: 'Strictly 10–12 Members',
    location: 'Partner Campus Chapters & Hybrid Rooms',
    summary:
      'Experience InteractUp’s signature peer circle format—zero elevator pitches, zero awkward networking scripts, only thoughtful guided conversation.',
    agenda: [
      'Intentional check-in round without titles or resumes',
      'Two deep-dive reflection prompts on current crossroads',
      'Opt-in peer accountability pairing for the month ahead',
    ],
    takeaway: 'Meaningful peer relationships and priority placement into a recurring monthly Connect Circle.',
  },
  {
    id: 'evt-linkedin-story-lab',
    title: 'LinkedIn Portfolio Clinic: Write Without Clichés',
    timeline: 'upcoming',
    category: 'Workshop',
    format: 'Live Online',
    seasonLabel: 'Bi-Weekly Studio · Sunday Morning',
    calendarDayHint: 'Sundays · 60 Min Clinic',
    duration: '60 Minutes',
    cohortSize: 'Open Studio Cohort',
    location: 'InteractUp Live Studio',
    summary:
      'A hands-on editing clinic where members bring one real milestone and leave with a sharp, honest LinkedIn post and updated headline.',
    agenda: [
      'Anatomy of credible student storytelling vs. generic humblebrags',
      'Live tear-down and rewrite of 3 member drafts',
      '15-minute quiet sprint to publish your own milestone',
    ],
    takeaway: 'A publication-ready LinkedIn post and reusable self-editing checklist.',
  },
  {
    id: 'evt-campus-moderator-jam',
    title: 'Campus Immersion: Hosting High-Trust Student Rooms',
    timeline: 'upcoming',
    category: 'Networking',
    format: 'Campus Chapter',
    seasonLabel: 'Seasonal Chapter Lab',
    calendarDayHint: 'Monthly · Chapter Hosts',
    duration: '2 Hours',
    cohortSize: '25 Chapter Leads',
    location: 'University Partner Hubs',
    summary:
      'Practical facilitation training for student organizers looking to bring interactive speaking labs and Connect Circles to their own college campus.',
    agenda: [
      'Designing room dynamics that draw out quiet voices',
      'Running time-boxed peer feedback safely',
      'Playbook for launching a local InteractUp chapter',
    ],
    takeaway: 'Complete facilitation run-sheet and eligibility for Campus Lead onboarding.',
  },
  // Past Editions Archive (Authentic Recurring Format Recaps — Zero Fabricated Dates/Metrics)
  {
    id: 'evt-archive-stratx-recap',
    title: 'STRAT-X Case Edition — Format Archive & Finalist Debrief',
    timeline: 'past',
    category: 'Strategy',
    format: 'Live Online',
    seasonLabel: 'Past Edition Format · Archive Recap',
    calendarDayHint: 'Previous Seasonal Sprint',
    duration: '48-Hour Case Cycle',
    cohortSize: 'Cross-Campus Squads',
    location: 'Hosted via InteractUp & Unstop',
    summary:
      'An editorial look at how cross-college squads tackled ambiguous youth-strategy cases, stripped slide clutter to core hypotheses, and fielded rapid reviewer Q&A.',
    agenda: [
      'Structured issue-tree scoping under tight weekend deadlines',
      'Peer office hours focused on trimming deck bloat',
      'Live finalist defense with direct structural commentary',
    ],
    takeaway: 'Documented deck synthesis principles now used in upcoming STRAT-X preparation clinics.',
    featured: true,
    image: ASSETS.indianYouthInnovation,
    archiveNote: 'Illustrative format recap reflecting InteractUp’s recurring STRAT-X structure. Live edition dates are announced via interactup.in and Unstop.',
  },
  {
    id: 'evt-archive-sanctuary-showcase',
    title: 'Evening Speaking Sanctuary — Impromptu & Rebuttal Archive',
    timeline: 'past',
    category: 'Speaking',
    format: 'Campus Chapter',
    seasonLabel: 'Past Edition Format · Archive Recap',
    calendarDayHint: 'Recurring Sanctuary Series',
    duration: '90-Minute Live Floor',
    cohortSize: 'Intimate Speaking Ring',
    location: 'Campus Amphitheaters & Hybrid Rooms',
    summary:
      'Highlights from our signature low-judgment speaking evenings where first-time speakers traded memorized scripts for calm, structured 90-second arguments.',
    agenda: [
      'Opening vocal grounding and two-second pause technique',
      'Unscripted motion rounds on technology, leadership, and campus life',
      'Warm peer rubric notes centered on clarity and cadence',
    ],
    takeaway: 'Proven warm-up drills and rubric templates carried forward into every Saturday Fluency Arena.',
    image: ASSETS.indianYouthSpeaking,
    archiveNote: 'Illustrative archive recap of InteractUp’s recurring Speaking Sanctuaries.',
  },
  {
    id: 'evt-archive-circle-exchange',
    title: 'Connect Circle Cross-Campus Exchange — Host Playbook Archive',
    timeline: 'past',
    category: 'Networking',
    format: 'Campus Chapter',
    seasonLabel: 'Past Edition Format · Archive Recap',
    calendarDayHint: 'Curated 10–12 Peer Rings',
    duration: '75-Minute Guided Circle',
    cohortSize: '10–12 Members / Room',
    location: 'Inter-University Hybrid Circles',
    summary:
      'How small-group peer circles replaced awkward networking mixers with candid conversations on career pivots, burnout, and building honest accountability.',
    agenda: [
      'Title-free introductions focused on curiosity over credentials',
      'Facilitated prompt arc designed for balanced air-time',
      'Opt-in monthly peer check-in pairings',
    ],
    takeaway: 'Refined circle facilitation playbook powering new Connect Circle cohorts across India.',
    image: ASSETS.connectCircle,
    archiveNote: 'Illustrative archive recap of InteractUp’s recurring Connect Circle format.',
  },
];

export const RECURRING_CALENDAR_CADENCE = [
  {
    dayCode: 'THU',
    title: 'Connect Circle Seatings',
    detail: '10–12 peer guided dialogue (Bi-weekly)',
    eventId: 'evt-connect-circle-intake',
    accent: '#375CFF',
  },
  {
    dayCode: 'SAT',
    title: 'Weekend Fluency Arena',
    detail: '90-min impromptu & live debate floor',
    eventId: 'evt-open-mic-fluency',
    accent: '#FF8066',
  },
  {
    dayCode: 'SUN',
    title: 'LinkedIn Portfolio Clinic',
    detail: '60-min live peer critique & publishing',
    eventId: 'evt-linkedin-story-lab',
    accent: '#C7F36B',
  },
  {
    dayCode: 'SEASONAL',
    title: 'STRAT-X National Sprints',
    detail: '48-hour cross-campus case challenges',
    eventId: 'evt-stratx-edition',
    accent: '#0B1220',
  },
] as const;

export type OpportunityCategory =
  | 'All'
  | 'Internships'
  | 'Hackathons'
  | 'Scholarships'
  | 'Competitions'
  | 'Volunteering';

export type OpportunityCycle = 'All' | 'Rolling Intake' | 'Cohort / Seasonal';

export interface Opportunity {
  id: string;
  title: string;
  category: Exclude<OpportunityCategory, 'All'>;
  commitment: string;
  mode: string;
  trackLabel: string;
  deadlineLabel: string;
  cycleType: Exclude<OpportunityCycle, 'All'>;
  applicationUrl: string;
  applicationPortalLabel: string;
  interestTags: string[];
  requiredSkills: string[];
  goalTags: string[];
  isDemoListing?: boolean;
  summary: string;
  responsibilities: string[];
  eligibility: string;
  benefits: string[];
}

export const OPPORTUNITIES: Opportunity[] = [
  {
    id: 'opp-stratx-challenge',
    title: 'STRAT-X National Strategy Case Competition',
    category: 'Competitions',
    commitment: 'Weekend Sprint · Team of 2–4',
    mode: 'Online · Pan-India via Unstop',
    trackLabel: 'Flagship InteractUp Track',
    deadlineLabel: 'Seasonal Unstop Drop · Open',
    cycleType: 'Cohort / Seasonal',
    applicationUrl: VERIFIED_CONTACT.unstopUrl,
    applicationPortalLabel: 'View on Unstop',
    interestTags: ['strategy', 'startups', 'speaking'],
    requiredSkills: ['research', 'pitching', 'writing'],
    goalTags: ['competitions', 'internships'],
    summary:
      'Form a cross-campus squad to tackle structured business and social-impact cases, sharpen slide synthesis, and defend recommendations live.',
    responsibilities: [
      'Analyze the official challenge dossier within a tight 48-hour sprint window',
      'Synthesize actionable recommendations backed by clear assumptions',
      'Present and defend your strategy during the live finalist Q&A showcase',
    ],
    eligibility: 'Open to college students and early-career builders across all disciplines in India.',
    benefits: [
      'Structured judge feedback on problem framing and delivery',
      'Verifiable participation and merit credentials for resumes & LinkedIn',
      'Direct peer network with top student strategists across India',
    ],
  },
  {
    id: 'opp-youth-product-internship',
    title: 'Community Growth & Product Ops Internship',
    category: 'Internships',
    commitment: '10–12 hrs / week · 8-Week Term',
    mode: 'Remote · Flexible Campus Schedule',
    trackLabel: 'Demo Internship Listing',
    deadlineLabel: 'Rolling Monthly Review · Demo',
    cycleType: 'Rolling Intake',
    applicationUrl: VERIFIED_CONTACT.websiteUrl,
    applicationPortalLabel: 'Apply via interactup.in',
    interestTags: ['startups', 'strategy', 'design'],
    requiredSkills: ['research', 'writing', 'organizing'],
    goalTags: ['internships', 'impact'],
    isDemoListing: true,
    summary:
      'Hands-on student internship building cohort onboarding workflows, analyzing campus participation funnels, and launching new digital community rituals.',
    responsibilities: [
      'Map member onboarding journeys across campus chapters and live rooms',
      'Run weekly feedback loops with student hosts to remove friction',
      'Co-author clear weekly community updates and launch briefs',
    ],
    eligibility: 'Undergraduate or postgraduate students with curiosity for product thinking and community building.',
    benefits: [
      'Mentorship from student founders and community operators',
      'Documented product & growth case study for your portfolio',
      'Verified internship completion letter & recommendation eligibility',
    ],
  },
  {
    id: 'opp-civic-impact-hackathon',
    title: 'Youth Civic & Campus Innovation Hackathon',
    category: 'Hackathons',
    commitment: '36-Hour Build Sprint · Teams of 2–4',
    mode: 'Online + Live Demo Day',
    trackLabel: 'Demo Hackathon Listing',
    deadlineLabel: 'Next Seasonal Build Sprint · Demo',
    cycleType: 'Cohort / Seasonal',
    applicationUrl: VERIFIED_CONTACT.unstopUrl,
    applicationPortalLabel: 'Explore on Unstop',
    interestTags: ['tech', 'startups', 'social-impact', 'design'],
    requiredSkills: ['coding', 'design-ux', 'pitching'],
    goalTags: ['competitions', 'internships'],
    isDemoListing: true,
    summary:
      'Design and ship working web prototypes solving real student mental wellness, peer mentorship, or campus accessibility challenges in 36 hours.',
    responsibilities: [
      'Scope a clear student-facing problem with rapid peer user interviews',
      'Build a functional interactive prototype with clean UX and pitch deck',
      'Demo live in a 4-minute product walkthrough before peer & mentor reviewers',
    ],
    eligibility: 'Developers, designers, and problem-solvers from any college or discipline.',
    benefits: [
      'Live architectural and UX feedback during build office hours',
      'Featured showcase inside InteractUp Studio portfolio gallery',
      'Cross-campus teammates across engineering, design, and strategy',
    ],
  },
  {
    id: 'opp-leadership-scholarship',
    title: 'Emerging Youth Builder Fellowship & Learning Grant',
    category: 'Scholarships',
    commitment: '12-Week Guided Track · Merit & Need',
    mode: 'Remote Mentorship + Fee Waivers',
    trackLabel: 'Demo Scholarship Listing',
    deadlineLabel: 'Cohort Application Window · Demo',
    cycleType: 'Cohort / Seasonal',
    applicationUrl: VERIFIED_CONTACT.websiteUrl,
    applicationPortalLabel: 'Check Portal Criteria',
    interestTags: ['speaking', 'social-impact', 'strategy'],
    requiredSkills: ['writing', 'organizing', 'pitching'],
    goalTags: ['impact', 'voice'],
    isDemoListing: true,
    summary:
      'Illustrative fellowship pathway supporting high-potential first-generation college students with cohort access, speaking mentorship, and curated exam/skill resources.',
    responsibilities: [
      'Participate actively in bi-weekly peer learning circles and speaking arenas',
      'Document two milestone reflections to share learnings with incoming peers',
      'Complete one applied campus or community initiative during the term',
    ],
    eligibility: 'Merit-and-commitment focused undergraduate or postgraduate learners across Tier-1, Tier-2, and Tier-3 campuses.',
    benefits: [
      'Full access to speaking labs, strategy prep clinics, and peer coaching',
      'Structured scholarship & fellowship application critique circles',
      'Long-term peer accountability network across Indian universities',
    ],
  },
  {
    id: 'opp-campus-catalyst',
    title: 'Campus Chapter Catalyst & Circle Volunteer',
    category: 'Volunteering',
    commitment: '3–4 hrs / week · Semester Term',
    mode: 'Hybrid · Your Campus + National Sync',
    trackLabel: 'InteractUp Youth NGO Role',
    deadlineLabel: 'Rolling Semester Intake · Open',
    cycleType: 'Rolling Intake',
    applicationUrl: VERIFIED_CONTACT.websiteUrl,
    applicationPortalLabel: 'Apply via interactup.in',
    interestTags: ['social-impact', 'speaking', 'design'],
    requiredSkills: ['organizing', 'pitching'],
    goalTags: ['impact', 'voice'],
    summary:
      'Volunteer with InteractUp’s youth NGO core to host 10–12 member Connect Circles, weekend speaking sanctuaries, and cross-campus peer exchanges.',
    responsibilities: [
      'Co-facilitate bi-weekly Connect Circles for 10–12 students with care and warmth',
      'Coordinate local campus participation in national challenges like STRAT-X',
      'Ensure safe, balanced speaking time for quieter first-time participants',
    ],
    eligibility: 'Empathetic students and early-career builders who care about inclusive peer spaces.',
    benefits: [
      'Facilitation playbook & direct mentoring from national organizers',
      'Verified NGO leadership & volunteering certificate',
      'Deep inter-university network of youth leaders across India',
    ],
  },
  {
    id: 'opp-speaking-fellow',
    title: 'Fluency & Debate Peer Facilitator',
    category: 'Volunteering',
    commitment: '2–3 hrs / week · 8-Week Cohort',
    mode: 'Remote Live Speaking Rooms',
    trackLabel: 'InteractUp Speaking Track',
    deadlineLabel: 'Next Cohort Cycle · Open',
    cycleType: 'Cohort / Seasonal',
    applicationUrl: VERIFIED_CONTACT.whatsappHref,
    applicationPortalLabel: 'Coordinate via WhatsApp',
    interestTags: ['speaking', 'social-impact'],
    requiredSkills: ['pitching', 'organizing'],
    goalTags: ['voice', 'impact'],
    summary:
      'Volunteer as a peer moderator guiding Saturday Fluency Arenas, timed impromptu drills, and constructive rubric debriefs for newer speakers.',
    responsibilities: [
      'Moderate weekly 90-minute live fluency and debate rooms',
      'Deliver specific, encouraging structural feedback to participants',
      'Help curate timely discussion motions across business, tech, and society',
    ],
    eligibility: 'Prior speaking or debate enthusiasm—empathy and listening count more than trophies.',
    benefits: [
      'Sharpens executive moderation and coaching poise',
      'Featured spotlight inside InteractUp community channels',
      'Verified peer facilitator credential',
    ],
  },
  {
    id: 'opp-editorial-design-intern',
    title: 'Editorial Design & Storytelling Internship',
    category: 'Internships',
    commitment: '6–8 hrs / week · Project Track',
    mode: 'Remote Creative Studio',
    trackLabel: 'Demo Internship Listing',
    deadlineLabel: 'Rolling Portfolio Review · Demo',
    cycleType: 'Rolling Intake',
    applicationUrl: VERIFIED_CONTACT.websiteUrl,
    applicationPortalLabel: 'Submit Portfolio via Portal',
    interestTags: ['design', 'speaking', 'startups'],
    requiredSkills: ['design-ux', 'writing', 'research'],
    goalTags: ['internships', 'voice'],
    isDemoListing: true,
    summary:
      'Craft visual prompt decks, editorial recaps, and LinkedIn storytelling frameworks alongside InteractUp’s creative and community design core.',
    responsibilities: [
      'Interview cohort members to craft authentic, human spotlight stories',
      'Design clean Swiss editorial prompt decks for weekly student rooms',
      'Co-curate visual case recaps for InteractUp Studio showcases',
    ],
    eligibility: 'Student writers, visual designers, video storytellers, or editors with craft obsession.',
    benefits: [
      'Published creative pieces credited directly to your portfolio',
      'Real-world design & editorial review cycles with peers',
      'Verified studio internship documentation',
    ],
  },
];

export interface InterestCommunity {
  id: string;
  code: string;
  name: string;
  focusTag: string;
  interestTags: string[];
  cadence: string;
  roomFormat: string;
  accent: string;
  description: string;
  topics: string[];
}

export const INTEREST_COMMUNITIES: InterestCommunity[] = [
  {
    id: 'comm-speaking',
    code: 'CIR-01',
    name: 'Voice & Executive Fluency Ring',
    focusTag: 'Public Speaking',
    interestTags: ['speaking', 'design'],
    cadence: 'Saturdays · 90 Min',
    roomFormat: '10–20 Active Speakers',
    accent: '#FF8066',
    description:
      'A low-judgment arena for students trading stage fright for crisp impromptu arguments, calm vocal pacing, and persuasive storytelling.',
    topics: ['Impromptu 90s Drills', 'Parliamentary Rebuttals', 'Interview Composure'],
  },
  {
    id: 'comm-strategy',
    code: 'CIR-02',
    name: 'STRAT-X Strategy & Case Guild',
    focusTag: 'Strategy & Cases',
    interestTags: ['strategy', 'startups'],
    cadence: 'Bi-Weekly + Sprints',
    roomFormat: 'Cross-Campus Squads',
    accent: '#375CFF',
    description:
      'Analytical builders dissecting business, climate, and social-impact cases—practicing issue trees, clean slide synthesis, and live Q&A defense.',
    topics: ['Issue Tree Framing', '6-Slide Decks', 'Unstop Case Prep'],
  },
  {
    id: 'comm-builders',
    code: 'CIR-03',
    name: 'Youth Tech & Hackathon Collective',
    focusTag: 'Tech & Product',
    interestTags: ['tech', 'startups', 'design'],
    cadence: 'Weekend Build Jams',
    roomFormat: 'Demo-First Pods',
    accent: '#C7F36B',
    description:
      'Student developers, product thinkers, and designers teaming up across Indian colleges to ship real prototypes instead of solo side projects.',
    topics: ['36-Hr Build Sprints', 'UX Tear-Downs', 'Ship-and-Demo Nights'],
  },
  {
    id: 'comm-wellness',
    code: 'CIR-04',
    name: 'Connect Circle Candor & Impact Core',
    focusTag: 'Peer Circles & NGO',
    interestTags: ['social-impact', 'speaking'],
    cadence: 'Bi-Weekly · Thu/Sat',
    roomFormat: 'Strictly 10–12 Peers',
    accent: '#F6F4EF',
    description:
      'InteractUp’s flagship title-free peer circles exploring career crossroads, academic burnout, volunteering, and authentic cross-campus friendships.',
    topics: ['Zero-Pitch Check-Ins', 'Campus Chapters', 'Peer Accountability'],
  },
];

export interface SampleStudentProfile {
  id: string;
  initials: string;
  name: string;
  campusLabel: string;
  focusRole: string;
  circleName: string;
  skills: string[];
  interestTags: string[];
  currentBuild: string;
  accent: string;
}

export const SAMPLE_STUDENT_PROFILES: SampleStudentProfile[] = [
  {
    id: 'prof-1',
    initials: 'RK',
    name: 'Riya Kulkarni',
    campusLabel: 'Demo Profile · Economics Undergrad, Pune',
    focusRole: 'STRAT-X Finalist Track & Circle Regular',
    circleName: 'STRAT-X Strategy & Case Guild',
    skills: ['Problem Framing', 'Slide Synthesis', 'Public Speaking'],
    interestTags: ['strategy', 'speaking', 'startups'],
    currentBuild: 'Co-authoring a 6-slide campus micro-mobility strategy deck for the next Unstop sprint.',
    accent: '#C7F36B',
  },
  {
    id: 'prof-2',
    initials: 'AM',
    name: 'Arjun Menon',
    campusLabel: 'Demo Profile · Computer Science, Bengaluru',
    focusRole: 'Hackathon Builder & Fluency Speaker',
    circleName: 'Youth Tech & Hackathon Collective',
    skills: ['React & UI', 'Rapid Prototyping', 'Live Pitching'],
    interestTags: ['tech', 'startups', 'design'],
    currentBuild: 'Shipping a student study-circle scheduler and practicing 2-minute live product demos.',
    accent: '#375CFF',
  },
  {
    id: 'prof-3',
    initials: 'NS',
    name: 'Nandini Sen',
    campusLabel: 'Demo Profile · MBA Aspirant, Kolkata',
    focusRole: 'Peer Speaking Moderator',
    circleName: 'Voice & Executive Fluency Ring',
    skills: ['Debate Moderation', 'Peer Rubrics', 'LinkedIn Storytelling'],
    interestTags: ['speaking', 'social-impact'],
    currentBuild: 'Hosting Saturday 90-second impromptu floors for first-year students conquering mic anxiety.',
    accent: '#FF8066',
  },
  {
    id: 'prof-4',
    initials: 'DP',
    name: 'Devansh Patel',
    campusLabel: 'Demo Profile · Design & Policy, Ahmedabad',
    focusRole: 'Connect Circle Host & Editorial Lab',
    circleName: 'Connect Circle Candor & Impact Core',
    skills: ['Visual Design', 'Facilitation', 'Community Strategy'],
    interestTags: ['design', 'social-impact', 'strategy'],
    currentBuild: 'Designing a 24-card conversation prompt deck for offline university Connect Circles.',
    accent: '#C7F36B',
  },
];

export type StudioCategory =
  | 'All'
  | 'Strategy Decks'
  | 'Speaking Breakthroughs'
  | 'Community Stories'
  | 'Creative Labs';

export interface StudioArtifact {
  id: string;
  code: string;
  category: Exclude<StudioCategory, 'All'>;
  title: string;
  creatorRole: string;
  trackName: string;
  summary: string;
  challenge: string;
  process: string[];
  deliverable: string;
  pullQuote?: string;
  image: string;
  imageAlt: string;
  accent: string;
  featured?: boolean;
}

export const STUDIO_SHOWCASE_ITEMS: StudioArtifact[] = [
  {
    id: 'studio-stratx-deck',
    code: 'ST-01',
    category: 'Strategy Decks',
    title: 'Campus-to-Climate Micro-Mobility Strategy Dossier',
    creatorRole: 'Illustrative Student Squad · STRAT-X Track',
    trackName: 'STRAT-X & Case Challenges',
    summary:
      'A 6-slide executive synthesis built in 48 hours—turning an open-ended campus sustainability puzzle into a crisp unit-economics roadmap defended live.',
    challenge:
      'Most first-time case teams submit 20 slides of unfocused research. The squad challenged themselves to distill their entire recommendation into six decision-ready frames.',
    process: [
      'Mapped three competing root hypotheses using an issue tree during Hour 0–6',
      'Cut 60% of secondary charts after peer office hours critique',
      'Rehearsed a 5-minute timed Q&A defense with cross-campus teammates',
    ],
    deliverable: '6-Slide Executive Strategy Deck + Annotated Reviewer Q&A Notes',
    image: ASSETS.indianYouthInnovation,
    imageAlt: 'Young Indian student strategists collaborating over printed strategy charts and laptops in a bright workspace',
    accent: '#C7F36B',
    featured: true,
  },
  {
    id: 'studio-voice-arc',
    code: 'ST-02',
    category: 'Speaking Breakthroughs',
    title: 'From Muted Listener to Weekend Debate Anchor',
    creatorRole: 'Illustrative Member Arc · Speaking Sanctuaries',
    trackName: 'Speaking Sanctuaries',
    summary:
      'Documenting an 8-week speaking progression—moving from avoiding college group discussions to moderating a live 20-speaker weekend rebuttal room.',
    challenge:
      'Overcoming rapid speech and mid-sentence freezing whenever asked an unscripted question in front of unfamiliar peers.',
    process: [
      'Practiced the two-second pause rule across six Saturday Fluency Arenas',
      'Used structured 3-point framing (Claim → Concrete Example → Closing Line)',
      'Graduated to co-moderating an open debate evening for incoming freshmen',
    ],
    deliverable: 'Weekly Speaking Pacing Log + Moderation Run-Sheet',
    pullQuote:
      '“The first night I barely finished 45 seconds. Six Saturdays later, I was holding the room and helping nervous first-timers take the mic.”',
    image: ASSETS.storyStage,
    imageAlt: 'Poised young South Asian speaker holding a microphone on an intimate modern stage',
    accent: '#FF8066',
  },
  {
    id: 'studio-circle-zine',
    code: 'ST-03',
    category: 'Creative Labs',
    title: 'Beyond Small Talk: 24-Prompt Circle Conversation Deck',
    creatorRole: 'Illustrative Editorial Lab · Community Design',
    trackName: 'Connect Circles',
    summary:
      'A student-designed visual prompt kit crafted inside InteractUp’s creative studio to help campus hosts skip surface-level icebreakers within five minutes.',
    challenge:
      'New student circles often stall on repetitive "what is your major" chatter instead of reaching honest peer reflection.',
    process: [
      'Collected real questions students wished someone asked them during exam & placement seasons',
      'Sequenced prompts into three gentle layers: Grounding, Crossroads, and Next Move',
      'Formatted as printable monochrome Swiss prompt cards for offline chapters',
    ],
    deliverable: '24-Card Facilitation Prompt Deck & Campus Host Guide',
    image: ASSETS.indianYouthLeadership,
    imageAlt: 'Three young Indian university leaders collaborating energetically over printed creative layouts',
    accent: '#375CFF',
  },
  {
    id: 'studio-portfolio-story',
    code: 'ST-04',
    category: 'Community Stories',
    title: 'Writing Honest Learning Streaks Without LinkedIn Clichés',
    creatorRole: 'Illustrative Member Case · Career & Branding Labs',
    trackName: 'Career & Branding Labs',
    summary:
      'How an early-career builder replaced generic certificate announcements with candid reflection essays documenting real debates, mistakes, and peer feedback.',
    challenge:
      'Translating active community participation into credible career conversations without sounding formulaic or performative.',
    process: [
      'Audited generic achievement templates during Sunday LinkedIn Portfolio Clinics',
      'Rewrote four workshop milestones around specific frameworks learned and peers credited',
      'Paired each post with visual work-in-progress artifacts from case sprints',
    ],
    deliverable: '4-Part Authentic Portfolio Essay Series & Profile Narrative System',
    image: ASSETS.heroEditorial,
    imageAlt: 'Diverse group of young Indian students conversing thoughtfully around a bright studio table',
    accent: '#C7F36B',
  },
];

export interface CircleOption {
  id: string;
  label: string;
  sublabel: string;
}

export const MATCHER_INTERESTS: CircleOption[] = [
  { id: 'speaking', label: 'Public Speaking & Debates', sublabel: 'Voice, presence, impromptu clarity' },
  { id: 'strategy', label: 'Strategy & Case Solving', sublabel: 'Structured thinking & national sprints' },
  { id: 'wellness', label: 'Authentic Peer Circles', sublabel: 'High-trust conversations & wellness' },
  { id: 'branding', label: 'LinkedIn & Career Story', sublabel: 'Articulating milestones with craft' },
  { id: 'leadership', label: 'Campus Leadership', sublabel: 'Hosting rooms & rallying peers' },
];

export const MATCHER_GOALS: CircleOption[] = [
  { id: 'stage-confidence', label: 'Overcome stage & interview anxiety', sublabel: 'Speak clearly without freezing' },
  { id: 'real-network', label: 'Build genuine non-transactional peers', sublabel: 'Find thoughtful circles beyond college' },
  { id: 'win-cases', label: 'Sharpen strategy & win case sprints', sublabel: 'Test ideas under real time pressure' },
  { id: 'career-presence', label: 'Stand out authentically on LinkedIn', sublabel: 'Turn learning streaks into opportunities' },
];

export const MATCHER_FORMATS: CircleOption[] = [
  { id: 'intimate-circle', label: 'Intimate Circles (10–12 Peers)', sublabel: 'Warm, structured small-group dialogue' },
  { id: 'live-stage', label: 'Live Stage & Weekend Arenas', sublabel: 'Timed speaking prompts & constructive feedback' },
  { id: 'team-sprint', label: 'Weekend Team Sprints', sublabel: 'Collaborative problem-solving & live pitching' },
  { id: 'studio-clinic', label: 'Hands-On Portfolio Clinics', sublabel: 'Peer critiques & practical output' },
];

export interface SkillMilestone {
  id: string;
  title: string;
  phase: string;
  description: string;
  xp: number;
  badgeTitle: string;
  badgeCode: string;
  defaultCompleted: boolean;
}

export interface SkillTrackDemo {
  id: string;
  name: string;
  personaLabel: string;
  summary: string;
  accentColor: string;
  milestones: SkillMilestone[];
}

export const SKILL_JOURNEY_TRACKS: SkillTrackDemo[] = [
  {
    id: 'fluency-track',
    name: 'Public Speaking & Presence',
    personaLabel: 'Sample Learner · Fluency Cohort',
    summary: 'Progression from overcoming initial microphone hesitation to moderating a live weekend debate.',
    accentColor: '#375CFF',
    milestones: [
      {
        id: 'm-f1',
        title: 'First 90-Second Impromptu Floor',
        phase: 'Stage 01',
        description: 'Deliver an unscripted 90-second perspective inside a peer Speaking Sanctuary.',
        xp: 120,
        badgeTitle: 'First Floor',
        badgeCode: 'SPK-01',
        defaultCompleted: true,
      },
      {
        id: 'm-f2',
        title: 'Structured Peer Feedback Loop',
        phase: 'Stage 02',
        description: 'Give and receive rubric-based pacing and clarity notes across 3 live sessions.',
        xp: 180,
        badgeTitle: 'Sharp Listener',
        badgeCode: 'SPK-02',
        defaultCompleted: true,
      },
      {
        id: 'm-f3',
        title: 'Weekend Debate Rebuttal Round',
        phase: 'Stage 03',
        description: 'Construct and defend a structured argument under live Q&A timing.',
        xp: 240,
        badgeTitle: 'Poised Debater',
        badgeCode: 'SPK-03',
        defaultCompleted: true,
      },
      {
        id: 'm-f4',
        title: 'Moderate a Live Sanctuary Room',
        phase: 'Stage 04',
        description: 'Host a 60-minute speaking session and hold space for first-time speakers.',
        xp: 300,
        badgeTitle: 'Room Anchor',
        badgeCode: 'SPK-04',
        defaultCompleted: false,
      },
      {
        id: 'm-f5',
        title: 'Publish Speaking Reflection Portfolio',
        phase: 'Stage 05',
        description: 'Document your communication shift clearly for your professional profile.',
        xp: 160,
        badgeTitle: 'Verified Voice',
        badgeCode: 'SPK-05',
        defaultCompleted: false,
      },
    ],
  },
  {
    id: 'strategy-track',
    name: 'Strategy & Case Leadership',
    personaLabel: 'Sample Learner · STRAT-X Track',
    summary: 'Progression from scoping ambiguous case prompts to defending executive decks on national sprints.',
    accentColor: '#C7F36B',
    milestones: [
      {
        id: 'm-s1',
        title: 'Problem Framing & Issue Tree Drill',
        phase: 'Stage 01',
        description: 'Break an open-ended organizational challenge into clear testable hypotheses.',
        xp: 150,
        badgeTitle: 'Framing Architect',
        badgeCode: 'STR-01',
        defaultCompleted: true,
      },
      {
        id: 'm-s2',
        title: 'Cross-Campus Sprint Submission',
        phase: 'Stage 02',
        description: 'Collaborate with a 3-person peer squad to ship a 6-slide strategy deck in 48 hours.',
        xp: 250,
        badgeTitle: 'Sprint Finisher',
        badgeCode: 'STR-02',
        defaultCompleted: true,
      },
      {
        id: 'm-s3',
        title: 'Live Reviewer Q&A Defense',
        phase: 'Stage 03',
        description: 'Present recommendations concisely and navigate tough follow-up questions.',
        xp: 280,
        badgeTitle: 'Executive Pitch',
        badgeCode: 'STR-03',
        defaultCompleted: false,
      },
      {
        id: 'm-s4',
        title: 'Case Debrief & Peer Mentorship',
        phase: 'Stage 04',
        description: 'Review an incoming first-time team’s deck with constructive structural edits.',
        xp: 220,
        badgeTitle: 'Strategy Guide',
        badgeCode: 'STR-04',
        defaultCompleted: false,
      },
    ],
  },
  {
    id: 'community-track',
    name: 'Connect Circle Host Track',
    personaLabel: 'Sample Learner · Peer Circle Host',
    summary: 'Progression from active circle participant to facilitating high-trust 10–12 peer rooms.',
    accentColor: '#FF8066',
    milestones: [
      {
        id: 'm-c1',
        title: 'Complete First 4-Week Connect Circle',
        phase: 'Stage 01',
        description: 'Attend four consecutive bi-weekly circle sessions with honest participation.',
        xp: 150,
        badgeTitle: 'Circle Regular',
        badgeCode: 'CIR-01',
        defaultCompleted: true,
      },
      {
        id: 'm-c2',
        title: 'Active Listening & Facilitation Clinic',
        phase: 'Stage 02',
        description: 'Master time-boxing, inclusive prompting, and psychological safety guidelines.',
        xp: 200,
        badgeTitle: 'Trust Builder',
        badgeCode: 'CIR-02',
        defaultCompleted: true,
      },
      {
        id: 'm-c3',
        title: 'Co-Host a Curated Peer Seating',
        phase: 'Stage 03',
        description: 'Guide a 10–12 member circle from opening check-in to meaningful reflection.',
        xp: 260,
        badgeTitle: 'Circle Catalyst',
        badgeCode: 'CIR-03',
        defaultCompleted: true,
      },
      {
        id: 'm-c4',
        title: 'Launch Campus Chapter Exchange',
        phase: 'Stage 04',
        description: 'Connect students across two different universities for a joint dialogue evening.',
        xp: 290,
        badgeTitle: 'Bridge Maker',
        badgeCode: 'CIR-04',
        defaultCompleted: false,
      },
    ],
  },
];

export interface VerifiedImpactCounter {
  index: string;
  targetNumber: number;
  prefix?: string;
  suffix?: string;
  displayFallback?: string;
  unit: string;
  title: string;
  description: string;
  accent: string;
}

export const VERIFIED_IMPACT_PILLARS: VerifiedImpactCounter[] = [
  {
    index: '01',
    targetNumber: 12,
    prefix: '10–',
    unit: 'Peers Capped per Circle',
    title: 'Deliberately Intimate Scale',
    description:
      'Connect Circles are intentionally capped at 10–12 members so nobody hides at the back of the room and every voice is genuinely heard.',
    accent: '#C7F36B',
  },
  {
    index: '02',
    targetNumber: 4,
    prefix: '0',
    unit: 'Experiential Core Tracks',
    title: 'Speaking, Strategy, Circles & Branding',
    description:
      'Every InteractUp format reinforces the next: lose stage fear in speaking rooms, test logic in STRAT-X, stay grounded in circles, and articulate it professionally.',
    accent: '#375CFF',
  },
  {
    index: '03',
    targetNumber: 90,
    suffix: 'm',
    unit: 'Live Speaking Arena Format',
    title: 'Active Reps Over Passive Slides',
    description:
      'Weekend Fluency Arenas run 90-minute structured impromptu and rebuttal rounds where every attendee speaks live and receives peer rubric feedback.',
    accent: '#FF8066',
  },
  {
    index: '04',
    targetNumber: 48,
    suffix: 'h',
    unit: 'STRAT-X Strategy Sprint Cycle',
    title: 'Pan-India Applied Leadership',
    description:
      'Cross-campus squads of 2–4 students tackle real strategy briefs across national platforms including Unstop—operated as a student-led youth NGO.',
    accent: '#F6F4EF',
  },
];

export interface ImpactDesignComparison {
  id: string;
  tabLabel: string;
  headline: string;
  caption: string;
  bars: Array<{
    label: string;
    detail: string;
    pct: number;
    color: string;
  }>;
}

export const IMPACT_ARCHITECTURE_VIEWS: ImpactDesignComparison[] = [
  {
    id: 'room-design',
    tabLabel: 'Room Architecture',
    headline: 'How InteractUp structures speaking time inside every session.',
    caption: 'Design blueprint of a standard 75–90 minute InteractUp room—prioritizing live peer participation over passive lectures.',
    bars: [
      { label: 'Active Member Speaking & Dialogue', detail: '70% of session runtime', pct: 70, color: '#C7F36B' },
      { label: 'Structured Peer Rubric & Feedback', detail: '20% of session runtime', pct: 20, color: '#375CFF' },
      { label: 'Host Framing & Grounding', detail: '10% of session runtime', pct: 10, color: '#FF8066' },
    ],
  },
  {
    id: 'skill-mix',
    tabLabel: 'Capability Mix',
    headline: 'Balancing emotional safety with high-bar strategic execution.',
    caption: 'Our four core tracks intentionally span voice, analytical synthesis, peer wellness, and public career positioning.',
    bars: [
      { label: 'Voice, Fluency & Executive Presence', detail: 'Weekly Speaking Sanctuaries', pct: 88, color: '#FF8066' },
      { label: 'Structured Problem Solving', detail: 'STRAT-X 48-Hr Case Sprints', pct: 82, color: '#375CFF' },
      { label: 'High-Trust Peer Belonging', detail: '10–12 Member Connect Circles', pct: 95, color: '#C7F36B' },
      { label: 'Authentic Portfolio Storytelling', detail: 'LinkedIn Career Clinics', pct: 76, color: '#F6F4EF' },
    ],
  },
  {
    id: 'leadership-loop',
    tabLabel: 'Peer Leadership Loop',
    headline: 'Every participant has a clear pathway to host rooms of their own.',
    caption: 'InteractUp grows organically as first-time attendees gain fluency, mentor incoming peers, and launch local campus chapters.',
    bars: [
      { label: 'Step 01 · Attend Open Room or Circle', detail: 'Zero prior credentials needed', pct: 100, color: '#375CFF' },
      { label: 'Step 02 · Complete Cohort Reps & Sprints', detail: 'Build verifiable speaking & case proof', pct: 78, color: '#C7F36B' },
      { label: 'Step 03 · Co-Moderate & Host Circles', detail: 'Guide 10–12 peers with host playbook', pct: 58, color: '#FF8066' },
      { label: 'Step 04 · Anchor Campus Chapter', detail: 'Cross-university youth leadership', pct: 42, color: '#F6F4EF' },
    ],
  },
];

export interface CommunityPathway {
  id: string;
  index: string;
  title: string;
  tagline: string;
  trackPreselect: string;
  audience: string;
  rhythm: string;
  accent: string;
  description: string;
  first14Days: string[];
  ctaLabel: string;
}

export const COMMUNITY_PATHWAYS: CommunityPathway[] = [
  {
    id: 'pathway-member',
    index: '01',
    title: 'Join a Connect Circle',
    tagline: 'For students & young builders seeking candid, non-transactional peers.',
    trackPreselect: 'Connect Circles',
    audience: 'College students, MBA/CA aspirants & early-career professionals',
    rhythm: 'Bi-weekly 75-min guided rooms (10–12 peers)',
    accent: '#C7F36B',
    description:
      'Skip performative networking mixers. Step into a curated peer ring where honest dialogue about ambitions, uncertainty, and craft builds lasting friendships across Indian campuses.',
    first14Days: [
      'Submit your interest profile and pick your preferred circle rhythm',
      'Complete in-app registration to receive your personalized onboarding roadmap',
      'Join your first title-free Connect Circle seating and meet your peer ring',
    ],
    ctaLabel: 'Join Connect Circles',
  },
  {
    id: 'pathway-speaker',
    index: '02',
    title: 'Take the Speaking Floor',
    tagline: 'For anyone ready to turn stage anxiety into calm, persuasive delivery.',
    trackPreselect: 'Speaking Sanctuaries',
    audience: 'First-time speakers, interview prep cohorts & debaters',
    rhythm: 'Weekly 90-min Saturday Fluency Arenas',
    accent: '#FF8066',
    description:
      'Enter a low-judgment arena engineered for live vocal reps. Move from 90-second impromptu prompts to structured weekend debates backed by thoughtful peer rubrics.',
    first14Days: [
      'Reserve a speaker slot for the upcoming Saturday Fluency Arena',
      'Deliver your first unscripted 90-second prompt in a warm peer room',
      'Collect concrete pacing & framing notes to sharpen your next rep',
    ],
    ctaLabel: 'Join Speaking Sanctuaries',
  },
  {
    id: 'pathway-strategist',
    index: '03',
    title: 'Compete in STRAT-X Labs',
    tagline: 'For analytical thinkers eager to test ideas under realistic sprint pressure.',
    trackPreselect: 'STRAT-X & Case Challenges',
    audience: 'Cross-campus teams of 2–4, B-school & undergrad builders',
    rhythm: 'Seasonal 48-hour sprints via InteractUp & Unstop',
    accent: '#375CFF',
    description:
      'Team up across institutions to dissect real strategy cases, synthesize crisp executive decks, and defend your assumptions live before evaluators and peers.',
    first14Days: [
      'Register interest for the next STRAT-X sprint drop and Unstop listing',
      'Form or get matched into a cross-campus 2–4 member case squad',
      'Join a pre-sprint problem-framing clinic before the 48-hour clock starts',
    ],
    ctaLabel: 'Join STRAT-X Track',
  },
  {
    id: 'pathway-catalyst',
    index: '04',
    title: 'Lead a Campus Chapter',
    tagline: 'For student organizers bringing InteractUp rooms to their university.',
    trackPreselect: 'Campus Chapter Catalyst',
    audience: 'Empathetic student leaders, society heads & facilitators',
    rhythm: '4–5 hrs/week · Semester leadership fellowship',
    accent: '#C7F36B',
    description:
      'Co-design Connect Circles, speaking jams, and inter-college strategy exchanges on your own campus—backed by InteractUp’s national organizing core and facilitation playbook.',
    first14Days: [
      'Share your campus context and leadership interest through intake',
      'Connect with national leads on the Campus Moderator orientation call',
      'Co-host your first pilot 10–12 student circle with our host run-sheet',
    ],
    ctaLabel: 'Apply as Campus Catalyst',
  },
];
