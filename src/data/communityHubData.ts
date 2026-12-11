import type {
  CommunityPostCategory,
  DashboardCommunityPost,
} from '../services/storageService';

export interface CommunityStudentProject {
  title: string;
  summary: string;
  role: string;
}

export interface CommunityStudentProfile {
  id: string;
  fullName: string;
  initials: string;
  accentColor: string;
  college: string;
  department: string;
  academicYear: string;
  city: string;
  bio: string;
  skills: string[];
  interests: string[];
  projects: CommunityStudentProject[];
  achievements: string[];
  openToCollaborateOn: string;
  isDemoData: boolean;
}

export const COMMUNITY_POST_CATEGORIES: CommunityPostCategory[] = [
  'Project Idea',
  'Question',
  'Achievement',
  'Event Announcement',
  'Learning Experience',
  'General Update',
];

export const COMMUNITY_STUDENT_PROFILES: CommunityStudentProfile[] = [
  {
    id: 'stu-riya-kulkarni',
    fullName: 'Riya Kulkarni',
    initials: 'RK',
    accentColor: '#C7F36B',
    college: 'Demo Institute of Economics & Policy · Pune',
    department: 'Economics & Public Policy',
    academicYear: '3rd Year Undergraduate',
    city: 'Pune',
    bio: 'Passionate about turning municipal datasets into clear 6-slide strategy briefs and mentoring first-year students in structured case framing.',
    skills: ['Strategy Framing', 'Data Storytelling', 'Public Speaking', 'Policy Research'],
    interests: ['Strategy & Cases', 'Social Impact & NGO', 'Public Speaking'],
    projects: [
      {
        title: 'Last-Mile Hostel Shuttle Audit',
        summary: 'Primary survey of 340 Pune college commuters proposing shared evening shuttle timetables.',
        role: 'Lead Researcher & Deck Author',
      },
      {
        title: 'Campus Budgeting Playbook',
        summary: 'Open template helping student societies track event sponsorships transparently.',
        role: 'Co-Creator',
      },
    ],
    achievements: [
      'Finalist — STRAT-X Demo Strategy Sprint (Top 5 Squad)',
      'Hosted 4 beginner Connect Circles with 45+ peer attendees',
    ],
    openToCollaborateOn: 'Case competitions, civic research briefs, and pitch prep squads',
    isDemoData: true,
  },
  {
    id: 'stu-arjun-menon',
    fullName: 'Arjun Menon',
    initials: 'AM',
    accentColor: '#375CFF',
    college: 'Demo School of Computing · Bengaluru',
    department: 'Computer Science & Engineering',
    academicYear: '4th / Final Year Undergraduate',
    city: 'Bengaluru',
    bio: 'Full-stack React and TypeScript builder focused on lightweight campus tools, fast hackathon demos, and accessible web design.',
    skills: ['React', 'TypeScript', 'Node.js', 'UI Engineering', 'Rapid Prototyping'],
    interests: ['Tech & Hackathons', 'Startups & Product', 'Design & Storytelling'],
    projects: [
      {
        title: 'LabSlot — Open Lab Equipment Queue',
        summary: 'Real-time booking queue built in 36 hours to cut college electronics lab wait times.',
        role: 'Frontend & API Engineer',
      },
      {
        title: 'ExamNote Markdown Organizer',
        summary: 'Offline-first study note indexer for engineering semester revision.',
        role: 'Solo Builder',
      },
    ],
    achievements: [
      'Winner — Weekend Civic Build Pod (Demo Track)',
      'Mentored 12 junior developers on Git workflows & TypeScript',
    ],
    openToCollaborateOn: 'Hackathon squads needing a frontend engineer or product prototyper',
    isDemoData: true,
  },
  {
    id: 'stu-meera-iyer',
    fullName: 'Meera Iyer',
    initials: 'MI',
    accentColor: '#FF8066',
    college: 'Demo College of Design & Architecture · Chennai',
    department: 'Interaction & Visual Design',
    academicYear: '3rd Year Undergraduate',
    city: 'Chennai',
    bio: 'Editorial and product designer crafting Swiss-grid layouts, interactive Figma prototypes, and human-centered research flows for student teams.',
    skills: ['UI/UX Design', 'Figma Prototyping', 'Editorial Typography', 'User Research'],
    interests: ['Design & Storytelling', 'Startups & Product', 'Tech & Hackathons'],
    projects: [
      {
        title: 'Accessible Campus Wayfinding System',
        summary: 'High-contrast digital and print signage kit designed for visually impaired students.',
        role: 'Product & Visual Designer',
      },
      {
        title: 'Student Portfolio Teardown Guide',
        summary: 'Annotated 18-page visual guide on writing concise case studies.',
        role: 'Author & Designer',
      },
    ],
    achievements: [
      'Featured Creator — INTERACTUP Demo Creative Studio Showcase',
      'Led 3 design-critique clinics for non-design hackathon teams',
    ],
    openToCollaborateOn: 'Hackathons, design systems, and student startup MVP interfaces',
    isDemoData: true,
  },
  {
    id: 'stu-kabir-sharma',
    fullName: 'Kabir Sharma',
    initials: 'KS',
    accentColor: '#C7F36B',
    college: 'Demo Institute of Technology · Hyderabad',
    department: 'Data Science & AI Systems',
    academicYear: '2nd Year Undergraduate',
    city: 'Hyderabad',
    bio: 'Exploring practical Python automation, multilingual study aids, and clean data visualization for Indian university learners.',
    skills: ['Python', 'Data Analysis', 'SQL', 'Machine Learning', 'Technical Writing'],
    interests: ['Tech & Hackathons', 'Career & Branding', 'Startups & Product'],
    projects: [
      {
        title: 'Syllabus-to-Flashcards Parser',
        summary: 'CLI + web tool converting dense university PDF syllabi into weekly revision checklists.',
        role: 'Python Developer',
      },
    ],
    achievements: [
      'Published 6 beginner-friendly ML tutorials for 1st-year peers',
      'Top 10 Builder — Open Study-Workflow Demo Sprint',
    ],
    openToCollaborateOn: 'Data-driven web apps, hackathon backend/Python pipelines, study tools',
    isDemoData: true,
  },
  {
    id: 'stu-nandini-sen',
    fullName: 'Nandini Sen',
    initials: 'NS',
    accentColor: '#6FA3FF',
    college: 'Demo School of Management · Kolkata',
    department: 'Business & Product Strategy',
    academicYear: 'Postgraduate / MBA / Masters',
    city: 'Kolkata',
    bio: 'Connecting product discovery with persuasive executive communication. Regular facilitator at weekend Speaking Sanctuaries.',
    skills: ['Product Management', 'Public Speaking', 'Market Sizing', 'Pitch Delivery'],
    interests: ['Startups & Product', 'Public Speaking', 'Strategy & Cases'],
    projects: [
      {
        title: 'Peer Interview Prep Rubric',
        summary: 'Structured 20-minute mock product interview scorecard used by 60+ students.',
        role: 'Program Designer',
      },
    ],
    achievements: [
      'Speaking Sanctuary Peer Facilitator (10+ live sessions)',
      'Best Q&A Defense — Winter Case Lab (Demo)',
    ],
    openToCollaborateOn: 'Product teardowns, case squads, and hackathon pitch storytelling',
    isDemoData: true,
  },
  {
    id: 'stu-devansh-patel',
    fullName: 'Devansh Patel',
    initials: 'DP',
    accentColor: '#FF8066',
    college: 'Demo University of Humanities & Design · Ahmedabad',
    department: 'Communication & Community Leadership',
    academicYear: '3rd Year Undergraduate',
    city: 'Ahmedabad',
    bio: 'Community builder helping quiet first-year students find speaking confidence and build lasting cross-campus friendships.',
    skills: ['Community Hosting', 'Event Operations', 'Content Writing', 'Public Speaking'],
    interests: ['Connect Circles', 'Public Speaking', 'Social Impact & NGO'],
    projects: [
      {
        title: 'First-Year Confidence Circle Series',
        summary: 'Six-week peer speaking progression designed for students new to stage presentations.',
        role: 'Founder & Host',
      },
    ],
    achievements: [
      'Campus Catalyst Demo Cohort Lead',
      'Co-organized 5 cross-campus evening networking salons',
    ],
    openToCollaborateOn: 'Campus events, speaking workshops, and community growth initiatives',
    isDemoData: true,
  },
  {
    id: 'stu-tanvi-desai',
    fullName: 'Tanvi Desai',
    initials: 'TD',
    accentColor: '#375CFF',
    college: 'Demo Engineering College · Mumbai',
    department: 'Electronics & Robotics',
    academicYear: '3rd Year Undergraduate',
    city: 'Mumbai',
    bio: 'Bridging embedded sensors with clean web dashboards for campus energy monitoring and accessible hardware prototypes.',
    skills: ['IoT Prototyping', 'C++', 'React', 'Hardware Debugging', 'Technical Documentation'],
    interests: ['Tech & Hackathons', 'Social Impact & NGO', 'Startups & Product'],
    projects: [
      {
        title: 'Hostel Water-Tank Telemetry Node',
        summary: 'Low-cost ultrasonic sensor dashboard alerting hostel wardens before tank overflows.',
        role: 'Hardware & Dashboard Lead',
      },
    ],
    achievements: [
      'Sustainability Track Finalist — Campus Civic Demo Hack',
      'Led beginner soldering & sensor clinic for 30 sophomores',
    ],
    openToCollaborateOn: 'Sustainability hardware + web dashboards and interdisciplinary hackathons',
    isDemoData: true,
  },
  {
    id: 'stu-rohan-verma',
    fullName: 'Rohan Verma',
    initials: 'RV',
    accentColor: '#C7F36B',
    college: 'Demo National Law & Policy School · New Delhi',
    department: 'Public Policy & Digital Governance',
    academicYear: '4th / Final Year Undergraduate',
    city: 'New Delhi',
    bio: 'Researching youth digital privacy, campus accessibility policy, and civic tech adoption across Tier-2 and Tier-3 Indian colleges.',
    skills: ['Policy Writing', 'Legal Research', 'Debate & Rebuttal', 'Survey Design'],
    interests: ['Social Impact & NGO', 'Strategy & Cases', 'Public Speaking'],
    projects: [
      {
        title: 'Student Digital Rights Brief 2026',
        summary: 'Plain-language guide explaining campus Wi-Fi and EdTech data policies for students.',
        role: 'Lead Author',
      },
    ],
    achievements: [
      'Winner — Inter-College Policy Pitch Showdown (Demo)',
      'Editor of open student civic-journalism digest',
    ],
    openToCollaborateOn: 'Policy competitions, civic-tech research, and persuasive writing teams',
    isDemoData: true,
  },
];

