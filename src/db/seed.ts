import { eq } from "drizzle-orm";
import {
  getDb,
  roles,
  academicProfile,
  qualifications,
  careerTimeline,
  academicMetrics,
  awards,
  researchInterests,
  technicalSkills,
  languages,
  publicationCategories,
  publications,
  researchProjects,
  academicProfiles,
  speakingEngagements,
  journalReviewerRoles,
  documentCategories,
  eventCategories,
  sustainabilityProjects,
  technologyTransfer,
  privateReferences,
} from "./index";
import {
  PROFILE,
  QUALIFICATIONS,
  CAREER_TIMELINE,
  AWARDS_AND_FELLOWSHIPS,
  JOURNAL_REVIEWER_ROLES,
} from "../data/profile";
import {
  RESEARCH_INTERESTS,
  TECHNICAL_SKILLS,
  FUNDED_PROJECTS,
} from "../data/research";
import { PUBLICATIONS } from "../data/publications";
import { KEYNOTE_TALKS } from "../data/impact";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

async function seed() {
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL is not configured. Cannot run seed.");
  }

  console.log("Seeding roles...");
  const roleRows = [
    {
      name: "super_admin" as const,
      description: "Full administrative access including users and security.",
      permissions: ["*"],
    },
    {
      name: "content_admin" as const,
      description: "Manage publications, projects, events, documents, and updates.",
      permissions: [
        "profile:write",
        "content:write",
        "content:publish",
        "inquiries:read",
        "inquiries:write",
      ],
    },
    {
      name: "editor" as const,
      description: "Create and edit draft records without publishing or security changes.",
      permissions: ["content:write"],
    },
  ];
  for (const r of roleRows) {
    await db.insert(roles).values(r).onConflictDoNothing({ target: roles.name });
  }

  console.log("Seeding academic profile...");
  const existingProfiles = await db.select().from(academicProfile).limit(1);
  let profileId: string;
  if (existingProfiles.length > 0) {
    profileId = existingProfiles[0].id;
  } else {
    const [inserted] = await db
      .insert(academicProfile)
      .values({
        fullName: PROFILE.name,
        credentials: PROFILE.credentials,
        designation: PROFILE.title,
        department: PROFILE.department,
        institution: PROFILE.institution,
        location: PROFILE.location,
        shortBio: PROFILE.summary,
        mediumBio: `${PROFILE.summary} ${PROFILE.secondarySummary}`,
        fullBio: `${PROFILE.summary}\n\n${PROFILE.secondarySummary}`,
        officialEmail: PROFILE.officialEmail,
        showOfficialEmail: true,
        phone: "+92 (0) 345 5646565",
        showPhone: false, // Requires explicit admin approval before public display
        portraitPath: "/images/professor-shakoor.jpg",
        reviewStatus: "published",
      })
      .returning({ id: academicProfile.id });
    profileId = inserted.id;
  }

  console.log("Seeding qualifications (flagging BS 2011-2015 for review)...");
  const existingQuals = await db.select().from(qualifications);
  if (existingQuals.length === 0) {
    for (let i = 0; i < QUALIFICATIONS.length; i++) {
      const q = QUALIFICATIONS[i];
      const needsReview = Boolean(q.note);
      await db.insert(qualifications).values({
        profileId,
        degree: q.degree,
        institution: q.institution,
        country: q.location,
        periodLabel: q.period,
        thesisOrFocus: q.thesisOrFocus ?? null,
        verificationNote: q.note ?? null,
        displayOrder: i,
        reviewStatus: needsReview ? "needs_review" : "published",
      });
    }
  }

  console.log("Seeding career timeline...");
  const existingRoles = await db.select().from(careerTimeline);
  if (existingRoles.length === 0) {
    for (let i = 0; i < CAREER_TIMELINE.length; i++) {
      const c = CAREER_TIMELINE[i];
      await db.insert(careerTimeline).values({
        profileId,
        title: c.title,
        organization: c.organization,
        location: c.location,
        periodLabel: c.period,
        category: c.category,
        isConcurrent: true,
        highlights: c.highlights,
        displayOrder: i,
        reviewStatus: "published",
      });
    }
  }

  console.log("Seeding academic metrics...");
  for (let i = 0; i < PROFILE.metrics.length; i++) {
    const m = PROFILE.metrics[i];
    await db
      .insert(academicMetrics)
      .values({
        profileId,
        metricKey: slugify(m.label),
        label: m.label,
        value: m.value,
        sourceReference: "Dr. Abdul Shakoor 10-page CV",
        isHistorical: m.label.includes("ORIC") || m.label.includes("MOUs"),
        displayOrder: i,
        reviewStatus: "published",
      })
      .onConflictDoNothing({ target: academicMetrics.metricKey });
  }

  console.log("Seeding awards & research interests...");
  const existingAwards = await db.select().from(awards);
  if (existingAwards.length === 0) {
    for (let i = 0; i < AWARDS_AND_FELLOWSHIPS.length; i++) {
      await db.insert(awards).values({
        profileId,
        title: AWARDS_AND_FELLOWSHIPS[i],
        displayOrder: i,
        reviewStatus: "published",
      });
    }
  }

  for (let i = 0; i < RESEARCH_INTERESTS.length; i++) {
    await db
      .insert(researchInterests)
      .values({
        profileId,
        topic: RESEARCH_INTERESTS[i],
        displayOrder: i,
        reviewStatus: "published",
      })
      .onConflictDoNothing({ target: researchInterests.topic });
  }

  const existingSkills = await db.select().from(technicalSkills);
  if (existingSkills.length === 0) {
    let order = 0;
    for (const group of TECHNICAL_SKILLS) {
      for (const item of group.items) {
        await db.insert(technicalSkills).values({
          category: group.category,
          skillName: item,
          displayOrder: order++,
          reviewStatus: "published",
        });
      }
    }
  }

  const langList = [
    { name: "English", proficiencyNote: null },
    { name: "Urdu", proficiencyNote: "National Language" },
    { name: "Pushto", proficiencyNote: "Native speaker" },
  ];
  for (let i = 0; i < langList.length; i++) {
    await db
      .insert(languages)
      .values({ ...langList[i], displayOrder: i })
      .onConflictDoNothing({ target: languages.name });
  }

  console.log("Seeding publication categories & publications...");
  const pubCatMap = new Map<string, string>();
  const pubCats = [
    { slug: "international-journal", name: "International Journal", displayOrder: 0 },
    { slug: "national-journal", name: "National Journal", displayOrder: 1 },
    { slug: "international-conference", name: "International Conference", displayOrder: 2 },
    { slug: "book-chapter", name: "Book Chapter", displayOrder: 3 },
  ];
  for (const cat of pubCats) {
    await db
      .insert(publicationCategories)
      .values(cat)
      .onConflictDoNothing({ target: publicationCategories.slug });
    const [row] = await db
      .select()
      .from(publicationCategories)
      .where(eq(publicationCategories.slug, cat.slug));
    if (row) pubCatMap.set(cat.name, row.id);
  }

  for (const pub of PUBLICATIONS) {
    const categoryId = pubCatMap.get(pub.category);
    if (!categoryId) continue;
    await db
      .insert(publications)
      .values({
        legacyKey: pub.id,
        categoryId,
        title: pub.title,
        authorsText: pub.authors,
        venue: pub.venue,
        year: pub.year,
        indexing: pub.indexing,
        impactFactor: pub.impactFactor ?? null,
        quartile: pub.quartile ?? null,
        isFeatured: Boolean(pub.featured),
        reviewStatus: "published",
      })
      .onConflictDoNothing({ target: publications.legacyKey });
  }

  console.log("Seeding research projects...");
  for (const proj of FUNDED_PROJECTS) {
    const statusMap = {
      Active: "active" as const,
      Completed: "completed" as const,
      Submitted: "submitted" as const,
    };
    await db
      .insert(researchProjects)
      .values({
        slug: slugify(proj.title),
        title: proj.title,
        role: proj.role,
        funder: proj.funder,
        amountText: proj.amount ?? null,
        periodLabel: proj.period,
        category: proj.category,
        status: statusMap[proj.status],
        isFeatured: proj.status === "Active" || Boolean(proj.amount),
        reviewStatus: "published",
      })
      .onConflictDoNothing({ target: researchProjects.slug });
  }

  console.log("Seeding academic identity profiles...");
  for (let i = 0; i < PROFILE.academicLinks.length; i++) {
    const link = PROFILE.academicLinks[i];
    await db
      .insert(academicProfiles)
      .values({
        profileId,
        platform: slugify(link.label),
        label: link.label,
        url: link.url,
        handle: link.handle ?? null,
        description: link.description ?? null,
        isVerified: true,
        publicDisplay: true,
        displayOrder: i,
      })
      .onConflictDoNothing({ target: academicProfiles.platform });
  }
  await db
    .insert(academicProfiles)
    .values({
      profileId,
      platform: "uet-peshawar",
      label: "UET Peshawar",
      url: "https://www.uetpeshawar.edu.pk",
      description:
        "Professor of Materials & Manufacturing Engineering, Department of Mechanical Engineering.",
      badge: "Institutional Home",
      isVerified: true,
      publicDisplay: true,
      displayOrder: PROFILE.academicLinks.length,
    })
    .onConflictDoNothing({ target: academicProfiles.platform });

  console.log("Seeding keynote talks & reviewer roles...");
  const existingTalks = await db.select().from(speakingEngagements);
  if (existingTalks.length === 0) {
    for (const talk of KEYNOTE_TALKS) {
      await db.insert(speakingEngagements).values({
        title: talk.title,
        eventName: talk.event,
        year: talk.year,
        presentationType: "Invited Keynote",
        reviewStatus: "published",
      });
    }
  }

  const existingReviewers = await db.select().from(journalReviewerRoles);
  if (existingReviewers.length === 0) {
    for (const rev of JOURNAL_REVIEWER_ROLES) {
      await db.insert(journalReviewerRoles).values({
        journalName: rev.journal,
        details: rev.details,
        reviewStatus: "published",
      });
    }
  }

  console.log("Seeding categories, sustainability & technology transfer...");
  for (const dc of [
    { slug: "academic-cv", name: "Academic CV" },
    { slug: "research-papers", name: "Research Publications" },
    { slug: "presentations", name: "Presentations & Keynotes" },
    { slug: "ip-resources", name: "Innovation & IP Resources" },
  ]) {
    await db
      .insert(documentCategories)
      .values(dc)
      .onConflictDoNothing({ target: documentCategories.slug });
  }

  for (const ec of [
    { slug: "conference", name: "Conference" },
    { slug: "workshop", name: "Workshop" },
    { slug: "symposium", name: "Symposium" },
    { slug: "seminar", name: "Seminar" },
  ]) {
    await db
      .insert(eventCategories)
      .values(ec)
      .onConflictDoNothing({ target: eventCategories.slug });
  }

  const existingSust = await db.select().from(sustainabilityProjects);
  if (existingSust.length === 0) {
    await db.insert(sustainabilityProjects).values([
      {
        title: "Energy Conservation & Green Nudges (British Council)",
        pillar: "Green Nudges",
        partner: "British Council UK",
        periodLabel: "April 2025 – March 2026",
        reviewStatus: "published",
      },
      {
        title: "Climate Change & Air Quality Initiatives (SEED Project)",
        pillar: "Climate Education",
        partner: "Adam Smith International (ASI-UK)",
        periodLabel: "Oct 2023 – Oct 2024",
        reviewStatus: "published",
      },
    ]);
  }

  const existingTT = await db.select().from(technologyTransfer);
  if (existingTT.length === 0) {
    await db.insert(technologyTransfer).values([
      {
        title: "First ORIC & Spin-off Company Policy — UET Peshawar",
        organization: "UET Peshawar",
        yearLabel: "2017–2021",
        reviewStatus: "published",
      },
      {
        title: "First UET Commercial Technology Licensing to Industry",
        organization: "UET Peshawar",
        yearLabel: "2017–2021",
        reviewStatus: "published",
      },
    ]);
  }

  console.log("Seeding private referees (strictly public_display = false)...");
  const existingRefs = await db.select().from(privateReferences);
  if (existingRefs.length === 0) {
    await db.insert(privateReferences).values([
      {
        name: "Dr Noreen L Thomas (FIMMM, C.Eng)",
        title: "Visiting Fellow of Polymer Science & Technology",
        institution: "Loughborough University, UK",
        email: "n.l.thomas@lboro.ac.uk",
        publicDisplay: false,
      },
      {
        name: "Zahid Ayub, Ph.D., P.E.",
        title: "Fellow ASME, Fellow ASHRAE; Director Technical",
        institution: "ISOTHERM, Inc., Arlington, Texas",
        email: "Zahid@iso-therm.com",
        websiteUrl: "https://www.iso-therm.com",
        publicDisplay: false,
      },
      {
        name: "Dr. Shahid Maqsood",
        title: "Professor, College of Engineering & Computing",
        institution: "American University of Bahrain, Kingdom of Bahrain",
        email: "smaqsood@gmail.com",
        publicDisplay: false,
      },
      {
        name: "Dr. M A Irfan (CEM – USA)",
        title: "Associate Professor / Meritorious Professor, Director CIBEA",
        institution: "Kent State University Trumbull Campus / US-P CASE UET Peshawar",
        email: "mairfan62@gmail.com",
        publicDisplay: false,
      },
    ]);
  }

  console.log("Seed completed successfully.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
