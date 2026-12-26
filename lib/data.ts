export interface Shot {
  src: string
  alt: string
  caption: string
  width: number
  height: number
  /** Wide layouts only: span both columns. The first shot always does. */
  full?: boolean
}

export interface Project {
  id: string
  slug: string
  title: string
  description: string
  shortDescription: string
  year: string
  role?: string
  tech: string[]
  github?: string
  demo?: string
  devpost?: string
  npm?: string
  shots?: { kind: "phone" | "wide"; items: Shot[] }
  highlights: string[]
  problem?: string
  contributions?: string
  challenges?: string
  image?: string
}

export interface ExperienceItem {
  id: string
  title: string
  company: string
  location: string
  period: string
  description: string[]
  skills?: string[]
}

export interface SkillCategory {
  name: string
  skills: string[]
}

export interface PersonalInfo {
  name: string
  role: string
  location: string
  email: string
  linkedin: string
  github: string
  resume: string
  bio: string
  headline: string
  quickFacts: {
    education: string
    location: string
    lookingFor: string
    learning: string
  }
}

export const personalInfo: PersonalInfo = {
  name: "Nurlan Mammadli",
  role: "Computer Science Student & Software Engineer",
  location: "Orlando, Florida, United States",
  email: "nurlanmmadli1@gmail.com",
  linkedin: "https://linkedin.com/in/nurlan-mammadli",
  github: "https://github.com/nurlanmnn",
  resume: "/Nurlan_Mammadli_Resume.pdf",
  bio: "I'm finishing a Computer Science degree at the University of Central Florida (May 2027). I build native iOS apps, full-stack products, and AI developer tooling. This past summer I built an LLM-powered pull-request review pipeline at Brown & Brown; one of my apps is live on the App Store.",
  headline:
    "Software engineer · CS @ UCF ’27 · iOS, full-stack, AI tooling",
  quickFacts: {
    education: "B.S. Computer Science @ UCF (Expected May 2027)",
    location: "Orlando, Florida",
    lookingFor: "New-grad software engineering roles, 2027",
    learning: "AI/ML, native iOS, hackathon-grade full stack",
  },
}