export const SEED_COMMUNITY_HUB_POSTS: DashboardCommunityPost[] = [
  {
    id: 'hub-post-project-1',
    authorName: 'Arjun Menon',
    authorCollege: 'Demo School of Computing · Bengaluru',
    authorRole: '4th / Final Year Undergraduate',
    authorProfileId: 'stu-arjun-menon',
    kind: 'Discussion',
    category: 'Project Idea',
    title: 'Looking for 1 UI Designer + 1 Researcher for an Open-Source Exam Timetable Planner',
    body: 'Every semester our college WhatsApp groups explode with conflicting exam PDFs. I want to build a clean, offline-first web planner where students paste dates once and get a visual countdown + .ics export. Looking for a designer and a student researcher to co-build this weekend!',
    createdAt: '2 hours ago',
    likedByMe: false,
    likesCount: 28,
    isDemoData: true,
    comments: [
      {
        id: 'hub-cmt-1',
        authorName: 'Meera Iyer',
        authorMeta: 'Interaction & Visual Design · Chennai (Demo)',
        body: 'Love this problem statement! I can wireframe the mobile timetable view and high-contrast exam calendar cards in Figma tonight.',
        createdAt: '1 hour ago',
        replies: [
          {
            id: 'hub-rep-1',
            authorName: 'Arjun Menon',
            authorMeta: 'Computer Science · Bengaluru (Demo)',
            body: 'That would be huge, Meera! Sending you a collaboration request from your profile card right now.',
            createdAt: '42 mins ago',
          },
        ],
      },
    ],
  },
  {
    id: 'hub-post-achievement-1',
    authorName: 'Riya Kulkarni',
    authorCollege: 'Demo Institute of Economics & Policy · Pune',
    authorRole: '3rd Year Undergraduate',
    authorProfileId: 'stu-riya-kulkarni',
    kind: 'Announcement',
    category: 'Achievement',
    title: 'Our 3-College Squad Just Shipped Our First 6-Slide Urban Mobility Case Brief!',
    body: 'Three weeks ago none of us had ever done a national strategy competition. We met inside a Connect Circle, split primary surveys across Pune and Kolkata, and cut our deck from 19 messy slides down to 6 crisp arguments. Happy to share our editing checklist with anyone prepping for STRAT-X!',
    createdAt: '5 hours ago',
    likedByMe: true,
    likesCount: 41,
    isDemoData: true,
    comments: [
      {
        id: 'hub-cmt-2',
        authorName: 'Nandini Sen',
        authorMeta: 'Business & Product Strategy · Kolkata (Demo)',
        body: 'Cutting from 19 to 6 slides is the hardest skill in case prep — huge congratulations to your whole squad!',
        createdAt: '3 hours ago',
        replies: [],
      },
    ],
  },
  {
    id: 'hub-post-question-1',
    authorName: 'Kabir Sharma',
    authorCollege: 'Demo Institute of Technology · Hyderabad',
    authorRole: '2nd Year Undergraduate',
    authorProfileId: 'stu-kabir-sharma',
    kind: 'Discussion',
    category: 'Question',
    title: 'How do you scope a 36-hour hackathon MVP so you actually finish a live demo?',
    body: 'In my first two hackathons, our team spent 18 hours setting up authentication and barely had time to build the core feature. For experienced builders here: what is your strict 3-step scoping rule for shipping a reliable demo?',
    createdAt: '8 hours ago',
    likedByMe: false,
    likesCount: 23,
    isDemoData: true,
    comments: [
      {
        id: 'hub-cmt-3',
        authorName: 'Tanvi Desai',
        authorMeta: 'Electronics & Robotics · Mumbai (Demo)',
        body: 'Freeze your core user loop in hour 2, build with local persistence first, and rehearse a 2-minute live click-through 3 hours before submission.',
        createdAt: '6 hours ago',
        replies: [
          {
            id: 'hub-rep-2',
            authorName: 'Kabir Sharma',
            authorMeta: 'Data Science · Hyderabad (Demo)',
            body: 'Rehearsing 3 hours early instead of 10 minutes before the deadline is such a practical rule. Thank you!',
            createdAt: '5 hours ago',
          },
        ],
      },
    ],
  },
  {
    id: 'hub-post-event-1',
    authorName: 'Devansh Patel',
    authorCollege: 'Demo University of Humanities & Design · Ahmedabad',
    authorRole: '3rd Year Undergraduate',
    authorProfileId: 'stu-devansh-patel',
    kind: 'Announcement',
    category: 'Event Announcement',
    title: 'Saturday 90-Second Impromptu Practice Circle — First-Time Speakers Welcome!',
    body: 'Hosting a supportive 14-student Speaking Sanctuary this Saturday evening. Zero slides, zero judgment, and every participant gets two short turns with a constructive peer rubric. Drop a comment if you want a warm-up prompt ahead of time.',
    createdAt: '1 day ago',
    likedByMe: false,
    likesCount: 34,
    isDemoData: true,
    comments: [],
  },
  {
    id: 'hub-post-learning-1',
    authorName: 'Meera Iyer',
    authorCollege: 'Demo College of Design & Architecture · Chennai',
    authorRole: '3rd Year Undergraduate',
    authorProfileId: 'stu-meera-iyer',
    kind: 'Discussion',
    category: 'Learning Experience',
    title: '3 Accessibility Fixes That Immediately Made Our Student Dashboard Feel Twice as Clean',
    body: 'After running a quick keyboard-only audit on our campus portal project: (1) adding Escape-to-close on every modal, (2) replacing tiny bordered pill tags with clean unboxed metadata lines, and (3) using tabular monospace numerals for all deadlines and stats. Tiny changes, massive readability upgrade.',
    createdAt: '1 day ago',
    likedByMe: false,
    likesCount: 29,
    isDemoData: true,
    comments: [],
  },
  {
    id: 'hub-post-general-1',
    authorName: 'Rohan Verma',
    authorCollege: 'Demo National Law & Policy School · New Delhi',
    authorRole: '4th / Final Year Undergraduate',
    authorProfileId: 'stu-rohan-verma',
    kind: 'Discussion',
    category: 'General Update',
    title: 'Cross-Discipline Roll Call: What Are You Building or Learning This Month?',
    body: 'Drop your college city, one skill you are sharpening this month, and whether you are open to collaborating on a weekend build, case brief, or speaking circle. Let us connect engineering, design, economics, and policy students in one thread!',
    createdAt: '2 days ago',
    likedByMe: false,
    likesCount: 37,
    isDemoData: true,
    comments: [],
  },
];
