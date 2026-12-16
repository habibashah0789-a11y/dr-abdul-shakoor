export interface AcademicLink {
  label: string;
  url: string;
  handle?: string;
  description?: string;
}

export const CV_CONFIG = {
  available: false, // Set to true after placing the approved PDF at public/cv/Dr-Abdul-Shakoor-CV.pdf
  filePath: "/cv/Dr-Abdul-Shakoor-CV.pdf",
  fileName: "Dr-Abdul-Shakoor-CV.pdf",
  format: "PDF",
};

export interface Qualification {
  degree: string;
  institution: string;
  location: string;
  period: string;
  thesisOrFocus?: string;
  note?: string;
}

export interface CareerRole {
  title: string;
  organization: string;
  location: string;
  period: string;
  category: "academic" | "leadership" | "international";
  highlights: string[];
}

export const PROFILE = {
  name: "Dr. Abdul Shakoor",
  credentials: "PhD, PFHEA, FPAE, FIEP",
  title: "Professor of Materials & Manufacturing Engineering",
  department: "Department of Mechanical Engineering",
  institution: "University of Engineering & Technology (UET), Peshawar",
  location: "Peshawar, Pakistan",
  summary:
    "Professor of Mechanical, Materials and Manufacturing Engineering with over 20 years of national and international experience in teaching, research, academic leadership, and industrial collaboration. Expertise spans polymer and composite materials, sustainable polymer recycling, circular economy, biodegradable materials, materials characterisation, and sustainable manufacturing.",
  secondarySummary:
    "As a WIPO-certified Master Trainer for IP Education in Pakistan, British Council Master Facilitator for Climate Education, and former Director of ORIC at UET Peshawar, Dr. Shakoor bridges fundamental materials science with technology commercialisation, intellectual property ecosystems, and climate action.",
  // Note: Direct phone/personal email are kept in structured inquiry form rather than exposed raw if preferred,
  // or displayed as official university contact per CV.
  officialEmail: "shakoor@uetpeshawar.edu.pk",
  academicLinks: [
    {
      label: "Google Scholar",
      url: "https://scholar.google.com/citations?user=OezNoM0AAAAJ&hl=en",
      description: "Citation metrics, h-index, and publication index",
    },
    {
      label: "ORCID",
      url: "https://orcid.org/0000-0003-2101-077X",
      handle: "0000-0003-2101-077X",
      description: "Verified persistent researcher identifier",
    },
    {
      label: "Web of Science",
      url: "https://www.webofscience.com/wos/author/record/HLV-9286-2023",
      handle: "HLV-9286-2023",
      description: "Clarivate Web of Science author record",
    },
    {
      label: "ResearchGate",
      url: "https://www.researchgate.net/profile/Dr-Abdul-Shakoor?ev=prf_overview",
      description: "Full-text research, projects, and collaborations",
    },
    {
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/dr-abdul-shakoor-pfhea-66309651/",
      description: "Academic leadership and professional network",
    },
  ] as AcademicLink[],
  metrics: [
    { value: "20+", label: "Years Academic & Research Experience" },
    { value: "50+", label: "Peer-Reviewed Publications" },
    { value: "PKR 965.5M", label: "R&D Portfolio Administered (ORIC)" },
    { value: "11 / 18", label: "International & National MOUs" },
  ],
};

export const QUALIFICATIONS: Qualification[] = [
  {
    degree: "Postdoctoral Researcher",
    institution: "Department of Materials Engineering (SAACME), Loughborough University",
    location: "United Kingdom",
    period: "July 2013 – Dec 2013",
    thesisOrFocus: "Experimental Design & Characterisation of Anti-Fouling Composite Coatings (Malinda & Gates Foundation)",
  },
  {
    degree: "Doctor of Philosophy (PhD) in Materials & Manufacturing Engineering",
    institution: "Department of Materials Engineering (SAACME), Loughborough University",
    location: "United Kingdom",
    period: "Sept 2009 – June 2013",
    thesisOrFocus: "Development of Novel Polymer Composites Reinforced with Mineral Fillers and Natural Fibres",
  },
  {
    degree: "MSc in Advanced Manufacturing Engineering & Management",
    institution: "Wolfson School of Mechanical & Manufacturing Engineering, Loughborough University",
    location: "United Kingdom",
    period: "Sept 2008 – Sept 2009",
  },
  {
    degree: "MSc in Engineering Control Systems & Instrumentation",
    institution: "School of Computing and Engineering, University of Huddersfield",
    location: "United Kingdom",
    period: "Dec 2004 – Dec 2005",
  },
  {
    degree: "Pg. Cert in Project Management & Pg. Cert in Personal and Professional Skills",
    institution: "Leeds Business School, Leeds Metropolitan University",
    location: "United Kingdom",
    period: "Sep 2004 – June 2005",
  },
  {
    degree: "Bachelor of Science (BS) in Mechanical Engineering",
    institution: "Department of Mechanical Engineering, UET Peshawar",
    location: "Pakistan",
    period: "Sept 2011 – June 2015*",
    note: "*Dates as listed in CV; flagged for confirmation against 2002 Lecturer appointment.",
  },
];