export const projects: Project[] = [
  {
    id: "6",
    slug: "plantbug",
    title: "Plantbug",
    description:
      "An open-source CLI and GitHub Action that plants realistic bugs in the lines a pull request changed, reruns the tests, and reports the bugs they miss. Built for code written by AI agents.",
    shortDescription:
      "Plants bugs in a pull request to see if its tests notice. In an 18-PR pilot, tests missed 56 of 120.",
    year: "Dec 2026–Present",
    role: "Open Source",
    tech: ["TypeScript", "Node.js", "GitHub Actions", "Claude API", "OpenAI API", "Ollama", "Vitest"],
    github: "https://github.com/nurlanmnn/plantbug",
    npm: "https://www.npmjs.com/package/plantbug",
    shots: {
      kind: "wide",
      items: [
        {
          src: "/projects/plantbug/report.webp",
          width: 2400,
          height: 1240,
          alt: "Terminal output of plantbug demo: the tests caught 1 of 3 planted bugs. Two missed bugs follow, each with its diff and what it would do in production: unknown codes silently accepted, and $50 orders losing the discount.",
          caption: "The built-in demo, npx plantbug demo. It needs no API key",
        },
      ],
    },
    highlights: [
      "Published on npm, with a GitHub Action and an agent skill",
      "Pilot on 18 public pull requests: existing tests caught 64 of 120 planted bugs and missed 56",
      "Median check took 27 seconds and cost half a cent",
      "Supports Vitest, Jest, and pytest, or any custom test command",
      "Runs on Anthropic, OpenAI, or local Ollama models with your own key",
    ],
    problem:
      "When the same AI agent writes the code and its tests, passing tests don’t prove much. Coverage shows that a line ran, not that a test would fail if the line were wrong.",
    contributions:
      "Built a tool that reads a branch’s diff, asks an LLM for a handful of realistic bugs in the changed lines, and runs only the relevant tests on each one in a throwaway Git worktree. It posts one pull request comment with up to three missed bugs, each as a small diff and what it would do in production. It can also write a prompt that hands the missed bugs to a coding agent.",
    challenges:
      "Making the result trustworthy. Bugs that don’t compile or change nothing are dropped, so a build failure never counts as a catch. When an agent adds a missing test, it only counts if it passes on the original code, fails on the planted bug, and leaves the source untouched.",
  },
  {
    id: "1",
    slug: "schema-sentinel",
    title: "Schema Sentinel",
    description:
      "An AI-assisted pipeline for an Army-sponsored UCF Senior Design project that classifies Protobuf schema changes, finds affected code across Python, TypeScript, and C#, and drafts patches for human review.",
    shortDescription:
      "Finds code broken by Protobuf schema changes: 137 of 137 known sites located.",
    year: "Aug 2026–Present",
    role: "UCF Senior Design",
    tech: [
      "Python",
      "TypeScript",
      "C#",
      "Protocol Buffers",
      "Tree-sitter",
      "Gemma",
      "NVIDIA API",
    ],
    github: "https://github.com/nurlanmnn/schema-sentinel-lab",
    shots: {
      kind: "wide",
      items: [
        {
          src: "/projects/schema-sentinel/pipeline.webp",
          width: 3200,
          height: 1200,
          alt: "Five-step pipeline: detect the schema change, locate impacted code, draft a patch, validate it, then human review. A repair loop feeds validation failures back to patch drafting.",
          caption: "The pipeline, with a bounded repair loop and a human at the end",
        },
        {
          src: "/projects/schema-sentinel/testbed.webp",
          width: 2000,
          height: 1520,
          alt: "One VehicleTelemetry Protobuf schema generates bindings for Python, TypeScript, and C# mock services that pass encoded messages in a round trip.",
          caption: "The testbed: one schema, three runtimes",
        },
        {
          src: "/projects/schema-sentinel/results.webp",
          width: 2000,
          height: 1520,
          alt: "Bar chart of validated patches out of 8 cases: Ministral 3 8B 0, Laguna 2, Nemotron Ultra 5, Gemma 4 31B 6, Gemma with repair loop 7.",
          caption: "Validated LLM patches out of 8 (development numbers)",
        },
        {
          src: "/projects/schema-sentinel/review.webp",
          width: 2560,
          height: 2000,
          full: true,
          alt: "Review page for a passed patch: the intended behavior, the start of the diff, and a form for the reviewer's name, reason, and decision.",
          caption: "The review page a person signs off on. Nothing merges by itself",
        },
      ],
    },
    highlights: [
      "Classifies Protobuf schema changes and traces impact across Python, TypeScript, and C#",
      "20-case migration benchmark located 137/137 known impacted code sites",
      "Compiler-feedback repair loop raised validated LLM patches from 6/8 to 7/8",
      "Drafts patches for human review in an Army-sponsored senior design workflow",
    ],
    problem:
      "Protobuf schema migrations can silently break client code across multiple languages; teams need reliable impact analysis and assisted patching before changes ship.",
    contributions:
      "Built an AI-assisted pipeline that classifies schema diffs, uses Tree-sitter to find affected code paths, and drafts patches via LLM workflows with human review. Created a 20-case migration benchmark and added a compiler-feedback repair loop to improve patch validation.",
    challenges:
      "Finding all cross-language call sites accurately while keeping LLM-generated patches compile-ready without fully automated merge risk.",
  },
  {
    id: "2",
    slug: "pickup-ucf",
    title: "PickUp UCF",
    description:
      "A native iOS app for UCF students to discover, create, join, and chat in pickup sports sessions with UCF email verification and real-time data. Released on the App Store.",
    shortDescription:
      "Native iOS app for UCF pickup sports, live on the App Store.",
    year: "Oct 2025–Present",
    role: "Personal Project · App Store",
    tech: [
      "Swift",
      "SwiftUI",
      "Supabase",
      "PostgreSQL",
      "Edge Functions",
    ],
    demo: "https://apps.apple.com/us/app/pickup-ucf/id6810728702",
    shots: {
      kind: "phone",
      items: [
        {
          src: "/projects/pickup-ucf/discover.webp",
          width: 720,
          height: 1536,
          alt: "Discover screen listing tonight's games, with a countdown and 8 of 10 players joined.",
          caption: "Discover games",
        },
        {
          src: "/projects/pickup-ucf/detail.webp",
          width: 720,
          height: 1536,
          alt: "Basketball game screen with a court diagram, start time, and player roster.",
          caption: "Game and roster",
        },
        {
          src: "/projects/pickup-ucf/map.webp",
          width: 720,
          height: 1536,
          alt: "Campus map with a pin for each upcoming game.",
          caption: "Map view",
        },
        {
          src: "/projects/pickup-ucf/chat.webp",
          width: 720,
          height: 1536,
          alt: "Group chat between players in a game.",
          caption: "Session chat",
        },
      ],
    },
    highlights: [
      "Released on the App Store for UCF students",
      "Native iOS app with UCF email verification and real-time data",
      "Map-based discovery, recurring sessions, and waitlists",
      "APNs push notifications and Live Activities via Supabase",
    ],
    problem:
      "UCF students needed a convenient way to organize and join pickup sports games on campus.",
    contributions:
      "Developed a native iOS app using Swift and SwiftUI with a Supabase backend and shipped it on the App Store. Implemented UCF email verification, map-based discovery, recurring sessions, waitlists, APNs push notifications, Live Activities, and real-time chat for session participants.",
    challenges:
      "Integrating Supabase Auth, Realtime, and Edge Functions into a polished native iOS experience while handling push notifications, Live Activities, and App Store release requirements reliably.",
  },
  {
    id: "3",
    slug: "roomate",
    title: "Roomate",
    description:
      "A household app for shared expenses, settlements, shopping lists, events, chores, and invite-code access.",
    shortDescription:
      "Household coordination app for shared expenses, chores, and settlements.",
    year: "Dec 2025–Present",
    role: "Personal Project",
    tech: [
      "TypeScript",
      "React Native",
      "Expo",
      "Node.js",
      "Express",
      "MongoDB",
      "JWT",
    ],
    github: "https://github.com/nurlanmnn/roomate",
    shots: {
      kind: "phone",
      items: [
        {
          src: "/projects/roomate/home.webp",
          width: 720,
          height: 1536,
          alt: "Home screen for Flat 4B: you are owed 86 euros, today's chore, shopping list, and upcoming events.",
          caption: "Household home",
        },
        {
          src: "/projects/roomate/money.webp",
          width: 720,
          height: 1536,
          alt: "Money screen with this month's spending, balances with each roommate, and recent expenses.",
          caption: "Balances and expenses",
        },
        {
          src: "/projects/roomate/shopping.webp",
          width: 720,
          height: 1536,
          alt: "Shared grocery list with quantities and weights, and three completed items.",
          caption: "Shared shopping lists",
        },
        {
          src: "/projects/roomate/calendar.webp",
          width: 720,
          height: 1536,
          alt: "December calendar marking household events and the days it is your turn for a chore.",
          caption: "Events and chore turns",
        },
      ],
    },
    highlights: [
      "Shared expenses, settlements, shopping lists, events, and chores",
      "REST APIs with JWT and email OTP authentication",
      "Even or custom expense splitting with balance calculations",
      "Settlement history and spending analytics",
    ],
    problem:
      "Roommates need a single place to coordinate shared living expenses, settlements, shopping, schedules, and household chores.",
    contributions:
      "Built a full-stack TypeScript application with React Native (Expo) and a Node.js backend using Express and MongoDB. Implemented REST APIs with JWT and email OTP authentication, expense splitting, balance calculations, settlement history, and spending analytics.",
    challenges:
      "Designing data models that handle shared ownership across roommates while keeping permissions, expense splits, and settlement flows clear and consistent.",
  },
  {
    id: "4",
    slug: "lenny-roasts",
    title: "Lenny Roasts",
    description:
      "An AI hackathon practice platform that evaluates project pitches, provides category-specific feedback, and compares submissions against 106 simulated competitors.",
    shortDescription:
      "AI pitch practice, scored against 106 simulated hackathon competitors.",
    year: "Knight Hacks 2026",
    role: "Knight Hacks 2026 · Team of three",
    tech: [
      "Python",
      "FastAPI",
      "React",
      "TypeScript",
      "Three.js",
      "Hugging Face",
      "Neon PostgreSQL",
    ],
    github: "https://github.com/XavierS31/LennyRoasts",
    devpost: "https://devpost.com/software/lenny-roasts",
    shots: {
      kind: "wide",
      items: [
        {
          src: "/projects/lenny-roasts/exterior.webp",
          width: 1896,
          height: 1170,
          alt: "3D model of a UCF engineering building at sunset, beside a form for describing a hackathon idea.",
          caption: "Describe an idea outside the 3D engineering building",
        },
        {
          src: "/projects/lenny-roasts/atrium.webp",
          width: 1280,
          height: 660,
          alt: "3D atrium full of competitors, with the project's rubric scores on the left and rival ratings on the right.",
          caption: "Scores and rivals in the atrium (sample data)",
        },
        {
          src: "/projects/lenny-roasts/awards.webp",
          width: 1280,
          height: 660,
          alt: "Lenny, a green dragon, on stage at a simulated awards ceremony in front of a seated audience.",
          caption: "Simulated awards ceremony (sample data)",
        },
      ],
    },
    highlights: [
      "Built at Knight Hacks 2026",
      "Evaluates pitches with category-specific feedback against 106 simulated competitors",
      "Qwen3 via Hugging Face with FastAPI background jobs and Neon PostgreSQL",
      "Interactive 3D campus with rubric breakdowns, placement ranges, and improvement suggestions",
    ],
    problem:
      "Hackathon teams need realistic pitch practice and feedback before judges see their projects.",
    contributions:
      "Built an AI practice platform that scores pitches, compares them against simulated submissions, and surfaces rubric breakdowns and placement ranges. Integrated Qwen3 through Hugging Face, FastAPI background jobs, and Neon PostgreSQL, with an interactive Three.js campus for exploring results.",
    challenges:
      "Making the comparison fair. Valid JSON can still contain bad judgment, so each category gets three scoring runs under the same settings, and code, not the model, computes averages, eligibility, and rankings. We left out tracks a text-based judge could not assess, such as hardware and design.",
  },
  {
    id: "5",
    slug: "flashplanner",
    title: "FlashPlanner",
    description:
      "A personalized trip planner from ShellHacks 2026 that builds timed, multi-day itineraries from interests, budget, pace, and transportation preferences.",
    shortDescription:
      "Trip planner that orders stops around real constraints, built in 36 hours.",
    year: "ShellHacks 2026",
    role: "ShellHacks 2026 · Team of four",
    tech: [
      "Python",
      "FastAPI",
      "Gemini API",
      "Google Maps APIs",
      "OR-Tools",
    ],
    devpost: "https://devpost.com/software/flashplanner",
    shots: {
      kind: "wide",
      items: [
        {
          src: "/projects/flashplanner/day.webp",
          width: 2000,
          height: 1014,
          alt: "A planned day in Montreal: a timed list of stops beside a map showing the route between them.",
          caption: "A planned day, with travel time between stops",
        },
        {
          src: "/projects/flashplanner/preferences.webp",
          width: 1100,
          height: 1100,
          alt: "Trip form with start and finish times, interests, and walk, transit, or ride options.",
          caption: "Trip preferences",
        },
        {
          src: "/projects/flashplanner/stop.webp",
          width: 1100,
          height: 1100,
          alt: "Details for the Old Port of Montreal stop: visit length, walking time, and rating, beside the route map.",
          caption: "Details for one stop",
        },
      ],
    },
    highlights: [
      "Built in 36 hours at ShellHacks 2026",
      "Timed, multi-day itineraries from interests, budget, pace, and transportation",
      "Gemini, Google Places, weather forecasts, and real travel times",
      "OR-Tools orders stops around opening hours and user constraints",
    ],
    problem:
      "A useful trip plan has to fit interests, budget, pace, and transportation into real opening hours and travel times.",
    contributions:
      "Built a personalized trip planner that creates timed, multi-day itineraries. Combined Gemini, Google Places, weather forecasts, and real travel times with OR-Tools to choose and order stops around opening hours and user constraints.",
    challenges:
      "Listing popular places is easy; making them fit a real day is not. Opening hours, travel time, weather, meals, and budget all affect each other, so OR-Tools decides which places fit and in what order, with fallbacks where the Google APIs have gaps.",
  },
]

