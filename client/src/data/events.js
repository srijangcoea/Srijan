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

    problemStatements: [
      {
        id: "PS01",
        domain: "Agriculture Technology (AgriTech)",
        title: "Intelligent Crop Risk & Advisory System",
        problem:
          "Farmers often face crop losses because of changing weather conditions, irregular irrigation and delayed identification of crop-related problems.",
        challenge:
          "Develop a software platform that analyses crop information and environmental data to identify potential agricultural risks and provide timely recommendations.",
        expectedFeatures: [
          "Allow users to enter crop type, location and sowing details.",
          "Analyse weather conditions using an API or sample dataset.",
          "Identify potential risks such as excessive rainfall, high temperatures or insufficient soil moisture.",
          "Generate crop-care recommendations and alerts.",
          "Display information through an easy-to-understand dashboard."
        ]
      },
      {
        id: "PS02",
        domain: "Cybersecurity",
        title: "Phishing Detection & Digital Threat Awareness Platform",
        problem:
          "Phishing messages, suspicious links and fraudulent websites are increasingly used to steal personal and financial information. Many users cannot distinguish legitimate communication from potential threats.",
        challenge:
          "Develop a software application that analyses suspicious URLs, messages or emails and identifies potential phishing indicators.",
        expectedFeatures: [
          "Accept URLs, email text or suspicious messages.",
          "Identify suspicious patterns and warning signs.",
          "Classify submissions based on potential risk.",
          "Highlight the reasons behind the risk classification.",
          "Provide safety recommendations to users."
        ]
      },
      {
        id: "PS03",
        domain: "Healthcare Technology (HealthTech)",
        title: "Smart Patient Prioritization & Queue Management System",
        problem:
          "Small clinics and healthcare centres often struggle to manage patient queues efficiently, resulting in long waiting times and delays in attending to urgent cases.",
        challenge:
          "Develop a digital patient management platform that organizes appointments and helps healthcare staff prioritize patients based on predefined urgency criteria.",
        expectedFeatures: [
          "Patient registration and digital token generation.",
          "Basic symptom and appointment information collection.",
          "Rule-based urgency categorization for staff review.",
          "Live queue and waiting-time dashboard.",
          "Patient status tracking."
        ],
        note:
          "This should support administrative prioritization, not independently diagnose patients or replace medical professionals."
      },
      {
        id: "PS04",
        domain: "Smart Cities & Public Infrastructure",
        title: "Smart Civic Issue Detection & Resolution Platform",
        problem:
          "Problems such as potholes, garbage accumulation, broken streetlights and water leakage often go unreported or remain unresolved because of inefficient complaint management.",
        challenge:
          "Develop a centralized platform that allows citizens to report infrastructure issues and helps authorities track and prioritize their resolution.",
        expectedFeatures: [
          "Upload photographs and descriptions of civic issues.",
          "Location-based issue reporting.",
          "Automatic or manual issue categorization.",
          "Priority assignment based on severity.",
          "Complaint tracking and status dashboard."
        ]
      },
      {
        id: "PS05",
        domain: "Industrial Technology & Automation (Industry 4.0)",
        title: "Intelligent Industrial Fault Analysis System",
        problem:
          "Manufacturing industries often experience unexpected equipment failures because abnormal machine conditions are not identified early enough.",
        challenge:
          "Develop a software-based platform that analyses machine operating data and identifies abnormal behaviour to support predictive maintenance.",
        expectedFeatures: [
          "Upload machine sensor datasets.",
          "Analyse temperature, vibration and operating parameters.",
          "Identify abnormal machine behaviour.",
          "Generate machine health reports.",
          "Display alerts and maintenance recommendations."
        ]
      }
    ],

    registrationUrl: "https://forms.gle/8LBBSBz2yqJVDvKT9",

    date: "21 December 2026",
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
      { time: "9:00 AM – 10:00 AM", activity: "Registration of Events (Day 1)" },
      { time: "12:30 PM – 6:30 PM", activity: "Hackathon" },
      { time: "6:30 PM – 7:30 PM", activity: "Final Evaluation" },
      { time: "24 December 2026", activity: "Srijan Prize Distribution (with Zenith Prize Distribution)" }
    ],

    coordinators: [
      { name: "Samruddhi Vidhale", contact: "9405037580" },
      { name: "Tejas Jalit", contact: "87667471502" }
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
    minTeamSize: 1,
    maxTeamSize: 4,

    description:
      "A project exhibition where individuals and teams present working hardware or software models that solve practical engineering challenges.",

    fullDescription:
      "TECHVISTA is Srijan's Project Exhibition providing a platform for innovative minds to showcase their technical skills, creativity, and problem-solving abilities. Participants present their working models, prototypes, and innovative projects, transforming ideas into practical solutions.\n\nProject Domains / Themes: Projects from all engineering branches are welcome! Hardware, software, or hybrid prototypes — ₹0 Registration Fee & Certificates for all participants.",

    icon: "Lightbulb",

    brochure: "/brochures/event-2.pdf",
    brochureAvailable: true,

    registrationUrl: "https://forms.gle/8LBBSBz2yqJVDvKT9",

    date: "22 December 2026",
    venue: "To be announced",
    teamSize: "1–4 members (or Individual)",
    prizePool: "₹3,000",

    rules: [
      "Team size: Minimum 1 and maximum 4 members (Individual as well as team participation is allowed).",
      "Students from all departments are eligible to participate.",
      "Participants must present their own project, prototype, or working model.",
      "Both hardware and software-based projects are welcome.",
      "Each team must explain the working principle, objectives, and applications of their project.",
      "Participants must bring their own required components, laptops, and accessories.",
      "Any power supply or special equipment requirements must be communicated to the organizers in advance.",
      "Plagiarism and misrepresentation of projects are strictly prohibited.",
      "Participants must maintain discipline and follow the instructions of the event coordinators.",
      "Evaluation Criteria: Innovation & Originality, Technical Complexity, Working Demonstration, Practical Applications, Presentation Skills, and Problem-Solving Approach."
    ],

    schedule: [
      { time: "9:00 AM – 10:00 AM", activity: "Registration of Events (Day 2)" },
      { time: "9:30 AM – 12:30 PM", activity: "Project Exhibition (Final Evaluation: Simultaneously)" },
      { time: "24 December 2026", activity: "Srijan Prize Distribution (with Zenith Prize Distribution)" }
    ],

    coordinators: [
      { name: "Magan Susurkar", contact: "+91 91123 19461" }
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

    date: "21 December 2026",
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
      { time: "9:00 AM – 10:00 AM", activity: "Registration of Events (Day 1)" },
      { time: "12:30 PM – 2:30 PM", activity: "CAD Modelling" },
      { time: "2:30 PM – 3:30 PM", activity: "Final Evaluation" },
      { time: "24 December 2026", activity: "Srijan Prize Distribution (with Zenith Prize Distribution)" }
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

    date: "21 December 2026",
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
      { time: "9:00 AM – 10:00 AM", activity: "Registration of Events (Day 1)" },
      { time: "12:30 PM – 3:30 PM", activity: "Bridge Making" },
      { time: "4:30 PM – 5:30 PM", activity: "Final Evaluation" },
      { time: "24 December 2026", activity: "Srijan Prize Distribution (with Zenith Prize Distribution)" }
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

    date: "21–22 December 2026",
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
      { time: "Day 1 · 9:00 AM – 10:00 AM", activity: "Registration of Events (Day 1)" },
      { time: "Day 1 · 4:30 PM – 5:00 PM", activity: "Circuit making (1st Round)" },
      { time: "Day 1 · 5:00 PM – 5:30 PM", activity: "1st Round Final Evaluation" },
      { time: "Day 2 · 9:00 AM – 10:00 AM", activity: "Registration of Events (Day 2)" },
      { time: "Day 2 · 12:30 PM – 1:30 PM", activity: "Circuit making (2nd & Final Round · Evaluation Simultaneously)" },
      { time: "24 December 2026", activity: "Srijan Prize Distribution (with Zenith Prize Distribution)" }
    ],

    coordinators: [
      { name: "Omkar Tikekar", contact: "+91 87672 49865" },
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

    date: "21 December 2026",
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
      { time: "9:00 AM – 10:00 AM", activity: "Registration of Events (Day 1)" },
      { time: "12:30 PM – 2:30 PM", activity: "PCB Designing" },
      { time: "2:30 PM – 3:30 PM", activity: "Final Evaluation" },
      { time: "24 December 2026", activity: "Srijan Prize Distribution (with Zenith Prize Distribution)" }
    ],

    coordinators: [
      { name: "Omkar Tikekar", contact: "+91 87672 49865" },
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

    date: "21–22 December 2026",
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
      { time: "Day 1 · 9:00 AM – 10:00 AM", activity: "Registration of Events (Day 1)" },
      { time: "Day 1 · 5:30 PM – 6:30 PM", activity: "KBC (1st Round)" },
      { time: "Day 1 · 6:30 PM – 7:00 PM", activity: "1st Round Final Evaluation" },
      { time: "Day 2 · 9:00 AM – 10:00 AM", activity: "Registration of Events (Day 2)" },
      { time: "Day 2 · 2:30 PM – 4:30 PM", activity: "KBC (2nd & Final Round · Evaluation Simultaneously)" },
      { time: "24 December 2026", activity: "Srijan Prize Distribution (with Zenith Prize Distribution)" }
    ],

    coordinators: [
      { name: "Ashwajeet Dahiwade", contact: "+91 95290 02787" },
      { name: "Jividha Mundhada", contact: "+91 98906 27520" }
    ]
  },
  {
    id: "event-8",
    number: "08",
    name: "AD-Mad",
    subtitle: "Reel Making & Advertisement",
    category: "Non-Technical",
    tagline: "Think Crazy. Advertise Hilariously!",
    registrationType: "team",
    code: "ADMAD",
    minTeamSize: 2,
    maxTeamSize: 4,

    description:
      "A creative reel-making and advertisement competition where teams conceptualize, shoot, and present an engaging ad reel for a given product or theme.",

    fullDescription:
      "AD-Mad (The Advertise Making) is a non-technical reel-making and advertisement competition by the Department of Electronics and Telecommunication, GCOEA. Think crazy, advertise hilariously! Teams create a funny, creative, and original 30–90 second vertical (9:16) advertisement reel based on any ONE of the official topics:\n\n• Hostel Student Survival Kit\n• A Pen That Writes Your Thoughts into Answers\n• CGPA Booster Spray / Oil\n• Backlog Insurance\n• Backlog Removal Shampoo\n• Placement Guarantee Spray\n• Reel Addiction Relief Centre\n• Viva Escape Button",

    icon: "Megaphone",

    brochure: "/brochures/event-8.pdf",
    brochureAvailable: true,

    registrationUrl: "https://forms.gle/8LBBSBz2yqJVDvKT9",

    date: "16–20 December 2026",
    venue: "Online (Instagram: @srijan_gcoea)",
    teamSize: "2–4 members",
    prizePool: "Exciting Prizes",

    rules: [
      "Team size: 2 to 4 members (participants from all branches are eligible).",
      "Create a funny, creative and original advertisement based on any ONE official topic.",
      "Topics: Hostel Student Survival Kit, A Pen That Writes Your Thoughts into Answers, CGPA Booster Spray / Oil, Backlog Insurance, Backlog Removal Shampoo, Placement Guarantee Spray, Reel Addiction Relief Centre, or Viva Escape Button.",
      "At least one team member must be featured in the reel.",
      "Reel duration: 30–90 seconds in Vertical (9:16) video format.",
      "One reel submission per team.",
      "Register through the official Srijan website and submit your reel through the official Google Form.",
      "Inappropriate content, copied reels and fake engagement are strictly prohibited.",
      "Evaluation Criteria: The reel with the most views and likes on the srijan_gcoea Instagram page will be the winner. Engagement will be counted until the official closing time on 20 December 2026."
    ],

    schedule: [
      { time: "Online", activity: "Online Registration through Official Srijan Website" },
      { time: "Google Form", activity: "Reel Submission through Official Google Form" },
      { time: "16 December 2026", activity: "Official Reel Upload on srijan_gcoea Instagram Account" },
      { time: "20 December 2026", activity: "Engagement Period Ends (Final Likes & Views Cutoff)" },
      { time: "24 December 2026", activity: "Srijan Prize Distribution (with Zenith Prize Distribution)" }
    ],

    coordinators: [
      { name: "Tanvi Ghongade", contact: "+91 96998 60968" },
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
    tagline: "Explore. Experiment. Engineer.",
    registrationType: "team",
    code: "INSTRONIX",
    minTeamSize: 2,
    maxTeamSize: 3,

    description:
      "A three-round technical competition designed to test participants' basic electronics knowledge, sensor identification skills, and problem-solving abilities.",

    fullDescription:
      "INSTRONIX is a three-round technical competition designed to test participants' basic electronics knowledge, sensor identification skills, and problem-solving abilities.\n\nRound 1 – ELECTRO-QUIZ: A quiz based on basic electronics concepts, including Ohm's Law, electrical quantities, electronic components, circuits, and digital electronics.\n\nRound 2 – SENSOR SPOTTER: Participants will be required to identify different sensors and instrumentation components, understand their working principles, and identify their practical applications.\n\nRound 3 – INNOVATION ARENA: Teams will be required to solve a problem statement provided by the organizers or identify a real-world problem and propose their own innovative engineering solution. Participants should explain their approach, component selection, and working principle.\n\nGeneral Instructions:\n• Participants should carry their valid college ID cards.\n• Basic knowledge of electronics and instrumentation is recommended.\n• No advanced programming or prior hardware experience is required.\n• Materials required for the challenges will be provided by the organizers wherever applicable.\n\nThink Fast. Identify Right. Innovate Smart. Get ready to take on the INSTRONIX challenge!",

    icon: "Gauge",

    /* BROCHURE: Place PDF file inside public/brochures/event-9.pdf */
    brochure: "/brochures/event-9.pdf",
    brochureAvailable: false,

    /* GOOGLE FORM: Replace with your actual Google Form link */
    registrationUrl: "https://forms.gle/8LBBSBz2yqJVDvKT9",

    date: "22 December 2026",
    venue: "To be announced",
    teamSize: "2–3 members",
    prizePool: "₹3,000",

    rules: [
      "Each team must consist of 2–3 participants.",
      "All participants must complete the registration process and report to the venue before the event begins.",
      "All three rounds must be completed in the specified sequence; teams can proceed to the next round only after successfully completing the current round.",
      "Round 1 – ELECTRO-QUIZ: Quiz based on basic electronics concepts including Ohm's Law, electrical quantities, electronic components, circuits, and digital electronics.",
      "Round 2 – SENSOR SPOTTER: Identify different sensors and instrumentation components, understand their working principles, and identify their practical applications.",
      "Round 3 – INNOVATION ARENA: Solve a provided problem statement or identify a real-world problem and propose an innovative engineering solution, explaining approach, component selection, and working principle.",
      "Participants must complete their tasks within the allotted time.",
      "Mobile phones, external assistance, and unauthorized resources are not permitted during the competition unless allowed by the organizers.",
      "Participants must carry their valid college ID cards and follow all instructions and safety guidelines provided by the coordinators.",
      "Any form of malpractice or misconduct may lead to disqualification.",
      "Winning Criteria: Winners are determined through a combined evaluation of time taken to complete all three rounds and the number of correct answers / successful task completions (average performance score of speed and accuracy).",
      "In case of a tie, and on all matters of evaluation, the decision of the judges and event coordinators will be final and binding."
    ],

    schedule: [
      { time: "9:00 AM – 10:00 AM", activity: "Registration of Events (Day 2)" },
      { time: "12:30 PM – 2:30 PM", activity: "Instronix (Round 1 – ELECTRO-QUIZ, Round 2 – SENSOR SPOTTER, Round 3 – INNOVATION ARENA · Evaluation Simultaneously)" },
      { time: "24 December 2026", activity: "Srijan Prize Distribution (with Zenith Prize Distribution)" }
    ],

    coordinators: [
      { name: "Samruddhi Vidhale", contact: "9405037580" }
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
  queryContact: {
    name: "Tanvi Ghongade",
    phone: "+91 96998 60968",
  },
  socials: {
    instagram: "https://www.instagram.com/srijan_gcoea?stkn=OTg3M2RkYXZxOHUx",
    email: "mailto:srijan.gcoea@gmail.com"
  }
};