export const CAREER_TIMELINE: CareerRole[] = [
  {
    title: "Professor of Materials & Manufacturing",
    organization: "University of Engineering & Technology (UET), Peshawar",
    location: "Peshawar, Pakistan",
    period: "Nov 2018 – Present",
    category: "academic",
    highlights: [
      "Provide academic and strategic leadership in mechanical, materials, and manufacturing engineering.",
      "Develop and deliver UG/PG curricula in Industrial Materials, Composite Materials, Rapid Prototyping, Sustainable Engineering Design, and Advanced Materials Characterisation.",
      "Supervise 50+ postgraduate students and lead funded research in sustainable materials and circular economy.",
    ],
  },
  {
    title: "Master Facilitator, Climate Education",
    organization: "British Council",
    location: "Pakistan",
    period: "August 2024 – Present",
    category: "international",
    highlights: [
      "Design and lead high-impact climate education workshops and training programs empowering youth and educators across Pakistan.",
      "Develop participatory learning frameworks aligned with global sustainability goals.",
    ],
  },
  {
    title: "Master Trainer, IP Education & Ecosystem",
    organization: "World Intellectual Property Organisation (WIPO) Academy",
    location: "International / Pakistan",
    period: "Jan 2024 – Present",
    category: "international",
    highlights: [
      "Certified WIPO Master Trainer delivering advanced training on intellectual property rights, IP strategy, and innovation ecosystems.",
      "Build institutional capacity in IP literacy and research commercialisation across academia and industry.",
    ],
  },
  {
    title: "Manager, Technology Innovation Support Centre (TISC)",
    organization: "UET Peshawar",
    location: "Peshawar, Pakistan",
    period: "June 2020 – Sep 2024",
    category: "leadership",
    highlights: [
      "Directed university-based innovation hub providing patent search, IP landscaping, and technology transfer support.",
      "Collaborated with IPO Pakistan and WIPO to align university IP practices with global standards.",
    ],
  },
  {
    title: "Director – Office of Research, Innovation & Commercialisation (ORIC)",
    organization: "UET Peshawar",
    location: "Peshawar, Pakistan",
    period: "July 2017 – Feb 2021",
    category: "leadership",
    highlights: [
      "Administered a portfolio of 113+ national and international R&D projects valued at PKR 965.5 million.",
      "Authored UET's first-ever ORIC and Spin-off Company Policy and pioneered UET's first commercial technology licensing.",
      "Established 11 international and 18 national strategic partnerships (MOUs).",
    ],
  },
  {
    title: "Program Evaluator (Washington Accord)",
    organization: "Pakistan Engineering Council (PEC) & NTC",
    location: "Islamabad, Pakistan",
    period: "April 2015 – Present",
    category: "leadership",
    highlights: [
      "Official program evaluator assessing engineering programs against international Washington Accord accreditation standards.",
    ],
  },
  {
    title: "Associate Professor",
    organization: "UET Peshawar",
    location: "Peshawar, Pakistan",
    period: "July 2016 – Nov 2018",
    category: "academic",
    highlights: [
      "Led OBE curriculum design, MSc/PhD supervision, and PEC accreditation liaison.",
    ],
  },
  {
    title: "Research Associate (Malinda & Gates Foundation) & University Teacher",
    organization: "Loughborough University",
    location: "United Kingdom",
    period: "Sep 2009 – Dec 2013",
    category: "international",
    highlights: [
      "Conducted experimental characterisation of electroless/electroplated nickel-PTFE/Fre-kote composite coatings under Hydrothermal Carbonisation (HTC).",
      "Delivered lectures, tutorials, and laboratory supervision in the Department of Materials.",
    ],
  },
  {
    title: "Assistant Professor & Lecturer",
    organization: "UET Peshawar",
    location: "Peshawar, Pakistan",
    period: "Sep 2002 – July 2016",
    category: "academic",
    highlights: [
      "Taught core mechanical engineering courses, served as Lab In-Charge, and advised the ASME student chapter.",
    ],
  },
];

export const AWARDS_AND_FELLOWSHIPS = [
  "Principal Fellow (PFHEA) – Higher Education Academy, British Council & HEC (2026)",
  "National Engineering Excellence Award – Institute of Engineers Pakistan (IEP)",
  "Associate Fellow (AFHEA) – Higher Education Academy, British Council & HEC (2023)",
  "Fellow Institute of Engineers Pakistan (FIEP)",
  "Fellow Pakistan Academy of Engineering (FPAE)",
  "Post-Doc Fellowship – Malinda & Gates Foundation (2013), Loughborough University, UK",
  "University Teacher Award (2009–2013) – Loughborough University, UK",
  "Foreign Scholarship Award for MS leading to PhD – HEC Pakistan at Loughborough University, UK",
  "Graduate School Assistantship (2010–2013) – SACME, Loughborough University, UK",
  "Sponsorships from HEC & PSF to Visit Chinese Universities for Research Collaborations (2019)",
];

export const JOURNAL_REVIEWER_ROLES = [
  { journal: "Energy Policy", details: "I.F. = 4.599 | ISSN: 0301-4215" },
  { journal: "Polymer Composites", details: "I.F. = 2.324 | ISSN: 1548-0569" },
  { journal: "Polymer Engineering & Science", details: "I.F. = 1.449 | ISSN: 1548-2634" },
  { journal: "Sigma Journal of Engineering and Natural Sciences", details: "Q4 Journal" },
  { journal: "Journal of Engineering and Applied Sciences", details: "HEC 'X' Category | ISSN: 1023-862X" },
  { journal: "Technical Journal of UET, Taxila", details: "HEC 'Y' Category" },
];
