import type {
  CareerIntelligencePlan,
  CareerRoadmapStage,
  CareerSkillAssessment,
  PortfolioProjectIdea,
  SkillGapAnalysisResult,
  SkillProficiencyLevel,
  VerifiedResourceItem,
  WeeklyLearningTask,
} from '../services/storageService';

export interface CareerPathBlueprint {
  id: string;
  title: string;
  tagline: string;
  accentColor: string;
  coreTechnicalSkills: string[];
  recommendedLanguages: string[];
  recommendedTools: string[];
  domainWeights: Array<{ domain: string; skills: string[] }>;
  estimatedBaseHours: number;
  stages: {
    beginner: {
      focus: string;
      skills: string[];
      milestones: string[];
      practicalProject: string;
      baseHours: number;
    };
    intermediate: {
      focus: string;
      skills: string[];
      milestones: string[];
      practicalProject: string;
      baseHours: number;
    };
    advanced: {
      focus: string;
      skills: string[];
      milestones: string[];
      practicalProject: string;
      baseHours: number;
    };
  };
  portfolioProjects: Omit<PortfolioProjectIdea, 'id'>[];
}

export const PROFICIENCY_SCORE: Record<SkillProficiencyLevel, number> = {
  Beginner: 25,
  Intermediate: 55,
  Proficient: 80,
  Advanced: 100,
};

export const TECHNICAL_SKILL_SUGGESTIONS: string[] = [
  'Data Structures & Algorithms',
  'System Design',
  'REST API Design',
  'Machine Learning',
  'Deep Learning',
  'Statistical Analysis',
  'SQL & Relational Modeling',
  'Frontend Architecture',
  'Responsive Web Design',
  'Cloud Networking',
  'CI/CD Pipelines',
  'Network Security',
  'Threat Modeling',
  'User Research',
  'Wireframing & Prototyping',
  'Product Strategy',
  'A/B Experimentation',
  'Testing & Debugging',
];

export const PROGRAMMING_LANGUAGE_SUGGESTIONS: string[] = [
  'Python',
  'TypeScript',
  'JavaScript',
  'Java',
  'C++',
  'SQL',
  'Go',
  'Bash',
  'HTML/CSS',
  'R',
];

export const TOOL_TECHNOLOGY_SUGGESTIONS: string[] = [
  'Git & GitHub',
  'React',
  'Node.js',
  'PostgreSQL',
  'Docker',
  'Kubernetes',
  'PyTorch',
  'scikit-learn',
  'Pandas',
  'Figma',
  'AWS',
  'Google Cloud',
  'Linux',
  'Wireshark',
  'Postman',
  'Tailwind CSS',
  'Tableau',
  'Jira',
];

export const INTEREST_AREA_SUGGESTIONS: string[] = [
  'Artificial Intelligence',
  'Web Engineering',
  'Data & Analytics',
  'Cloud & DevOps',
  'Cybersecurity',
  'Product Design & UX',
  'Product Management',
  'Open Source & Hackathons',
];

