export interface KeynoteTalk {
  title: string;
  event: string;
  year: number;
}

export const KEYNOTE_TALKS: KeynoteTalk[] = [
  {
    title: "Pakistan Innovation Landscape & IPR Ecosystem",
    event: "1st International Conference on Technology & Sustainable Solutions (ICTSS)",
    year: 2026,
  },
  {
    title: "Behavioural pathways to campus sustainability: reducing energy use and climate impact through green nudges",
    event: "International Symposium on Climate Change and Environmental Sustainability (ISCES)",
    year: 2026,
  },
  {
    title: "Green nudges for climate action: inspiring Behavioral changes in academia",
    event: "International Conference on Climate Change and Environmental Sustainability (ICCESC)",
    year: 2025,
  },
  {
    title: "Development of Novel Biopolymer composites for structural applications",
    event: "International Conference on Polymers and Composites (IPC)",
    year: 2023,
  },
  {
    title: "Sustainability in Plastic Industry - A way forward to Meet the Environmental Challenges and Legislative Concerns",
    event: "1st IMCEET",
    year: 2023,
  },
  {
    title: "Biopolymer and its Composites: Development and Up-scaling",
    event: "1st Joint National Universities SIP-UP",
    year: 2023,
  },
  {
    title: "Development in Biocomposites – Opportunities & Challenges",
    event: "Sustainability in Process Industry (SPI)",
    year: 2022,
  },
  {
    title: "Effect of copolymers on processing of polymer composites",
    event: "International Conference on Power Generation Systems and Renewable Energy Technologies (PGSRET)",
    year: 2018,
  },
];

export const INNOVATION_PILLARS = [
  {
    title: "ORIC & Research Commercialisation",
    subtitle: "Director, ORIC (2017–2021) | UET Peshawar",
    points: [
      "Administered 113+ national and international R&D projects valued at PKR 965.5 million.",
      "Authored UET Peshawar's first-ever ORIC and Spin-off Company Policy.",
      "Pioneered UET's first commercial technology licensing agreement to industry.",
      "Established 11 international and 18 national strategic partnerships (MOUs).",
    ],
  },
  {
    title: "WIPO IP Education & TISC Leadership",
    subtitle: "Master Trainer, WIPO Academy (2024–Present) | Manager, TISC (2020–2024)",
    points: [
      "Certified Master Trainer under the World Intellectual Property Organisation (WIPO) for Pakistan.",
      "Directed UET's Technology Innovation Support Centre (TISC) in collaboration with IPO Pakistan and WIPO.",
      "Provided strategic patent search, IP landscaping, and commercialisation advisory to researchers.",
    ],
  },
  {
    title: "Climate Education & Green Nudges",
    subtitle: "Master Facilitator, British Council (2024–Present) | PI, ASI-UK & British Council",
    points: [
      "Designed and led high-impact climate education workshops empowering youth and educators across Pakistan.",
      "Principal Investigator on British Council (PKR 2.2M) and Adam Smith International (PKR 2.0M) Green Nudges climate projects.",
      "Advancing behavioural science interventions for urban energy conservation and campus sustainability.",
    ],
  },
];

export interface ConsultancyArea {
  title: string;
  description: string;
}

export const CONSULTANCY_SERVICES = {
  heading: "Consultancy Services | Engineering, Sustainability & Institutional Development",
  intro:
    "Drawing on over 20 years of experience in engineering, higher education, research, innovation, institutional leadership, and international development, Dr. Abdul Shakoor provides technical expertise, strategic insight, and practical solutions grounded in collaboration and evidence-informed decision-making.",
  areas: [
    {
      title: "Engineering & Technical Consultancy",
      description:
        "Mechanical Engineering, HVAC Design, Supervision, Execution, Commissioning, and Implementation.",
    },
    {
      title: "Energy & Sustainability",
      description:
        "Energy Conservation and Efficiency, Climate Action, Green Nudges, Circular Economy, Sustainable Engineering, and Net Zero Strategies.",
    },
    {
      title: "Manufacturing & Materials",
      description:
        "Advanced Manufacturing, Materials Characterisation, Polymer and Bio-composites, Quality Engineering, and Process Improvement.",
    },
    {
      title: "TVET & Skills Development",
      description:
        "Training Design, Workforce Development, Capacity Building, Industry Linkages, and TVET Policy and Strategy.",
    },
    {
      title: "Curriculum & Programme Development",
      description:
        "Curriculum Design, Outcome-Based Education (OBE), Assessment and Evaluation, and Digital Learning Solutions.",
    },
    {
      title: "Institutional Development & Policy",
      description:
        "Institutional Review, Programme Evaluation, Accreditation Support, Quality Assurance, Research and Innovation, Technology Commercialisation, and Policy Advisory.",
    },
  ] as ConsultancyArea[],
  partners:
    "Open to collaborating with government departments, industry, international donors, universities, development partners, NGOs, and public and private sector organisations.",
};