export const experiences: ExperienceItem[] = [
  {
    id: "1",
    title: "Software Engineering Intern",
    company: "Brown & Brown, Inc.",
    location: "Daytona Beach, FL",
    period: "May 2026 – Aug 2026",
    description: [
      "Developed a JavaScript VS Code extension following software development life cycle (SDLC) practices to automate pull request risk assessment, multi-stage LLM code reviews, and feedback publishing to GitHub and Azure DevOps, with a projected 80% reduction in review time.",
      "Developed an LLM benchmarking framework to compare code review quality and performance, guiding model selection across a multi-stage automated PR-review pipeline.",
      "Built a Python CI/CD pipeline to automate documentation updates, syncing codebase changes to a centralized XWiki platform using REST APIs, Git worktrees, and Entra ID authentication.",
    ],
    skills: [
      "JavaScript",
      "Python",
      "Azure DevOps",
      "VS Code Extension API",
      "CI/CD",
      "Entra ID",
    ],
  },
  {
    id: "2",
    title: "AI Evaluator",
    company: "Handshake AI",
    location: "Remote",
    period: "Jan 2026 – Present",
    description: [
      "Evaluated AI-generated media and websites for accuracy and instruction following; tested web apps for visual defects, broken interactions, and missing requirements.",
    ],
    skills: ["AI Evaluation", "Quality Assurance", "Web Testing"],
  },
  {
    id: "3",
    title: "Lead Undergraduate Learning Assistant",
    company: "University of Central Florida, College of Sciences",
    location: "Orlando, FL",
    period: "Aug 2024 – Present",
    description: [
      "Guided students in Calculus I, Trigonometry, Precalculus, and College Algebra through problem-solving in the Mathematics Assistance and Learning Lab and adapted explanations to different learning needs.",
    ],
    skills: ["Teaching", "Communication", "Mathematics", "Problem-Solving"],
  },
]

export const skills: SkillCategory[] = [
  {
    name: "Languages",
    skills: [
      "Python",
      "TypeScript",
      "JavaScript",
      "Swift",
      "Java",
      "C++",
      "C#",
      "SQL",
    ],
  },
  {
    name: "Frameworks & Libraries",
    skills: [
      "React Native",
      "SwiftUI",
      "React",
      "Node.js",
      "Express.js",
      "FastAPI",
      "PyTorch",
      "Three.js",
    ],
  },
  {
    name: "Databases & Cloud",
    skills: [
      "PostgreSQL",
      "MongoDB",
      "Supabase",
      "Azure DevOps",
      "GitHub Actions",
      "Docker",
    ],
  },
  {
    name: "Developer Tools",
    skills: [
      "Git",
      "VS Code Extension API",
      "Hugging Face",
      "pytest",
      "Protocol Buffers",
      "Tree-sitter",
    ],
  },
]

export const highlightTags = [
  "Software Engineering",
  "Full-Stack Development",
  "Mobile Development",
  "Native iOS",
  "AI / ML",
  "Developer Tooling",
  "Automation",
]