export const VERIFIED_RESOURCE_LIBRARY: VerifiedResourceItem[] = [
  {
    id: 'res-python-docs',
    title: 'Python 3 Official Documentation & Tutorial',
    provider: 'Python Software Foundation',
    url: 'https://docs.python.org/3/tutorial/',
    category: 'Official Documentation',
    level: 'Beginner',
    careers: ['ai-ml-engineer', 'data-scientist', 'software-engineer', 'cybersecurity-analyst', 'cloud-engineer'],
    skills: ['Python', 'Machine Learning', 'Statistical Analysis', 'Data Structures & Algorithms'],
    summary: 'Authoritative walkthrough of Python syntax, standard library data structures, modules, and error handling.',
  },
  {
    id: 'res-pytorch-tutorials',
    title: 'PyTorch Official Learning Tutorials',
    provider: 'PyTorch Foundation',
    url: 'https://pytorch.org/tutorials/',
    category: 'Interactive Guide',
    level: 'Intermediate',
    careers: ['ai-ml-engineer', 'data-scientist'],
    skills: ['PyTorch', 'Deep Learning', 'Machine Learning', 'Python'],
    summary: 'Hands-on tensor operations, neural network architectures, autograd, and model deployment tutorials.',
  },
  {
    id: 'res-sklearn-guide',
    title: 'scikit-learn User Guide',
    provider: 'scikit-learn',
    url: 'https://scikit-learn.org/stable/user_guide.html',
    category: 'Official Documentation',
    level: 'Intermediate',
    careers: ['ai-ml-engineer', 'data-scientist'],
    skills: ['scikit-learn', 'Machine Learning', 'Statistical Analysis', 'Python'],
    summary: 'Structured guide to supervised learning, cross-validation, pipelines, and feature preprocessing.',
  },
  {
    id: 'res-kaggle-learn',
    title: 'Kaggle Learn Micro-Courses',
    provider: 'Kaggle',
    url: 'https://www.kaggle.com/learn',
    category: 'Practice Lab',
    level: 'Beginner',
    careers: ['data-scientist', 'ai-ml-engineer'],
    skills: ['Pandas', 'Python', 'SQL', 'Machine Learning', 'Statistical Analysis'],
    summary: 'Focused, notebook-based hands-on exercises in Pandas, SQL, data visualization, and intro ML.',
  },
  {
    id: 'res-mdn-web',
    title: 'MDN Web Docs — Learn Web Development',
    provider: 'Mozilla Developer Network',
    url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development',
    category: 'Official Documentation',
    level: 'Beginner',
    careers: ['full-stack-developer', 'software-engineer', 'ui-ux-designer'],
    skills: ['JavaScript', 'HTML/CSS', 'Responsive Web Design', 'Frontend Architecture', 'REST API Design'],
    summary: 'Comprehensive web standards curriculum covering semantic HTML, modern CSS, JavaScript, and Web APIs.',
  },
  {
    id: 'res-react-docs',
    title: 'React Official Documentation',
    provider: 'React Team',
    url: 'https://react.dev/learn',
    category: 'Official Documentation',
    level: 'Intermediate',
    careers: ['full-stack-developer', 'software-engineer', 'ui-ux-designer'],
    skills: ['React', 'TypeScript', 'JavaScript', 'Frontend Architecture'],
    summary: 'Modern component architecture, state modeling, effects, and interactive UI patterns directly from the React team.',
  },
  {
    id: 'res-ts-handbook',
    title: 'The TypeScript Handbook',
    provider: 'TypeScript',
    url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
    category: 'Official Documentation',
    level: 'Intermediate',
    careers: ['full-stack-developer', 'software-engineer'],
    skills: ['TypeScript', 'JavaScript', 'Frontend Architecture', 'REST API Design'],
    summary: 'Official reference for static types, generics, narrowing, and large-scale maintainable JavaScript apps.',
  },
  {
    id: 'res-nodejs-docs',
    title: 'Node.js Official Guides',
    provider: 'OpenJS Foundation',
    url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs',
    category: 'Official Documentation',
    level: 'Intermediate',
    careers: ['full-stack-developer', 'software-engineer', 'cloud-engineer'],
    skills: ['Node.js', 'REST API Design', 'JavaScript', 'TypeScript'],
    summary: 'Asynchronous architecture, event loop fundamentals, streams, and production HTTP server best practices.',
  },
  {
    id: 'res-postgres-docs',
    title: 'PostgreSQL Official Documentation',
    provider: 'PostgreSQL Global Development Group',
    url: 'https://www.postgresql.org/docs/current/tutorial.html',
    category: 'Official Documentation',
    level: 'Intermediate',
    careers: ['full-stack-developer', 'software-engineer', 'data-scientist', 'cloud-engineer'],
    skills: ['PostgreSQL', 'SQL', 'SQL & Relational Modeling', 'System Design'],
    summary: 'Relational schema design, joins, indexing strategies, transactions, and query performance fundamentals.',
  },
  {
    id: 'res-git-book',
    title: 'Pro Git Book (Official)',
    provider: 'Git SCM',
    url: 'https://git-scm.com/book/en/v2',
    category: 'Reference Book',
    level: 'Beginner',
    careers: ['full-stack-developer', 'software-engineer', 'ai-ml-engineer', 'data-scientist', 'cloud-engineer', 'cybersecurity-analyst'],
    skills: ['Git & GitHub', 'CI/CD Pipelines', 'Testing & Debugging'],
    summary: 'Complete free reference on branching workflows, rebasing, pull requests, and collaborative version control.',
  },
  {
    id: 'res-docker-docs',
    title: 'Docker Official Get Started Guide',
    provider: 'Docker',
    url: 'https://docs.docker.com/get-started/',
    category: 'Official Documentation',
    level: 'Intermediate',
    careers: ['cloud-engineer', 'full-stack-developer', 'software-engineer', 'ai-ml-engineer'],
    skills: ['Docker', 'CI/CD Pipelines', 'Linux', 'Cloud Networking'],
    summary: 'Container images, multi-stage builds, Docker Compose, and local-to-cloud reproducible deployments.',
  },
  {
    id: 'res-k8s-docs',
    title: 'Kubernetes Official Basics',
    provider: 'Cloud Native Computing Foundation',
    url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/',
    category: 'Interactive Guide',
    level: 'Advanced',
    careers: ['cloud-engineer', 'software-engineer'],
    skills: ['Kubernetes', 'Docker', 'Cloud Networking', 'System Design'],
    summary: 'Pods, deployments, services, scaling, and rolling updates for production container orchestration.',
  },
  {
    id: 'res-gcp-docs',
    title: 'Google Cloud Architecture Center',
    provider: 'Google Cloud',
    url: 'https://cloud.google.com/architecture',
    category: 'Architecture Reference',
    level: 'Advanced',
    careers: ['cloud-engineer', 'ai-ml-engineer', 'software-engineer'],
    skills: ['Google Cloud', 'Cloud Networking', 'System Design', 'CI/CD Pipelines'],
    summary: 'Reference architectures, reliability patterns, IAM design, and cost-aware cloud deployment guides.',
  },
  {
    id: 'res-aws-docs',
    title: 'AWS Well-Architected Framework',
    provider: 'Amazon Web Services',
    url: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html',
    category: 'Architecture Reference',
    level: 'Advanced',
    careers: ['cloud-engineer', 'software-engineer', 'cybersecurity-analyst'],
    skills: ['AWS', 'Cloud Networking', 'System Design', 'Threat Modeling'],
    summary: 'Six architectural pillars covering operational excellence, security, reliability, and performance efficiency.',
  },
  {
    id: 'res-owasp-top10',
    title: 'OWASP Top Ten Web Application Security Risks',
    provider: 'OWASP Foundation',
    url: 'https://owasp.org/www-project-top-ten/',
    category: 'Security Standard',
    level: 'Intermediate',
    careers: ['cybersecurity-analyst', 'full-stack-developer', 'software-engineer'],
    skills: ['Network Security', 'Threat Modeling', 'REST API Design'],
    summary: 'Industry-standard baseline of critical web vulnerabilities, root causes, and defensive mitigations.',
  },
  {
    id: 'res-portswigger',
    title: 'PortSwigger Web Security Academy',
    provider: 'PortSwigger',
    url: 'https://portswigger.net/web-security',
    category: 'Practice Lab',
    level: 'Intermediate',
    careers: ['cybersecurity-analyst'],
    skills: ['Network Security', 'Threat Modeling', 'Linux', 'Bash'],
    summary: 'Free interactive security labs covering authentication flaws, SQL injection, XSS, and access control testing.',
  },
  {
    id: 'res-figma-learn',
    title: 'Figma Official Learn & Design Systems Guides',
    provider: 'Figma',
    url: 'https://help.figma.com/hc/en-us/categories/360002051613-Get-started',
    category: 'Official Documentation',
    level: 'Beginner',
    careers: ['ui-ux-designer', 'product-manager'],
    skills: ['Figma', 'Wireframing & Prototyping', 'Responsive Web Design'],
    summary: 'Auto Layout, reusable component variants, design tokens, and interactive prototyping workflows.',
  },
  {
    id: 'res-nngroup',
    title: 'Nielsen Norman Group UX Articles',
    provider: 'Nielsen Norman Group',
    url: 'https://www.nngroup.com/articles/',
    category: 'Research Library',
    level: 'Intermediate',
    careers: ['ui-ux-designer', 'product-manager'],
    skills: ['User Research', 'Wireframing & Prototyping', 'Product Strategy', 'A/B Experimentation'],
    summary: 'Evidence-based usability heuristics, user interview methods, information architecture, and accessibility.',
  },
  {
    id: 'res-web-dev',
    title: 'web.dev — Accessibility & Performance Guides',
    provider: 'Google Chrome Developers',
    url: 'https://web.dev/learn',
    category: 'Interactive Guide',
    level: 'Intermediate',
    careers: ['ui-ux-designer', 'full-stack-developer'],
    skills: ['Responsive Web Design', 'Frontend Architecture', 'HTML/CSS', 'User Research'],
    summary: 'Structured guides on accessibility (WCAG), responsive layouts, Core Web Vitals, and design polish.',
  },
  {
    id: 'res-roadmap-sh',
    title: 'roadmap.sh — Developer & Tech Career Roadmaps',
    provider: 'roadmap.sh',
    url: 'https://roadmap.sh/',
    category: 'Curriculum Map',
    level: 'Beginner',
    careers: ['software-engineer', 'full-stack-developer', 'ai-ml-engineer', 'data-scientist', 'cybersecurity-analyst', 'cloud-engineer', 'ui-ux-designer', 'product-manager'],
    skills: ['System Design', 'Data Structures & Algorithms', 'Product Strategy', 'Git & GitHub'],
    summary: 'Community-vetted technical role progressions and skill trees for software, cloud, data, design, and product roles.',
  },
  {
    id: 'res-martinfowler',
    title: 'Martin Fowler — Software Architecture Guide',
    provider: 'martinfowler.com',
    url: 'https://martinfowler.com/architecture/',
    category: 'Architecture Reference',
    level: 'Advanced',
    careers: ['software-engineer', 'full-stack-developer', 'cloud-engineer'],
    skills: ['System Design', 'Testing & Debugging', 'CI/CD Pipelines'],
    summary: 'Deep technical essays on modular architecture, refactoring, automated testing pyramids, and evolutionary design.',
  },
  {
    id: 'res-product-guide',
    title: 'Atlassian Agile & Product Management Guides',
    provider: 'Atlassian',
    url: 'https://www.atlassian.com/agile/product-management',
    category: 'Practical Playbook',
    level: 'Beginner',
    careers: ['product-manager', 'ui-ux-designer'],
    skills: ['Product Strategy', 'User Research', 'A/B Experimentation', 'Jira'],
    summary: 'Practical frameworks for product discovery, prioritization, PRDs, roadmap planning, and sprint rituals.',
  },
];

