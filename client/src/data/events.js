/**
 * SRIJAN 2026 — CENTRALIZED EVENT DATA ARCHITECTURE
 */

export const events = [
  {
    id: "event-1",
    number: "01",
    name: "HACKFORGE",
    subtitle: "The Hackathon",
    category: "Technical",
    tagline: "The Hackathon — Build. Innovate. Solve.",
    registrationType: "team",
    code: "HACK",
    minTeamSize: 2,
    maxTeamSize: 4,

    description:
      "A high-energy hackathon where participants transform innovative ideas into practical solutions for real-world problems.",

    fullDescription:
      "HACKFORGE is Srijan's hackathon platform for students to turn ideas into impactful solutions. Participants work in teams of 2 to 4 members to identify problems, develop innovative approaches, and build functional prototypes within the given duration. The event focuses on creativity, problem-solving, technical implementation, teamwork, and presentation.",

    icon: "Code2",

    brochure: "/brochures/event-1.pdf",
    brochureAvailable: false,

    registrationUrl: "https://forms.gle/8LBBSBz2yqJVDvKT9",

    date: "To be announced",
    venue: "To be announced",
    teamSize: "2–4 members",
    prizePool: "₹3,000",

    rules: [
      "Participants must register within the specified registration period.",
      "Each team must have 2 to 4 members.",
      "Participants must develop their solution within the given hackathon duration.",
      "The submitted solution should address the given problem statement or challenge.",
      "Teams may use appropriate technologies, frameworks, APIs, and development tools as permitted by the organizers.",
      "Each team must submit and present their solution before the specified deadline.",
      "Projects will be evaluated based on innovation, technical implementation, problem-solving approach, feasibility, and presentation.",
      "Participants must follow the instructions and code of conduct provided by the organizers.",
      "The decision of the judging panel will be considered final."
    ],

    schedule: [
      { time: "TBA", activity: "Registration & Team Verification" },
      { time: "TBA", activity: "Problem Statement & Guidelines" },
      { time: "TBA", activity: "Hackathon Begins" },
      { time: "TBA", activity: "Project Submission" },
      { time: "TBA", activity: "Project Demonstration & Evaluation" },
      { time: "TBA", activity: "Results & Prize Distribution" }
    ],

    coordinators: [
      { name: "Samruddhi Vidhale", contact: "Event Coordinator" },
      { name: "Samruddhi Take", contact: "Event Coordinator" }
    ]
  },
  {
    id: "event-2",
    number: "02",
    name: "TechVista",
    subtitle: "The Project Expo",
    category: "Technical",
    tagline: "The Project Expo — Showcase. Inspire. Impact.",
    registrationType: "team",
    code: "EXPO",
    minTeamSize: 2,
    maxTeamSize: 4,

    description:
      "A project exhibition where individuals and teams present working hardware or software models that solve practical engineering challenges.",

    fullDescription:
      "TechVista is Srijan's Project Expo providing students with a stage to demonstrate their working prototypes, research models, and innovative engineering projects. Participants can compete individually or in teams of up to 4 members, presenting their design, functionality, and real-world utility to a panel of judges and visitors.",

    icon: "Lightbulb",

    brochure: "/brochures/event-2.pdf",
    brochureAvailable: false,

    registrationUrl: "https://forms.gle/8LBBSBz2yqJVDvKT9",

    date: "To be announced",
    venue: "To be announced",
    teamSize: "1–4 members (or Individual)",
    prizePool: "₹3,000",

    rules: [
      "Participants must complete registration within the specified registration period.",
      "Participation is open to individuals or teams of 1 to 4 members.",
      "Projects can be hardware, software, or hybrid engineering prototypes.",
      "Teams must bring their own project setup, laptops, components, and extension cords if required.",
      "Each team will be allotted time to demonstrate and explain their project to the judges.",
      "Evaluation will be based on innovation, working prototype, practical applicability, technical depth, and presentation.",
      "Participants must follow all campus and lab safety instructions.",
      "The decision of the judging panel will be final."
    ],

    schedule: [
      { time: "TBA", activity: "Registration & Setup Verification" },
      { time: "TBA", activity: "Project Stall Allocation & Setup" },
      { time: "TBA", activity: "Expo Inauguration & Exhibition" },
      { time: "TBA", activity: "Jury Evaluation & Demonstration" },
      { time: "TBA", activity: "Results & Prize Distribution" }
    ],

    coordinators: [
      { name: "Magan Susurkar", contact: "Event Coordinator" }
    ]
  },
  {
    id: "event-3",
    number: "03",
    name: "DesignX",
    subtitle: "CAD Modeling",
    category: "Technical",
    tagline: "CAD Modeling — Design. Model. Create.",
    registrationType: "team",
    code: "CAD",
    minTeamSize: 1,
    maxTeamSize: 2,

    description:
      "A technical design competition challenging participants to transform engineering ideas into accurate 2D and 3D CAD models.",

    fullDescription:
      "DesignX is Srijan's CAD Modeling competition that tests participants' ability to interpret engineering concepts and convert them into precise digital models. Participants can compete individually or in a team of 2 to create a CAD model within the allotted time, focusing on accuracy, creativity, and efficient use of CAD tools.",

    icon: "Box",

    brochure: "/brochures/event-3.pdf",
    brochureAvailable: false,

    registrationUrl: "https://forms.gle/8LBBSBz2yqJVDvKT9",

    date: "To be announced",
    venue: "To be announced",
    teamSize: "1–2 members (or Individual)",
    prizePool: "₹3,000",

    rules: [
      "Participants must complete registration within the specified registration period.",
      "Participation is open to individuals or teams of up to 2 members.",
      "Participants must report at the venue before the scheduled reporting time.",
      "The design problem or model requirements will be provided by the organizing team.",
      "Participants must create the required CAD model within the allotted time.",
      "Participants must follow the dimensions, specifications, and constraints provided in the problem statement.",
      "The submitted design must be the participant's original work.",
      "Participants must submit their final model in the required file format before the deadline.",
      "Evaluation may consider dimensional accuracy, design quality, modeling technique, creativity, and completion within the given time.",
      "The decision of the judging panel will be final."
    ],

    schedule: [
      { time: "TBA", activity: "Registration & Verification" },
      { time: "TBA", activity: "Event Briefing & Instructions" },
      { time: "TBA", activity: "Design Challenge Announcement" },
      { time: "TBA", activity: "CAD Modeling Round" },
      { time: "TBA", activity: "Model Submission & Evaluation" },
      { time: "TBA", activity: "Results & Prize Distribution" }
    ],

    coordinators: [
      { name: "Sanika More", contact: "Event Coordinator" }
    ]
  },
  {
    id: "event-4",
    number: "04",
    name: "BridgeCraft",
    subtitle: "The Bridge Making",
    category: "Technical",
    tagline: "The Bridge Making — Design. Build. Test.",
    registrationType: "team",
    code: "BRG",
    minTeamSize: 2,
    maxTeamSize: 4,

    description:
      "A hands-on engineering challenge where participants design and build a model bridge balancing structural strength, stability, and material efficiency.",

    fullDescription:
      "BridgeCraft is Srijan's bridge making challenge that tests participants' understanding of structural design, load distribution, stability, and material efficiency. Teams of 1 to 4 members construct a bridge model according to the given specifications, and the completed structures are load-tested for strength and stability.",

    icon: "Layers",

    brochure: "/brochures/event-4.pdf",
    brochureAvailable: false,

    registrationUrl: "https://forms.gle/8LBBSBz2yqJVDvKT9",

    date: "To be announced",
    venue: "To be announced",
    teamSize: "2–4 members",
    prizePool: "₹3,000",

    rules: [
      "Participants must complete registration within the specified registration period.",
      "Each team can consist of 1 to 4 members.",
      "The bridge must be constructed using only the materials permitted by the organizers.",
      "The bridge must satisfy the dimensions and design constraints provided in the problem statement.",
      "Participants must construct the bridge within the allotted time.",
      "The structure must be the team's original design and construction.",
      "The completed bridge will be tested according to the testing procedure announced by the organizers.",
      "Evaluation may consider load-bearing capacity, structural stability, material efficiency, design, and overall execution.",
      "Any structure that violates the specified dimensions, materials, or safety requirements may be disqualified.",
      "Participants must follow all safety instructions during construction and testing.",
      "The decision of the judging panel will be final."
    ],

    schedule: [
      { time: "TBA", activity: "Registration & Team Verification" },
      { time: "TBA", activity: "Event Briefing & Rules" },
      { time: "TBA", activity: "Design & Planning" },
      { time: "TBA", activity: "Bridge Construction" },
      { time: "TBA", activity: "Structural Testing" },
      { time: "TBA", activity: "Evaluation & Results" },
      { time: "TBA", activity: "Prize Distribution" }
    ],

    coordinators: [
      { name: "Shruti Tiwari", contact: "Event Coordinator" },
      { name: "Ishwari Bkhade", contact: "Event Coordinator" }
    ]
  },
  {
    id: "event-5",
    number: "05",
    name: "Circuit Mania",
    subtitle: "The Circuit Making",
    category: "Technical",
    tagline: "The Circuit Making — Connect. Create. Conquer.",
    registrationType: "team",
    code: "CIRCUIT",
    minTeamSize: 1,
    maxTeamSize: 2,

    description:
      "A hands-on electronics challenge where participants design, assemble, and test a working circuit based on a given problem statement.",

    fullDescription:
      "Circuit Mania is Srijan's practical electronics competition designed to test participants' understanding of electronic components, circuit design, wiring, troubleshooting, and practical implementation. Teams of 1 to 2 members assemble and test a functional circuit within the allotted time.",

    icon: "Zap",

    brochure: "/brochures/event-5.pdf",
    brochureAvailable: false,

    registrationUrl: "https://forms.gle/8LBBSBz2yqJVDvKT9",

    date: "To be announced",
    venue: "To be announced",
    teamSize: "1–2 members",
    prizePool: "₹3,000",

    rules: [
      "Participants must complete registration within the specified registration period.",
      "Each team can consist of 1 to 2 members.",
      "Participants must report at the venue before the scheduled reporting time.",
      "The circuit problem statement or challenge will be provided by the organizing team.",
      "Participants must design and assemble the circuit according to the given specifications.",
      "Only the components and equipment permitted by the organizers may be used.",
      "Participants must complete the circuit within the allotted time.",
      "The assembled circuit must demonstrate the required functionality during testing.",
      "Evaluation may consider circuit functionality, accuracy, design approach, component usage, troubleshooting ability, and completion time.",
      "Participants must follow all laboratory and electrical safety instructions.",
      "The decision of the judging panel will be final."
    ],

    schedule: [
      { time: "TBA", activity: "Registration & Verification" },
      { time: "TBA", activity: "Event Briefing & Safety Instructions" },
      { time: "TBA", activity: "Circuit Challenge Announcement" },
      { time: "TBA", activity: "Circuit Designing & Assembly" },
      { time: "TBA", activity: "Testing & Troubleshooting" },
      { time: "TBA", activity: "Evaluation & Results" },
      { time: "TBA", activity: "Prize Distribution" }
    ],

    coordinators: [
      { name: "Omkar Tikekar", contact: "Event Coordinator" },
      { name: "Shravani Dudhe", contact: "Event Coordinator" }
    ]
  },
  {
    id: "event-6",
    number: "06",
    name: "PCB RIX",
    subtitle: "The PCB Designing",
    category: "Technical",
    tagline: "The PCB Designing — Design. Route. Innovate.",
    registrationType: "team",
    code: "PCB",
    minTeamSize: 1,
    maxTeamSize: 2,

    description:
      "A hands-on technical competition that challenges participants to design efficient, accurate, and practical printed circuit boards.",

    fullDescription:
      "PCB RIX is Srijan's PCB designing challenge that tests participants' understanding of electronic circuits, component placement, circuit routing, and PCB design principles. Participants (1 to 2 members) will be given a circuit or design challenge and must develop a functional PCB layout within the given time.",

    icon: "Cpu",

    brochure: "/brochures/event-6.pdf",
    brochureAvailable: false,

    registrationUrl: "https://forms.gle/8LBBSBz2yqJVDvKT9",

    date: "To be announced",
    venue: "To be announced",
    teamSize: "1–2 members",
    prizePool: "₹3,000",

    rules: [
      "Participants must complete registration within the specified registration period.",
      "Each team can consist of 1 to 2 members.",
      "Participants must report at the venue before the scheduled reporting time.",
      "The circuit or design challenge will be provided by the organizing team.",
      "Participants must create their PCB design according to the given specifications.",
      "Participants must follow the component, dimension, routing, and design constraints specified by the organizers.",
      "The submitted PCB design must be the team's own work.",
      "Participants must complete and submit their design within the allotted time.",
      "Evaluation may consider circuit correctness, component placement, routing, design efficiency, accuracy, and overall implementation.",
      "Participants must follow all laboratory and equipment safety instructions.",
      "The decision of the judging panel will be final."
    ],

    schedule: [
      { time: "TBA", activity: "Registration & Verification" },
      { time: "TBA", activity: "Event Briefing & Instructions" },
      { time: "TBA", activity: "Circuit / Design Challenge Announcement" },
      { time: "TBA", activity: "PCB Designing Round" },
      { time: "TBA", activity: "Design Submission & Evaluation" },
      { time: "TBA", activity: "Results & Prize Distribution" }
    ],

    coordinators: [
      { name: "Omkar Tikekar", contact: "Event Coordinator" },
      { name: "Shravani Dudhe", contact: "Event Coordinator" }
    ]
  },
  {
    id: "event-7",
    number: "07",
    name: "KBC",
    subtitle: "Quiz Competition",
    category: "Non-Technical",
    tagline: "Think Fast. Answer Smart.",
    registrationType: "team",
    code: "KBC",
    minTeamSize: 1,
    maxTeamSize: 2,

    description:
      "An exciting quiz competition that challenges participants on general awareness, logical reasoning, current affairs, and quick thinking.",

    fullDescription:
      "Srijan KBC is a fast-paced quiz competition inspired by the classic quiz-show format. Teams of 1 to 2 members advance through multiple engaging rounds testing general awareness, logical thinking, pop culture, science, and quick decision-making under pressure.",

    icon: "HelpCircle",

    brochure: "/brochures/event-7.pdf",
    brochureAvailable: false,

    registrationUrl: "https://forms.gle/8LBBSBz2yqJVDvKT9",

    date: "To be announced",
    venue: "To be announced",
    teamSize: "1–2 members",
    prizePool: "₹3,000",

    rules: [
      "Participants must complete registration within the specified registration period.",
      "Each team can consist of 1 to 2 members.",
      "Participants must report at the venue before the scheduled reporting time.",
      "The quiz will consist of multiple rounds as decided by the organizers.",
      "Participants must answer within the time limit specified for each question or round.",
      "Use of mobile phones, smart devices, books, or external help is not permitted during the quiz.",
      "In case of a tie, a tie-breaker round will be conducted.",
      "Participants must follow the instructions given by the quizmaster and organizing team.",
      "The decision of the quizmaster and judging panel will be final."
    ],

    schedule: [
      { time: "TBA", activity: "Registration & Verification" },
      { time: "TBA", activity: "Quiz Introduction & Instructions" },
      { time: "TBA", activity: "Preliminary Round" },
      { time: "TBA", activity: "Main / Buzzer Round" },
      { time: "TBA", activity: "Final Round" },
      { time: "TBA", activity: "Results & Prize Distribution" }
    ],

    coordinators: [
      { name: "Ashwajeet Dahiwade", contact: "Event Coordinator" },
      { name: "Jividha Mundhada", contact: "Event Coordinator" }
    ]
  },
  {
    id: "event-8",
    number: "08",
    name: "AD-Mad",
    subtitle: "Reel Making & Advertisement",
    category: "Non-Technical",
    tagline: "Shoot. Edit. Advertise.",
    registrationType: "team",
    code: "ADMAD",
    minTeamSize: 2,
    maxTeamSize: 4,

    description:
      "A creative reel-making and advertisement competition where teams conceptualize, shoot, and present an engaging ad reel for a given product or theme.",

    fullDescription:
      "AD-Mad is a non-technical reel-making and advertisement competition that brings out creativity, storytelling, video editing, and marketing skills. Teams of 1 to 4 members create an original short advertisement reel based on a given product, brand, or theme and present it to the audience and judges.",

    icon: "Megaphone",

    brochure: "/brochures/event-8.pdf",
    brochureAvailable: false,

    registrationUrl: "https://forms.gle/8LBBSBz2yqJVDvKT9",

    date: "To be announced",
    venue: "To be announced",
    teamSize: "2–4 members",
    prizePool: "Trophy",

    rules: [
      "Participants must complete registration within the specified registration period.",
      "Each team can consist of 1 to 4 members.",
      "Topics, products, or themes will be assigned or announced by the organizers.",
      "Teams must shoot and edit a short advertisement reel within the specified duration and guidelines.",
      "All video clips, visuals, and concepts must be original and appropriate for a college audience.",
      "Submitted reels must follow the required format, time limit, and submission deadline.",
      "Evaluation will consider creativity, concept clarity, video editing, marketing appeal, and overall impact.",
      "The decision of the judging panel will be final."
    ],

    schedule: [
      { time: "TBA", activity: "Registration & Team Check-in" },
      { time: "TBA", activity: "Theme / Product Announcement" },
      { time: "TBA", activity: "Reel Shooting & Editing" },
      { time: "TBA", activity: "Reel Screening & Evaluation" },
      { time: "TBA", activity: "Results & Prize Distribution" }
    ],

    coordinators: [
      { name: "Aradhya Bind", contact: "Event Coordinator" },
      { name: "Bhawesh Kale", contact: "Event Coordinator" }
    ]
  },
  {
    id: "event-9",
    number: "09",
    name: "INSTRONIX",
    subtitle: "Instrumentation & Automation",
    category: "Technical",
    tagline: "Think. Detect. Control. Conquer!",
    registrationType: "individual",
    code: "INSTRONIX",
    minTeamSize: 1,
    maxTeamSize: 1,

    description:
      "An exciting, multi-round technical event designed exclusively for Instrumentation Engineering students—testing technical IQ, sensor detection, fault finding, and automation design.",

    fullDescription:
      "INSTRONIX is an exciting, multi-round technical event designed exclusively for Instrumentation Engineering students. Participants will step into the role of young instrumentation engineers and take on a series of fun yet challenging tasks that test their technical knowledge, observation skills, logical thinking, and problem-solving abilities. Featuring Round 1 – Instrumentation and Electronics IQ, Round 2 – Sensor Detective, and Round 3 – Fault Finder & real-world automation design challenge, this is your chance to explore the exciting world of instrumentation and experience engineering beyond textbooks. Think. Detect. Control. Conquer!",

    icon: "Gauge",

    /* BROCHURE: Place PDF file inside public/brochures/event-9.pdf */
    brochure: "/brochures/event-9.pdf",
    brochureAvailable: false,

    /* GOOGLE FORM: Replace with your actual Google Form link */
    registrationUrl: "https://forms.gle/8LBBSBz2yqJVDvKT9",

    date: "To be announced",
    venue: "To be announced",
    teamSize: "Individual",
    prizePool: "₹3,000",

    rules: [
      "This event is designed exclusively for Instrumentation Engineering students.",
      "Participants must complete registration within the specified registration period.",
      "Round 1 – Instrumentation and Electronics IQ: An individual quiz testing fundamental instrumentation and electronics concepts.",
      "Round 2 – Sensor Detective: Participants must accurately identify sensors, instruments, and electronic components within the allotted time.",
      "Round 3 – Fault Finder: Participants will solve practical troubleshooting challenges, identify system faults, and design a solution for a real-world automation challenge.",
      "Only the instruments, datasheets, or tools permitted by the organizers may be used during the rounds.",
      "Participants must follow all laboratory and equipment safety instructions.",
      "The decision of the judging panel will be considered final."
    ],

    schedule: [
      { time: "TBA", activity: "Registration & Verification" },
      { time: "TBA", activity: "Round 1 – Instrumentation & Electronics IQ" },
      { time: "TBA", activity: "Round 2 – Sensor Detective" },
      { time: "TBA", activity: "Round 3 – Fault Finder & Automation Challenge" },
      { time: "TBA", activity: "Evaluation & Results" },
      { time: "TBA", activity: "Prize Distribution" }
    ],

    coordinators: [
      { name: "Samruddhi Vidhale", contact: "Event Coordinator" }
    ]
  }
];

