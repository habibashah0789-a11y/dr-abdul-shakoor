export interface FundedProject {
  title: string;
  role: string;
  funder: string;
  amount?: string;
  period: string;
  status: "Active" | "Completed" | "Submitted";
  category: "Climate & Energy" | "Materials & Composites" | "Biomedical" | "Industrial";
}

export const RESEARCH_INTERESTS = [
  "Circular Economy & Green Nudges",
  "Polymer & Composite Materials",
  "Biodegradable Materials & Biocomposites",
  "PV Modules Reliability & Recycling",
  "Biomaterials & Orthopedic Applications",
  "Rapid Prototyping & Additive Manufacturing (3D Printing, FDM, SLS)",
  "IP Education, Tech-Transfer & Commercialisation",
  "Climate Education & Eco-Indicator Assessment",
  "Energy Conservation & Sustainable Development",
  "Materials Processing & Anti-Fouling Coatings",
];

export const TECHNICAL_SKILLS = [
  {
    category: "Materials Processing",
    items: ["Injection Moulding", "Blow Moulding", "Compression Moulding"],
  },
  {
    category: "Characterisation Techniques",
    items: ["SEM", "TEM", "XRD", "AFM", "DSC", "TGA", "Hardness", "UTM", "Impact Testing", "Microstructure Analysis"],
  },
  {
    category: "Additive Manufacturing",
    items: ["3D Printing", "Fused Deposition Modelling (FDM)", "Selective Laser Sintering (SLS)"],
  },
  {
    category: "Materials Selection & Analysis",
    items: ["Granta CES Edupack", "ImageJ", "Origin"],
  },
];

export const FUNDED_PROJECTS: FundedProject[] = [
  {
    title: "Catalysing Energy Efficiency through Green Nudges in Government Housing Societies",
    role: "Principal Investigator / Project Lead",
    funder: "British Council UK",
    amount: "PKR 2.200 Million",
    period: "April 2025 – March 2026",
    status: "Active",
    category: "Climate & Energy",
  },
  {
    title: "Establishing a National Centre for Circular Economy and Sustainable Resource Management in Pakistan",
    role: "Lead Consortium",
    funder: "Erasmus+ Capacity Building in Higher Education (CBHE)",
    period: "Submitted",
    status: "Submitted",
    category: "Climate & Energy",
  },
  {
    title: "Green Nudges Grants: Climate Change & Air Quality Initiatives (SEED Project)",
    role: "Principal Investigator",
    funder: "Adam Smith International (ASI-UK)",
    amount: "PKR 2.00 Million",
    period: "Oct 2023 – Oct 2024",
    status: "Completed",
    category: "Climate & Energy",
  },
  {
    title: "Hygrothermal Effect and Analysis of Advanced Composite Materials",
    role: "Principal Investigator",
    funder: "Higher Education Commission (HEC NRPU)",
    amount: "PKR 2.45 Million",
    period: "2023 – 2024",
    status: "Completed",
    category: "Materials & Composites",
  },
  {
    title: "Youth Business Development, ERDA Project",
    role: "Project Manager",
    funder: "USAID – TiE",
    period: "June 2023 – Jan 2024",
    status: "Completed",
    category: "Climate & Energy",
  },
  {
    title: "Incorporation of Nanoclay in HDPE/CaCO3 for Enhancement in Mechanical and Thermal Properties",
    role: "Principal Investigator",
    funder: "Ahmad Saeed & Co. / BOASAR, UET Peshawar",
    period: "2020",
    status: "Completed",
    category: "Materials & Composites",
  },
  {
    title: "Microstructural Analysis of Failed Exhaust Valves of a Heavy-Duty Natural Gas-Powered I.C. Engine",
    role: "Principal Investigator",
    funder: "Caterpillar Ltd & Mari Gas Ltd",
    amount: "PKR 1.52 Million",
    period: "2019",
    status: "Completed",
    category: "Industrial",
  },
  {
    title: "Development of Total Hip Joint Replacements with Enhanced Wear Properties using UHMWPE",
    role: "Co-Principal Investigator",
    funder: "PSF – NSFC",
    amount: "PKR 3.48 Million",
    period: "2018 – 2019",
    status: "Completed",
    category: "Biomedical",
  },
  {
    title: "Fracture Toughness Analysis of Coated Ti Alloys using the Indentation Technique for Biomedical Applications",
    role: "Principal Investigator",
    funder: "HEC-Endowment Fund & BOASAR, UET Peshawar",
    period: "2018",
    status: "Completed",
    category: "Biomedical",
  },
];

export const SUPERVISION_HIGHLIGHTS = {
  phd: [
    "Produced 1 PhD as Home Supervisor at Imperial College London under the Schlumberger Scholarship 'Faculty for the Future Program'.",
    "Currently supervising 3 PhD students at UET Peshawar.",
    "Key PhD topics: Coated Ti Alloys for Biomedical Applications; Polymeric Nanocomposites for Construction; PCM-based Composite Material Systems for Energy Storage.",
  ],
  masters: [
    "Produced 15 Master's students in the last 5 years; 6 currently in progress.",
    "Conducted more than 20 MS thesis examinations.",
    "Key MS topics: Anti-coil coatings for PV Modules (Quaid-e-Azam Solar Park); Economic recycling & silicon extraction for PV modules; 3D-printed FDM lattice structures; Hybrid PLA/Flax/NBR composites; UHMWPE hip joint replacements.",
  ],
};