export const CAREER_PATH_BLUEPRINTS: CareerPathBlueprint[] = [
  {
    id: 'ai-ml-engineer',
    title: 'AI/ML Engineer',
    tagline: 'Build, evaluate, and ship production machine learning and LLM-powered systems.',
    accentColor: '#C7F36B',
    coreTechnicalSkills: [
      'Machine Learning',
      'Deep Learning',
      'Data Structures & Algorithms',
      'Statistical Analysis',
      'REST API Design',
      'System Design',
    ],
    recommendedLanguages: ['Python', 'SQL', 'C++'],
    recommendedTools: ['PyTorch', 'scikit-learn', 'Pandas', 'Git & GitHub', 'Docker', 'Google Cloud'],
    domainWeights: [
      { domain: 'ML & Math', skills: ['Machine Learning', 'Deep Learning', 'Statistical Analysis'] },
      { domain: 'Programming', skills: ['Python', 'Data Structures & Algorithms', 'SQL'] },
      { domain: 'Frameworks', skills: ['PyTorch', 'scikit-learn', 'Pandas'] },
      { domain: 'MLOps & Ship', skills: ['Docker', 'REST API Design', 'Git & GitHub', 'Google Cloud'] },
    ],
    estimatedBaseHours: 160,
    stages: {
      beginner: {
        focus: 'Python Data Stack & Classical ML Foundations',
        skills: ['Python', 'Pandas', 'Statistical Analysis', 'Git & GitHub'],
        milestones: [
          'Clean and explore 2 real tabular datasets using Python & Pandas',
          'Implement train/validation splits and baseline regression/classification models',
          'Publish reproducible Jupyter notebooks with clear evaluation metrics on GitHub',
        ],
        practicalProject: 'Campus Placement & Internship Outcome Predictor with transparent feature importance',
        baseHours: 45,
      },
      intermediate: {
        focus: 'Deep Learning, Evaluation Harnesses & Model Serving',
        skills: ['Machine Learning', 'scikit-learn', 'PyTorch', 'Deep Learning', 'SQL'],
        milestones: [
          'Train and fine-tune a neural network in PyTorch with experiment tracking',
          'Build an automated evaluation suite measuring precision, recall, and latency',
          'Expose a trained model behind a typed REST inference endpoint',
        ],
        practicalProject: 'Student Note Semantic Search & Retrieval Engine using embeddings and evaluation benchmarks',
        baseHours: 60,
      },
      advanced: {
        focus: 'Production MLOps, Latency Optimization & System Design',
        skills: ['Docker', 'REST API Design', 'System Design', 'Google Cloud'],
        milestones: [
          'Containerize the inference API with Docker and benchmark p95 latency',
          'Implement input validation, fallback handling, and drift monitoring metrics',
          'Document architecture trade-offs in a system design case study',
        ],
        practicalProject: 'Containerized Multi-Modal Resume & Skill Gap Evaluator deployed with automated evaluation tests',
        baseHours: 55,
      },
    },
    portfolioProjects: [
      {
        title: 'Academic Paper & Lecture RAG Assistant',
        difficulty: 'Intermediate',
        objective: 'Help college students query syllabus PDFs and lecture notes with grounded citations and zero hallucinated references.',
        technologies: ['Python', 'PyTorch', 'REST API Design', 'SQL', 'Docker'],
        expectedOutcome: 'Working retrieval pipeline with measurable top-k recall metrics and a live demo interface.',
      },
      {
        title: 'Campus Energy & Hostel Demand Forecaster',
        difficulty: 'Beginner',
        objective: 'Forecast daily campus lab/hostel electricity usage from historical time-series data to highlight conservation windows.',
        technologies: ['Python', 'Pandas', 'scikit-learn', 'Statistical Analysis'],
        expectedOutcome: 'End-to-end training pipeline with MAE/RMSE benchmark report and interactive visual diagnostics.',
      },
      {
        title: 'Production Model Serving & Drift Monitor',
        difficulty: 'Advanced',
        objective: 'Package a trained classifier into a containerized microservice with automated data-drift alerts and latency telemetry.',
        technologies: ['Python', 'PyTorch', 'Docker', 'Google Cloud', 'System Design'],
        expectedOutcome: 'Deployable ML service with reproducible CI tests and documented scaling trade-offs.',
      },
    ],
  },
  {
    id: 'data-scientist',
    title: 'Data Scientist',
    tagline: 'Transform messy real-world datasets into statistical insights, forecasts, and decisions.',
    accentColor: '#375CFF',
    coreTechnicalSkills: [
      'Statistical Analysis',
      'SQL & Relational Modeling',
      'Machine Learning',
      'A/B Experimentation',
      'Testing & Debugging',
    ],
    recommendedLanguages: ['Python', 'SQL', 'R'],
    recommendedTools: ['Pandas', 'scikit-learn', 'PostgreSQL', 'Tableau', 'Git & GitHub'],
    domainWeights: [
      { domain: 'Statistics', skills: ['Statistical Analysis', 'A/B Experimentation'] },
      { domain: 'SQL & Data', skills: ['SQL', 'SQL & Relational Modeling', 'PostgreSQL'] },
      { domain: 'Python Stack', skills: ['Python', 'Pandas', 'scikit-learn'] },
      { domain: 'Storytelling', skills: ['Tableau', 'Machine Learning', 'Git & GitHub'] },
    ],
    estimatedBaseHours: 145,
    stages: {
      beginner: {
        focus: 'SQL Mastery, Exploratory Analysis & Statistical Thinking',
        skills: ['Python', 'SQL', 'Pandas', 'Statistical Analysis'],
        milestones: [
          'Write complex window functions, CTEs, and cohort retention queries in PostgreSQL',
          'Run hypothesis tests and confidence interval analyses on public datasets',
          'Create an executive EDA report highlighting 5 actionable anomalies',
        ],
        practicalProject: 'Indian Public Transit Punctuality & Commuter Wait-Time Exploratory Study',
        baseHours: 42,
      },
      intermediate: {
        focus: 'Predictive Modeling, Feature Engineering & Experimentation',
        skills: ['scikit-learn', 'Machine Learning', 'SQL & Relational Modeling', 'A/B Experimentation'],
        milestones: [
          'Build cross-validated classification and forecasting pipelines in scikit-learn',
          'Design an end-to-end A/B test with sample size power calculations',
          'Translate model outputs into business KPIs for non-technical stakeholders',
        ],
        practicalProject: 'Student Event Attendance & Retention Experimentation Dashboard',
        baseHours: 55,
      },
      advanced: {
        focus: 'Causal Inference, Production Analytics & Executive Dashboards',
        skills: ['PostgreSQL', 'Tableau', 'Git & GitHub', 'Testing & Debugging'],
        milestones: [
          'Automate reproducible data quality checks and metric definitions',
          'Publish an interactive multi-slice analytics dashboard backed by clean SQL views',
          'Present a full decision memo defending model assumptions and limitations',
        ],
        practicalProject: 'End-to-End SaaS Churn Diagnosis & Intervention Simulator',
        baseHours: 48,
      },
    },
    portfolioProjects: [
      {
        title: 'E-Commerce Funnel & A/B Experiment Analyzer',
        difficulty: 'Intermediate',
        objective: 'Evaluate checkout drop-offs and run statistically sound A/B test significance checks across user cohorts.',
        technologies: ['Python', 'SQL', 'Pandas', 'Statistical Analysis', 'A/B Experimentation'],
        expectedOutcome: 'Reproducible experimentation notebook plus clear stakeholder recommendation deck.',
      },
      {
        title: 'City Air Quality & Weather Correlation Study',
        difficulty: 'Beginner',
        objective: 'Analyze multi-year open environmental readings across Indian metros to identify seasonal spikes.',
        technologies: ['Python', 'Pandas', 'PostgreSQL', 'Tableau'],
        expectedOutcome: 'Cleaned SQL dataset, interactive dashboard, and reproducible statistical summary.',
      },
      {
        title: 'Customer Lifetime Value & Churn Forecaster',
        difficulty: 'Advanced',
        objective: 'Predict at-risk cohorts and quantify expected retention lift using calibrated probability models.',
        technologies: ['Python', 'scikit-learn', 'PostgreSQL', 'Git & GitHub'],
        expectedOutcome: 'Calibrated prediction pipeline with ROC/PR curves and cost-benefit matrix.',
      },
    ],
  },
  {
    id: 'full-stack-developer',
    title: 'Full Stack Developer',
    tagline: 'Design and ship end-to-end web products from responsive UIs to resilient APIs and databases.',
    accentColor: '#C7F36B',
    coreTechnicalSkills: [
      'Frontend Architecture',
      'Responsive Web Design',
      'REST API Design',
      'SQL & Relational Modeling',
      'Testing & Debugging',
      'CI/CD Pipelines',
    ],
    recommendedLanguages: ['TypeScript', 'JavaScript', 'SQL', 'HTML/CSS'],
    recommendedTools: ['React', 'Node.js', 'PostgreSQL', 'Git & GitHub', 'Tailwind CSS', 'Docker'],
    domainWeights: [
      { domain: 'Frontend UI', skills: ['React', 'HTML/CSS', 'Tailwind CSS', 'Responsive Web Design'] },
      { domain: 'TypeScript', skills: ['TypeScript', 'JavaScript', 'Frontend Architecture'] },
      { domain: 'Backend & DB', skills: ['Node.js', 'REST API Design', 'PostgreSQL', 'SQL'] },
      { domain: 'Ship & Ops', skills: ['Git & GitHub', 'Docker', 'Testing & Debugging', 'CI/CD Pipelines'] },
    ],
    estimatedBaseHours: 155,
    stages: {
      beginner: {
        focus: 'Modern TypeScript, Responsive UI & React Foundations',
        skills: ['HTML/CSS', 'JavaScript', 'TypeScript', 'React', 'Git & GitHub'],
        milestones: [
          'Build a responsive multi-view React + TypeScript app with accessible forms',
          'Master client state management, custom hooks, and URL/filter synchronization',
          'Use clean Git feature branches and PR checklists for every milestone',
        ],
        practicalProject: 'Responsive Campus Study Room & Club Event Directory with instant filtering',
        baseHours: 48,
      },
      intermediate: {
        focus: 'Backend APIs, Authentication & Relational Database Design',
        skills: ['Node.js', 'REST API Design', 'PostgreSQL', 'SQL & Relational Modeling', 'Tailwind CSS'],
        milestones: [
          'Design normalized PostgreSQL tables with indexes and parameterized queries',
          'Build a validated Express/Node.js REST API with proper HTTP status codes',
          'Connect frontend and backend with optimistic updates and clear error states',
        ],
        practicalProject: 'Full-Stack Student Hackathon Team Finder with auth, filters, and live invites',
        baseHours: 57,
      },
      advanced: {
        focus: 'Testing, Containerized Deployment & Performance Engineering',
        skills: ['Testing & Debugging', 'Docker', 'CI/CD Pipelines', 'Frontend Architecture'],
        milestones: [
          'Write automated integration tests covering critical API and UI user journeys',
          'Containerize frontend + API with Docker and automate build checks in CI',
          'Audit accessibility, bundle size, and API latency under realistic traffic',
        ],
        practicalProject: 'Production-Ready Collaborative Internship Application Tracker with CI/CD & analytics',
        baseHours: 50,
      },
    },
    portfolioProjects: [
      {
        title: 'Campus Project Showcase & Peer Review Portal',
        difficulty: 'Intermediate',
        objective: 'Let student teams publish project demos, gather structured rubric feedback, and filter builds by stack.',
        technologies: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
        expectedOutcome: 'Deployed full-stack web app with validated CRUD endpoints and responsive mobile layout.',
      },
      {
        title: 'Personal Finance & Hostel Expense Splitter',
        difficulty: 'Beginner',
        objective: 'Track shared student flat/hostel bills with transparent settlement summaries and CSV export.',
        technologies: ['TypeScript', 'React', 'Tailwind CSS', 'Git & GitHub'],
        expectedOutcome: 'Accessible client app with unit-tested settlement math and persistent local state.',
      },
      {
        title: 'Multi-Tenant Event Ticketing & Check-In API',
        difficulty: 'Advanced',
        objective: 'Handle seat capacity limits safely under concurrent registrations with automated test coverage.',
        technologies: ['TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'CI/CD Pipelines'],
        expectedOutcome: 'Containerized full-stack service proving transactional integrity and zero duplicate bookings.',
      },
    ],
  },
  {
    id: 'software-engineer',
    title: 'Software Engineer',
    tagline: 'Master algorithms, clean architecture, backend systems, and reliable production engineering.',
    accentColor: '#375CFF',
    coreTechnicalSkills: [
      'Data Structures & Algorithms',
      'System Design',
      'REST API Design',
      'SQL & Relational Modeling',
      'Testing & Debugging',
      'CI/CD Pipelines',
    ],
    recommendedLanguages: ['Python', 'Java', 'C++', 'TypeScript', 'SQL'],
    recommendedTools: ['Git & GitHub', 'PostgreSQL', 'Docker', 'Linux', 'Node.js'],
    domainWeights: [
      { domain: 'Core CS & DSA', skills: ['Data Structures & Algorithms', 'C++', 'Java', 'Python'] },
      { domain: 'Architecture', skills: ['System Design', 'REST API Design', 'SQL & Relational Modeling'] },
      { domain: 'Engineering', skills: ['Testing & Debugging', 'Git & GitHub', 'TypeScript'] },
      { domain: 'Systems', skills: ['Linux', 'Docker', 'PostgreSQL', 'CI/CD Pipelines'] },
    ],
    estimatedBaseHours: 165,
    stages: {
      beginner: {
        focus: 'Core Data Structures, Clean Code & Version Control',
        skills: ['Data Structures & Algorithms', 'Python', 'Git & GitHub', 'Testing & Debugging'],
        milestones: [
          'Solve 60 structured problems across arrays, trees, graphs, and dynamic programming',
          'Write clean unit-tested modules with clear time and space complexity documentation',
          'Practice systematic debugging using stack traces, profiling, and automated tests',
        ],
        practicalProject: 'CLI Task Scheduler & Dependency Graph Resolver with full unit test suite',
        baseHours: 50,
      },
      intermediate: {
        focus: 'Backend Services, Databases & Concurrency Basics',
        skills: ['REST API Design', 'SQL & Relational Modeling', 'PostgreSQL', 'Linux'],
        milestones: [
          'Build a multi-endpoint backend service with pagination, rate limiting, and caching',
          'Optimize slow SQL queries using EXPLAIN ANALYZE and composite indexes',
          'Automate linting, type-checking, and test execution on every commit',
        ],
        practicalProject: 'URL Shortener & Analytics Service supporting rate limits and indexed lookups',
        baseHours: 60,
      },
      advanced: {
        focus: 'Distributed System Design, Observability & Scalability',
        skills: ['System Design', 'Docker', 'CI/CD Pipelines', 'Java'],
        milestones: [
          'Author 3 system design specs covering queues, caching, and failure recovery',
          'Containerize and load-test a service to measure throughput and error budgets',
          'Conduct code reviews emphasizing maintainability and edge-case resilience',
        ],
        practicalProject: 'Distributed Background Job Queue with retries, dead-letter tracking, and metrics',
        baseHours: 55,
      },
    },
    portfolioProjects: [
      {
        title: 'High-Throughput Rate-Limited API Gateway',
        difficulty: 'Intermediate',
        objective: 'Implement token-bucket rate limiting, request logging, and graceful upstream fallback handling.',
        technologies: ['TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'Testing & Debugging'],
        expectedOutcome: 'Benchmark-verified gateway service with unit tests and latency profiling report.',
      },
      {
        title: 'Graph-Based Campus Course Prerequisite Planner',
        difficulty: 'Beginner',
        objective: 'Detect cyclic prerequisites and compute valid semester course plans using topological sorting.',
        technologies: ['Python', 'Data Structures & Algorithms', 'Git & GitHub'],
        expectedOutcome: 'Clean library with 95%+ test coverage and clear algorithmic complexity analysis.',
      },
      {
        title: 'Fault-Tolerant Webhook Delivery Engine',
        difficulty: 'Advanced',
        objective: 'Deliver event payloads reliably with exponential backoff, idempotency keys, and signature verification.',
        technologies: ['Java', 'PostgreSQL', 'Docker', 'System Design', 'CI/CD Pipelines'],
        expectedOutcome: 'Production-styled backend architecture with integration tests and failure-mode docs.',
      },
    ],
  },
  {
    id: 'cybersecurity-analyst',
    title: 'Cybersecurity Analyst',
    tagline: 'Defend networks and web applications through threat modeling, auditing, and incident response.',
    accentColor: '#FF8066',
    coreTechnicalSkills: [
      'Network Security',
      'Threat Modeling',
      'Cloud Networking',
      'Testing & Debugging',
      'REST API Design',
    ],
    recommendedLanguages: ['Python', 'Bash', 'SQL'],
    recommendedTools: ['Linux', 'Wireshark', 'Git & GitHub', 'Docker', 'AWS'],
    domainWeights: [
      { domain: 'Networking', skills: ['Network Security', 'Wireshark', 'Cloud Networking'] },
      { domain: 'AppSec', skills: ['Threat Modeling', 'REST API Design', 'SQL'] },
      { domain: 'Linux & Script', skills: ['Linux', 'Bash', 'Python'] },
      { domain: 'Cloud Defense', skills: ['Docker', 'AWS', 'Git & GitHub'] },
    ],
    estimatedBaseHours: 150,
    stages: {
      beginner: {
        focus: 'Linux Administration, Networking & Packet Analysis',
        skills: ['Linux', 'Bash', 'Network Security', 'Wireshark'],
        milestones: [
          'Configure Linux permissions, SSH hardening, and firewall rules in a local lab',
          'Capture and dissect TCP/HTTP/DNS handshakes using Wireshark',
          'Automate log parsing with Bash and Python scripts',
        ],
        practicalProject: 'Automated SSH & Web Server Anomaly Log Parser with alert summary reports',
        baseHours: 45,
      },
      intermediate: {
        focus: 'OWASP Web Security, Vulnerability Triage & Threat Modeling',
        skills: ['Threat Modeling', 'Python', 'SQL', 'REST API Design'],
        milestones: [
          'Complete 15+ hands-on web vulnerability labs on PortSwigger Web Security Academy',
          'Produce a STRIDE threat model for a realistic student web application',
          'Write clear remediation PRs fixing injection, XSS, and broken access control bugs',
        ],
        practicalProject: 'OWASP Security Audit & Remediation Report for a Sample Full-Stack App',
        baseHours: 55,
      },
      advanced: {
        focus: 'Cloud Security Posture, Container Hardening & Incident Playbooks',
        skills: ['Cloud Networking', 'Docker', 'AWS', 'Git & GitHub'],
        milestones: [
          'Harden Docker images with non-root users, minimal base images, and secret scanning',
          'Audit least-privilege IAM policies and VPC security group boundaries',
          'Author an incident response runbook from detection through post-mortem',
        ],
        practicalProject: 'CI Security Gate & Least-Privilege Cloud Hardening Checklist Toolkit',
        baseHours: 50,
      },
    },
    portfolioProjects: [
      {
        title: 'Security Header & TLS Configuration Auditor',
        difficulty: 'Beginner',
        objective: 'Inspect HTTP security headers (CSP, HSTS, X-Frame-Options) on authorized test targets and output prioritized fixes.',
        technologies: ['Python', 'Network Security', 'Linux', 'Git & GitHub'],
        expectedOutcome: 'CLI security scanner with clear JSON/Markdown reports and zero external vulnerabilities.',
      },
      {
        title: 'STRIDE Threat Model & Remediation Playbook',
        difficulty: 'Intermediate',
        objective: 'Map trust boundaries, attack surfaces, and mitigations for a campus student portal.',
        technologies: ['Threat Modeling', 'REST API Design', 'SQL', 'Docker'],
        expectedOutcome: 'Comprehensive architecture security review matching enterprise AppSec standards.',
      },
      {
        title: 'Container & Secret Hygiene CI Pipeline',
        difficulty: 'Advanced',
        objective: 'Build an automated pre-merge pipeline that flags leaked keys, vulnerable packages, and root containers.',
        technologies: ['Bash', 'Docker', 'Git & GitHub', 'AWS'],
        expectedOutcome: 'Reusable DevSecOps template with documented false-positive handling and triage steps.',
      },
    ],
  },
  {
    id: 'ui-ux-designer',
    title: 'UI/UX Designer',
    tagline: 'Craft accessible, research-backed interfaces, design systems, and high-converting flows.',
    accentColor: '#C7F36B',
    coreTechnicalSkills: [
      'User Research',
      'Wireframing & Prototyping',
      'Responsive Web Design',
      'Frontend Architecture',
      'A/B Experimentation',
    ],
    recommendedLanguages: ['HTML/CSS', 'JavaScript'],
    recommendedTools: ['Figma', 'Tailwind CSS', 'React', 'Git & GitHub'],
    domainWeights: [
      { domain: 'Research', skills: ['User Research', 'A/B Experimentation'] },
      { domain: 'Craft & Systems', skills: ['Figma', 'Wireframing & Prototyping'] },
      { domain: 'Web Polish', skills: ['Responsive Web Design', 'HTML/CSS', 'Tailwind CSS'] },
      { domain: 'Handoff', skills: ['Frontend Architecture', 'React', 'Git & GitHub'] },
    ],
    estimatedBaseHours: 135,
    stages: {
      beginner: {
        focus: 'Visual Hierarchy, Typography, Accessibility & Figma Fluency',
        skills: ['Figma', 'Wireframing & Prototyping', 'Responsive Web Design'],
        milestones: [
          'Run heuristic audits on 3 student-facing apps using NN/g usability principles',
          'Build an Auto Layout component library with accessible WCAG AA contrast ratios',
          'Design mobile-first and desktop wireframes for a core 5-screen user journey',
        ],
        practicalProject: 'College Scholarship Discovery Redesign — Mobile & Desktop Interactive Prototype',
        baseHours: 40,
      },
      intermediate: {
        focus: 'User Research Synthesis, Interactive Prototypes & Design Tokens',
        skills: ['User Research', 'HTML/CSS', 'Tailwind CSS', 'A/B Experimentation'],
        milestones: [
          'Conduct 6 structured usability interviews and synthesize affinity maps',
          'Document spacing, color, and typography tokens ready for engineering handoff',
          'Validate two onboarding flows with task completion time benchmarks',
        ],
        practicalProject: 'Usability-Tested Multi-Step Student Event Registration Flow & Token Spec',
        baseHours: 50,
      },
      advanced: {
        focus: 'Design-to-Code Collaboration & Scalable Design Systems',
        skills: ['Frontend Architecture', 'React', 'JavaScript', 'Git & GitHub'],
        milestones: [
          'Translate interactive Figma components into accessible HTML/CSS/React specs',
          'Audit keyboard navigation, focus states, and reduced-motion ergonomics',
          'Publish 2 deep-dive case studies detailing problem framing, trade-offs, and metrics',
        ],
        practicalProject: 'Live Cross-Platform Component System with Accessibility Audit & Case Study',
        baseHours: 45,
      },
    },
    portfolioProjects: [
      {
        title: 'Accessible Campus Healthcare Booking Experience',
        difficulty: 'Beginner',
        objective: 'Simplify clinic appointment booking for students with high-contrast layouts and zero form confusion.',
        technologies: ['Figma', 'Wireframing & Prototyping', 'Responsive Web Design'],
        expectedOutcome: 'Clickable desktop + mobile prototype with full WCAG contrast documentation.',
      },
      {
        title: 'Usability Study & Redesign of a Placement Portal',
        difficulty: 'Intermediate',
        objective: 'Interview 6 final-year students, isolate friction points, and validate a streamlined application tracker.',
        technologies: ['User Research', 'Figma', 'A/B Experimentation'],
        expectedOutcome: 'End-to-end UX case study demonstrating measurable reduction in task completion steps.',
      },
      {
        title: 'Design Token Kit & Interactive React Showcase',
        difficulty: 'Advanced',
        objective: 'Bridge design and engineering by shipping a live token-driven UI kit with keyboard accessibility.',
        technologies: ['Figma', 'HTML/CSS', 'Tailwind CSS', 'React'],
        expectedOutcome: 'Production-grade design system documentation paired with live interactive components.',
      },
    ],
  },
  {
    id: 'cloud-engineer',
    title: 'Cloud Engineer',
    tagline: 'Architect reliable, automated, and cost-efficient cloud infrastructure and delivery pipelines.',
    accentColor: '#375CFF',
    coreTechnicalSkills: [
      'Cloud Networking',
      'CI/CD Pipelines',
      'System Design',
      'Network Security',
      'SQL & Relational Modeling',
    ],
    recommendedLanguages: ['Bash', 'Python', 'Go'],
    recommendedTools: ['Linux', 'Docker', 'Kubernetes', 'AWS', 'Google Cloud', 'Git & GitHub'],
    domainWeights: [
      { domain: 'Linux & Net', skills: ['Linux', 'Bash', 'Cloud Networking', 'Network Security'] },
      { domain: 'Containers', skills: ['Docker', 'Kubernetes'] },
      { domain: 'Cloud & IaC', skills: ['AWS', 'Google Cloud', 'Python', 'Go'] },
      { domain: 'Delivery', skills: ['CI/CD Pipelines', 'Git & GitHub', 'System Design'] },
    ],
    estimatedBaseHours: 160,
    stages: {
      beginner: {
        focus: 'Linux Systems, Networking & Containerization',
        skills: ['Linux', 'Bash', 'Docker', 'Git & GitHub'],
        milestones: [
          'Master Linux systemd services, networking diagnostics, and shell scripting',
          'Package a multi-container web + database stack with minimal Dockerfiles',
          'Automate build and lint workflows with continuous integration checks',
        ],
        practicalProject: 'Multi-Container Student Portal Stack with automated healthchecks & backup script',
        baseHours: 48,
      },
      intermediate: {
        focus: 'Cloud Architecture, IAM Security & Automated Delivery',
        skills: ['Cloud Networking', 'CI/CD Pipelines', 'AWS', 'Google Cloud', 'Python'],
        milestones: [
          'Design segmented VPC subnets, load balancers, and least-privilege IAM roles',
          'Build a zero-downtime CI/CD pipeline deploying container builds cleanly',
          'Implement structured logging, alerts, and budget caps to prevent cloud bill spikes',
        ],
        practicalProject: 'Automated Zero-Downtime Deployment Pipeline with Health Probes & Rollback',
        baseHours: 58,
      },
      advanced: {
        focus: 'Kubernetes Orchestration, Resilience & High-Availability Design',
        skills: ['Kubernetes', 'System Design', 'Network Security', 'Go'],
        milestones: [
          'Deploy stateless workloads on Kubernetes with readiness probes and autoscaling',
          'Simulate failure scenarios and write a clear disaster recovery runbook',
          'Optimize compute sizing and caching layers for predictable cost per request',
        ],
        practicalProject: 'Auto-Scaling Cloud-Native Microservice Cluster with Observability Dashboard',
        baseHours: 54,
      },
    },
    portfolioProjects: [
      {
        title: 'Dockerized Multi-Service Web Stack & Backup Automation',
        difficulty: 'Beginner',
        objective: 'Run a reverse proxy, API, and PostgreSQL database locally with automated scheduled dumps and health checks.',
        technologies: ['Linux', 'Bash', 'Docker', 'Git & GitHub'],
        expectedOutcome: 'One-command reproducible infrastructure repository with architecture diagram.',
      },
      {
        title: 'Automated CI/CD Release Pipeline with Canary Checks',
        difficulty: 'Intermediate',
        objective: 'Automate testing, image scanning, staging deploys, and rollback triggers on every pull request.',
        technologies: ['Docker', 'CI/CD Pipelines', 'Google Cloud', 'Python'],
        expectedOutcome: 'Working delivery workflow cutting manual deployment steps to zero.',
      },
      {
        title: 'Resilient Kubernetes Workload & Cost Architecture',
        difficulty: 'Advanced',
        objective: 'Configure horizontal pod autoscaling, resource quotas, and network policies for an API workload.',
        technologies: ['Kubernetes', 'AWS', 'Cloud Networking', 'System Design'],
        expectedOutcome: 'Production-ready manifests, load-test results, and Well-Architected review memo.',
      },
    ],
  },
  {
    id: 'product-manager',
    title: 'Product Manager',
    tagline: 'Discover high-leverage user problems, align teams, and ship measurable product outcomes.',
    accentColor: '#FF8066',
    coreTechnicalSkills: [
      'Product Strategy',
      'User Research',
      'A/B Experimentation',
      'SQL & Relational Modeling',
      'Wireframing & Prototyping',
    ],
    recommendedLanguages: ['SQL', 'Python'],
    recommendedTools: ['Figma', 'Jira', 'Tableau', 'Postman', 'Git & GitHub'],
    domainWeights: [
      { domain: 'Strategy', skills: ['Product Strategy', 'Jira'] },
      { domain: 'Discovery', skills: ['User Research', 'Wireframing & Prototyping', 'Figma'] },
      { domain: 'Analytics', skills: ['SQL', 'SQL & Relational Modeling', 'A/B Experimentation', 'Tableau'] },
      { domain: 'Tech Fluency', skills: ['Postman', 'Git & GitHub', 'Python'] },
    ],
    estimatedBaseHours: 130,
    stages: {
      beginner: {
        focus: 'Product Discovery, User Interviews & Structured PRDs',
        skills: ['Product Strategy', 'User Research', 'Wireframing & Prototyping', 'Figma'],
        milestones: [
          'Conduct 8 discovery interviews around a campus pain point without leading questions',
          'Write a sharp 2-page PRD defining user segments, north-star metric, and non-goals',
          'Sketch low-fidelity user flows in Figma to align engineering and design early',
        ],
        practicalProject: 'Product Teardown & 1-Quarter Feature PRD for an Indian EdTech or FinTech App',
        baseHours: 40,
      },
      intermediate: {
        focus: 'Product Analytics, SQL Funnels & Experiment Design',
        skills: ['SQL', 'SQL & Relational Modeling', 'A/B Experimentation', 'Jira'],
        milestones: [
          'Query activation, retention, and funnel conversion metrics directly using SQL',
          'Design an A/B experiment spec with guardrail metrics and rollout criteria',
          'Run a structured RICE prioritization workshop balancing impact vs effort',
        ],
        practicalProject: 'Activation Funnel Diagnostics & Prioritized Experimentation Backlog',
        baseHours: 48,
      },
      advanced: {
        focus: 'Technical Fluency, Go-To-Market & Cross-Functional Shipping',
        skills: ['Tableau', 'Postman', 'Git & GitHub', 'Python'],
        milestones: [
          'Inspect REST API payloads in Postman to understand technical constraints firsthand',
          'Build a launch checklist covering analytics instrumentation, QA, and user comms',
          'Present a post-launch impact review comparing actual KPI movement vs hypothesis',
        ],
        practicalProject: '0-to-1 Campus Product Launch Playbook with Live KPI Dashboard & Retro',
        baseHours: 42,
      },
    },
    portfolioProjects: [
      {
        title: 'Campus Club Discovery PRD & Prototype Spec',
        difficulty: 'Beginner',
        objective: 'Define the problem, user personas, wireframes, and success metrics for a unified college club hub.',
        technologies: ['Product Strategy', 'User Research', 'Figma'],
        expectedOutcome: 'Interview-ready PRD paired with clickable flow diagrams and risk log.',
      },
      {
        title: 'Onboarding Drop-Off SQL Funnel & A/B Plan',
        difficulty: 'Intermediate',
        objective: 'Diagnose a 40% sign-up drop-off using cohort SQL queries and specify 3 prioritized experiments.',
        technologies: ['SQL', 'A/B Experimentation', 'Tableau'],
        expectedOutcome: 'Data-backed diagnostic report with clear hypothesis trees and guardrail metrics.',
      },
      {
        title: 'API-First Feature Launch & Telemetry Blueprint',
        difficulty: 'Advanced',
        objective: 'Partner with technical constraints to scope an MVP integration, event tracking schema, and GTM rollout.',
        technologies: ['Product Strategy', 'Postman', 'Jira', 'SQL'],
        expectedOutcome: 'Complete launch dossier ready for APM and product management case interviews.',
      },
    ],
  },
];

function normalizeToken(value: string): string {
  return value.trim().toLowerCase();
}

export function findCareerBlueprint(
  careerPathId: string,
  customGoalLabel?: string
): CareerPathBlueprint {
  const exact = CAREER_PATH_BLUEPRINTS.find((bp) => bp.id === careerPathId);
  if (exact) return exact;

  // Custom career goal — intelligently derive a balanced blueprint anchored to the user's goal text
  const label = (customGoalLabel || 'Custom Tech Career').trim();
  const lower = label.toLowerCase();

  let base = CAREER_PATH_BLUEPRINTS[3]; // Software Engineer default
  if (lower.includes('ai') || lower.includes('ml') || lower.includes('llm') || lower.includes('nlp') || lower.includes('robotics')) {
    base = CAREER_PATH_BLUEPRINTS[0];
  } else if (lower.includes('data') || lower.includes('analy') || lower.includes('quant') || lower.includes('bi')) {
    base = CAREER_PATH_BLUEPRINTS[1];
  } else if (lower.includes('web') || lower.includes('front') || lower.includes('full') || lower.includes('mobile') || lower.includes('app')) {
    base = CAREER_PATH_BLUEPRINTS[2];
  } else if (lower.includes('sec') || lower.includes('cyber') || lower.includes('hack') || lower.includes('soc')) {
    base = CAREER_PATH_BLUEPRINTS[4];
  } else if (lower.includes('design') || lower.includes('ux') || lower.includes('ui') || lower.includes('brand')) {
    base = CAREER_PATH_BLUEPRINTS[5];
  } else if (lower.includes('cloud') || lower.includes('devops') || lower.includes('sre') || lower.includes('infra')) {
    base = CAREER_PATH_BLUEPRINTS[6];
  } else if (lower.includes('product') || lower.includes('pm') || lower.includes('founder') || lower.includes('growth') || lower.includes('consult')) {
    base = CAREER_PATH_BLUEPRINTS[7];
  }

  return {
    ...base,
    id: 'custom',
    title: label,
    tagline: `Tailored skill progression and portfolio roadmap adapted for ${label}.`,
  };
}

export function matchVerifiedResource(
  skillName: string,
  careerPathId: string
): VerifiedResourceItem {
  const lower = normalizeToken(skillName);
  const directSkill = VERIFIED_RESOURCE_LIBRARY.find((res) =>
    res.skills.some((s) => normalizeToken(s) === lower || normalizeToken(s).includes(lower) || lower.includes(normalizeToken(s)))
  );
  if (directSkill) return directSkill;

  const careerMatch = VERIFIED_RESOURCE_LIBRARY.find((res) =>
    res.careers.includes(careerPathId)
  );
  return careerMatch ?? VERIFIED_RESOURCE_LIBRARY[VERIFIED_RESOURCE_LIBRARY.length - 3]; // roadmap.sh fallback
}

export function buildRuleBasedCareerPlan(
  assessment: CareerSkillAssessment,
  fallbackReason?: string
): CareerIntelligencePlan {
  const blueprint = findCareerBlueprint(assessment.careerPathId, assessment.customCareerGoal);
  const targetGoalTitle =
    assessment.careerPathId === 'custom' && assessment.customCareerGoal.trim()
      ? assessment.customCareerGoal.trim()
      : blueprint.title;

  const weeklyHours = Math.max(2, Math.min(40, assessment.weeklyHours || 8));

  // Build proficiency lookup across all entered skills, languages, and tools
  const studentProficiencyMap = new Map<string, { label: string; level: SkillProficiencyLevel }>();
  for (const entry of assessment.skills) {
    studentProficiencyMap.set(normalizeToken(entry.name), {
      label: entry.name,
      level: entry.proficiency,
    });
  }

  const allBenchmarks = Array.from(
    new Set([
      ...blueprint.coreTechnicalSkills,
      ...blueprint.recommendedLanguages,
      ...blueprint.recommendedTools,
    ])
  );

  const existingStrengths: SkillGapAnalysisResult['existingStrengths'] = [];
  const skillsToImprove: SkillGapAnalysisResult['skillsToImprove'] = [];
  const missingSkills: SkillGapAnalysisResult['missingSkills'] = [];

  for (const reqSkill of allBenchmarks) {
    const match = studentProficiencyMap.get(normalizeToken(reqSkill));
    if (!match) {
      const isCore = blueprint.coreTechnicalSkills.includes(reqSkill);
      missingSkills.push({
        skill: reqSkill,
        priority: isCore ? 'High' : 'Medium',
        reason: isCore
          ? `Core competency required across ${targetGoalTitle} interviews and production workflows.`
          : `Widely used language or tool that accelerates delivery in ${targetGoalTitle} teams.`,
      });
    } else if (match.level === 'Beginner') {
      skillsToImprove.push({
        skill: match.label,
        currentLevel: match.level,
        targetLevel: 'Proficient',
        action: `Move from Beginner syntax familiarity to building 1 end-to-end project using ${match.label}.`,
      });
    } else if (match.level === 'Intermediate') {
      existingStrengths.push({
        skill: match.label,
        level: match.level,
        note: `Solid working foundation in ${match.label}; ready to deepen through real-world projects.`,
      });
      if (blueprint.coreTechnicalSkills.includes(reqSkill)) {
        skillsToImprove.push({
          skill: match.label,
          currentLevel: match.level,
          targetLevel: 'Advanced',
          action: `Push ${match.label} to production depth with testing, trade-off analysis, and review.`,
        });
      }
    } else {
      existingStrengths.push({
        skill: match.label,
        level: match.level,
        note: `Strong ${match.level.toLowerCase()} readiness directly aligned with ${targetGoalTitle} expectations.`,
      });
    }
  }

  // Also credit extra skills the student listed even if outside the benchmark list
  for (const entry of assessment.skills) {
    const inBenchmark = allBenchmarks.some(
      (b) => normalizeToken(b) === normalizeToken(entry.name)
    );
    if (!inBenchmark && (entry.proficiency === 'Proficient' || entry.proficiency === 'Advanced')) {
      existingStrengths.push({
        skill: entry.name,
        level: entry.proficiency,
        note: `Transferable ${entry.category.toLowerCase()} strength that differentiates your ${targetGoalTitle} portfolio.`,
      });
    }
  }

  // Transparent Baseline Assessed-Skills Readiness (35% weight of overall 100% readiness, no artificial floor)
  const benchmarkPoints = allBenchmarks.reduce((acc, reqSkill) => {
    const match = studentProficiencyMap.get(normalizeToken(reqSkill));
    if (!match) return acc;
    return acc + PROFICIENCY_SCORE[match.level];
  }, 0);
  const assessedRatio =
    allBenchmarks.length > 0
      ? Math.min(1, benchmarkPoints / (allBenchmarks.length * 100))
      : 0;
  const baselineReadinessScore = Math.max(0, Math.min(35, Math.round(assessedRatio * 35)));
  const readinessScore = baselineReadinessScore;

  // Domain radar / comparison metrics
  const domainScores = blueprint.domainWeights.map((dom) => {
    const earned = dom.skills.reduce((sum, s) => {
      const m = studentProficiencyMap.get(normalizeToken(s));
      return sum + (m ? PROFICIENCY_SCORE[m.level] : 0);
    }, 0);
    const current = Math.round(earned / Math.max(1, dom.skills.length));
    return {
      domain: dom.domain,
      currentScore: current,
      targetScore: 85,
    };
  });

  // Recommended Learning Priorities (top 5 ranked gaps + skills to deepen)
  const prioritySkills = [
    ...missingSkills.filter((m) => m.priority === 'High').map((m) => ({
      skill: m.skill,
      rationale: m.reason,
      urgency: 'Immediate' as const,
    })),
    ...skillsToImprove.slice(0, 2).map((s) => ({
      skill: s.skill,
      rationale: s.action,
      urgency: 'Next Up' as const,
    })),
    ...missingSkills.filter((m) => m.priority === 'Medium').map((m) => ({
      skill: m.skill,
      rationale: m.reason,
      urgency: 'Consolidate' as const,
    })),
  ].slice(0, 6);

  // Adapt Roadmap Duration mathematically to weeklyHours & existing proficiency
  const proficiencyDiscount = Math.min(0.35, assessedRatio * 0.35);
  const stageConfigs: Array<{
    key: 'beginner' | 'intermediate' | 'advanced';
    stage: CareerRoadmapStage['stage'];
    title: string;
  }> = [
    { key: 'beginner', stage: 'Beginner', title: blueprint.stages.beginner.focus },
    { key: 'intermediate', stage: 'Intermediate', title: blueprint.stages.intermediate.focus },
    { key: 'advanced', stage: 'Advanced', title: blueprint.stages.advanced.focus },
  ];

  const roadmapStages: CareerRoadmapStage[] = stageConfigs.map(({ key, stage, title }) => {
    const cfg = blueprint.stages[key];
    const adjustedHours = Math.max(
      12,
      Math.round(cfg.baseHours * (1 - (key === 'beginner' ? proficiencyDiscount : proficiencyDiscount * 0.5)))
    );
    const estimatedWeeks = Math.max(2, Math.ceil(adjustedHours / weeklyHours));
    return {
      id: `stage-${key}`,
      stage,
      title,
      estimatedWeeks,
      estimatedHours: adjustedHours,
      focusSkills: cfg.skills,
      practicalProject: cfg.practicalProject,
      milestones: cfg.milestones.map((m, idx) => ({
        id: `ms-${key}-${idx + 1}`,
        label: m,
        completed: false,
      })),
    };
  });

  // Generate 6-Week Actionable Weekly Learning Plan adapted to gaps + weeklyHours
  const orderedLearningQueue = [
    ...missingSkills.slice(0, 4).map((m) => ({ skill: m.skill, stage: 'Beginner' as const })),
    ...skillsToImprove.slice(0, 3).map((s) => ({ skill: s.skill, stage: 'Intermediate' as const })),
    ...blueprint.stages.advanced.skills.slice(0, 3).map((s) => ({ skill: s, stage: 'Advanced' as const })),
  ];

  const uniqueQueue: Array<{ skill: string; stage: 'Beginner' | 'Intermediate' | 'Advanced' }> = [];
  const seenQueue = new Set<string>();
  for (const item of orderedLearningQueue) {
    const key = normalizeToken(item.skill);
    if (!seenQueue.has(key)) {
      seenQueue.add(key);
      uniqueQueue.push(item);
    }
  }
  while (uniqueQueue.length < 6) {
    const fallbackSkill =
      allBenchmarks[uniqueQueue.length % allBenchmarks.length] ?? 'System Design';
    uniqueQueue.push({
      skill: fallbackSkill,
      stage: uniqueQueue.length < 2 ? 'Beginner' : uniqueQueue.length < 4 ? 'Intermediate' : 'Advanced',
    });
  }

  const weeklyPlan: WeeklyLearningTask[] = uniqueQueue.slice(0, 6).map((item, idx) => {
    const weekNumber = idx + 1;
    const res = matchVerifiedResource(item.skill, blueprint.id);
    const taskHours = Math.max(2, Math.round(weeklyHours * 0.85));
    return {
      id: `week-task-${weekNumber}`,
      weekNumber,
      stage: item.stage,
      skillToLearn: item.skill,
      learningObjective: `Build reliable working competence in ${item.skill} applied to ${targetGoalTitle} scenarios.`,
      practiceActivity:
        weekNumber <= 2
          ? `Follow the ${res.title} core walkthrough and build a small ${item.skill} mini-exercise (~${taskHours} hrs) committed to GitHub.`
          : weekNumber <= 4
            ? `Apply ${item.skill} inside a real module for your ${targetGoalTitle} capstone project (~${taskHours} hrs) with documented edge cases.`
            : `Review and harden your ${item.skill} implementation with benchmarks, peer feedback, and a short write-up (~${taskHours} hrs).`,
      suggestedResourceTitle: res.title,
      suggestedResourceUrl: res.url,
      suggestedResourceProvider: res.provider,
      estimatedHours: taskHours,
      completed: false,
    };
  });

  // Portfolio Projects adapted to student goal
  const portfolioProjects: PortfolioProjectIdea[] = blueprint.portfolioProjects.map((proj, idx) => ({
    ...proj,
    id: `proj-${blueprint.id}-${idx + 1}`,
  }));

  const totalEstimatedWeeks = roadmapStages.reduce((s, st) => s + st.estimatedWeeks, 0);

  return {
    id: `plan-${Date.now()}`,
    generatedAt: new Date().toISOString(),
    source: 'rule-based',
    modelUsed: null,
    fallbackNotice:
      fallbackReason ||
      'Generated using INTERACTUP’s transparent rule-based competency engine (no live AI service invoked).',
    careerGoalTitle: targetGoalTitle,
    careerPathId: assessment.careerPathId,
    weeklyHours,
    totalEstimatedWeeks,
    readinessScore,
    baselineReadinessScore,
    executiveSummary: `Based on your ${assessment.skills.length} assessed skills and ${weeklyHours} hrs/week pace, your starting readiness baseline is ${readinessScore}% for ${targetGoalTitle}. Complete weekly learning tasks, close skill gaps, and ship portfolio projects to raise your score toward 100%.`,
    gapAnalysis: {
      existingStrengths: existingStrengths.slice(0, 6),
      missingSkills: missingSkills.slice(0, 6),
      skillsToImprove: skillsToImprove.slice(0, 5),
      learningPriorities: prioritySkills,
      suggestedProjectHighlights: portfolioProjects.map((p) => p.title),
    },
    domainScores,
    roadmapStages,
    weeklyPlan,
    portfolioProjects,
    masteredSkillNames: existingStrengths
      .filter((s) => s.level === 'Proficient' || s.level === 'Advanced')
      .map((s) => s.skill),
    completedGapSkillNames: [],
    completedProjectIds: [],
  };
}

export function generateExtraPortfolioProjects(
  careerPathId: string,
  customCareerGoal: string,
  existingTitles: string[]
): PortfolioProjectIdea[] {
  const blueprint = findCareerBlueprint(careerPathId, customCareerGoal);
  const goalTitle =
    careerPathId === 'custom' && customCareerGoal.trim()
      ? customCareerGoal.trim()
      : blueprint.title;

  const extraPool: Omit<PortfolioProjectIdea, 'id'>[] = [
    {
      title: `Open-Source ${goalTitle} Starter Kit & Benchmark Suite`,
      difficulty: 'Intermediate',
      objective: `Create a clean, documented starter repository demonstrating best practices for Indian college students entering ${goalTitle}.`,
      technologies: [...blueprint.recommendedLanguages.slice(0, 2), ...blueprint.recommendedTools.slice(0, 2)],
      expectedOutcome: 'Public GitHub template with reproducible setup scripts, tests, and clear README architecture notes.',
    },
    {
      title: `Campus Impact Case Study: Solving a Real ${goalTitle} Bottleneck`,
      difficulty: 'Advanced',
      objective: `Identify an operational friction point at your college and deliver a measurable, peer-tested ${goalTitle} prototype.`,
      technologies: [...blueprint.coreTechnicalSkills.slice(0, 2), ...blueprint.recommendedTools.slice(0, 2)],
      expectedOutcome: 'Live demo, before/after metrics, and a 2-minute video walkthrough ready for recruiter portfolios.',
    },
  ];

  const existingLower = new Set(existingTitles.map((t) => t.toLowerCase()));
  return extraPool
    .filter((p) => !existingLower.has(p.title.toLowerCase()))
    .map((p, idx) => ({
      ...p,
      id: `proj-extra-${Date.now()}-${idx}`,
    }));
}