/**
 * Event Highlights / Spirit of Srijan
 */
export const srijanPillars = [
  {
    step: "01",
    title: "INNOVATE",
    tag: "Ideation",
    description: "Challenge conventional approaches and spark breakthrough concepts that address real-world technical problems.",
    icon: "Lightbulb"
  },
  {
    step: "02",
    title: "BUILD",
    tag: "Engineering",
    description: "Transform ideas into functional prototypes through focused engineering, coding, and collaborative development.",
    icon: "Hammer"
  },
  {
    step: "03",
    title: "COMPETE",
    tag: "Excellence",
    description: "Test your skills against bright minds in structured technical and non-technical competitions.",
    icon: "Trophy"
  },
  {
    step: "04",
    title: "CREATE",
    tag: "Impact",
    description: "Bring your vision to life under the guiding ethos of Srijan: Together, we create.",
    icon: "Sparkles"
  }
];

/**
 * Brand & General Configuration
 */
export const siteConfig = {
  name: "SRIJAN",
  edition: "2026",
  tagline: "TOGETHER, WE CREATE",
  heroSubtitle: "A Technical Fest Where Ideas Turn Into Innovation.",
  aboutText: "Srijan is a technical event that brings together students, ideas, innovation and competition on a common platform.",
  collegeName: "College Technical Festival",
  contactEmail: "srijan.gcoea@gmail.com",
  socials: {
    instagram: "https://www.instagram.com/srijan_gcoea?stkn=OTg3M2RkYXZxOHUx",
    email: "mailto:srijan.gcoea@gmail.com"
  }
};
