import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  doublePrecision,
  primaryKey,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const adminRoleEnum = pgEnum("admin_role", [
  "super_admin",
  "content_admin",
  "editor",
]);

export const reviewStatusEnum = pgEnum("review_status", [
  "imported",
  "needs_review",
  "verified",
  "approved",
  "published",
  "archived",
]);

export const projectStatusEnum = pgEnum("project_status", [
  "submitted",
  "active",
  "completed",
  "archived",
]);

export const sourceTypeEnum = pgEnum("update_source_type", [
  "linkedin_api",
  "admin_manual",
]);

export const inquiryStatusEnum = pgEnum("inquiry_status", [
  "new",
  "pending",
  "under_review",
  "responded",
  "archived",
]);

export const visibilityEnum = pgEnum("resource_visibility", [
  "public",
  "private",
  "restricted",
]);

// ---------------------------------------------------------------------------
// 1. Admin, RBAC & Audit Logs
// ---------------------------------------------------------------------------

export const roles = pgTable("roles", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: adminRoleEnum("name").notNull().unique(),
  description: text("description"),
  permissions: jsonb("permissions").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const adminUsers = pgTable("admin_users", {
  id: uuid("id").defaultRandom().primaryKey(),
  authUserId: uuid("auth_user_id").notNull().unique(),
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  roleId: uuid("role_id")
    .notNull()
    .references(() => roles.id, { onDelete: "restrict" }),
  isActive: boolean("is_active").notNull().default(true),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    adminUserId: uuid("admin_user_id").references(() => adminUsers.id, {
      onDelete: "set null",
    }),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    ipAddress: text("ip_address"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("audit_logs_entity_idx").on(table.entityType, table.entityId),
    index("audit_logs_created_idx").on(table.createdAt),
  ]
);

// ---------------------------------------------------------------------------
// 2. Academic Profile, Qualifications, Timeline, Awards & Metrics
// ---------------------------------------------------------------------------

export const academicProfile = pgTable("academic_profile", {
  id: uuid("id").defaultRandom().primaryKey(),
  fullName: text("full_name").notNull(),
  credentials: text("credentials").notNull(),
  designation: text("designation").notNull(),
  department: text("department").notNull(),
  institution: text("institution").notNull(),
  location: text("location").notNull(),
  shortBio: text("short_bio").notNull(),
  mediumBio: text("medium_bio"),
  fullBio: text("full_bio"),
  officialEmail: text("official_email").notNull(),
  showOfficialEmail: boolean("show_official_email").notNull().default(true),
  phone: text("phone"),
  showPhone: boolean("show_phone").notNull().default(false),
  portraitPath: text("portrait_path"),
  reviewStatus: reviewStatusEnum("review_status").notNull().default("published"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const qualifications = pgTable("qualifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  profileId: uuid("profile_id")
    .notNull()
    .references(() => academicProfile.id, { onDelete: "cascade" }),
  degree: text("degree").notNull(),
  institution: text("institution").notNull(),
  department: text("department"),
  country: text("country").notNull(),
  startDate: text("start_date"),
  endDate: text("end_date"),
  periodLabel: text("period_label").notNull(),
  thesisOrFocus: text("thesis_or_focus"),
  verificationNote: text("verification_note"),
  displayOrder: integer("display_order").notNull().default(0),
  reviewStatus: reviewStatusEnum("review_status").notNull().default("needs_review"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const careerTimeline = pgTable(
  "career_timeline",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => academicProfile.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    organization: text("organization").notNull(),
    location: text("location").notNull(),
    country: text("country"),
    startDate: text("start_date"),
    endDate: text("end_date"),
    periodLabel: text("period_label").notNull(),
    category: text("category").notNull(), // academic | leadership | international
    isConcurrent: boolean("is_concurrent").notNull().default(false),
    highlights: jsonb("highlights").$type<string[]>().notNull().default([]),
    imageUrl: text("image_url"),
    displayOrder: integer("display_order").notNull().default(0),
    reviewStatus: reviewStatusEnum("review_status").notNull().default("published"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("career_timeline_order_idx").on(table.displayOrder)]
);

export const academicMetrics = pgTable("academic_metrics", {
  id: uuid("id").defaultRandom().primaryKey(),
  profileId: uuid("profile_id")
    .notNull()
    .references(() => academicProfile.id, { onDelete: "cascade" }),
  metricKey: text("metric_key").notNull().unique(),
  label: text("label").notNull(),
  value: text("value").notNull(),
  unit: text("unit"),
  description: text("description"),
  sourceReference: text("source_reference"),
  periodLabel: text("period_label"),
  isHistorical: boolean("is_historical").notNull().default(false),
  lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }),
  displayOrder: integer("display_order").notNull().default(0),
  reviewStatus: reviewStatusEnum("review_status").notNull().default("published"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const awards = pgTable("awards", {
  id: uuid("id").defaultRandom().primaryKey(),
  profileId: uuid("profile_id")
    .notNull()
    .references(() => academicProfile.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  issuingOrganization: text("issuing_organization"),
  yearLabel: text("year_label"),
  verificationNote: text("verification_note"),
  displayOrder: integer("display_order").notNull().default(0),
  reviewStatus: reviewStatusEnum("review_status").notNull().default("published"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const professionalMemberships = pgTable("professional_memberships", {
  id: uuid("id").defaultRandom().primaryKey(),
  profileId: uuid("profile_id")
    .notNull()
    .references(() => academicProfile.id, { onDelete: "cascade" }),
  credential: text("credential").notNull(),
  organization: text("organization").notNull(),
  periodLabel: text("period_label"),
  verificationNote: text("verification_note"),
  publicDisplay: boolean("public_display").notNull().default(true),
  reviewStatus: reviewStatusEnum("review_status").notNull().default("needs_review"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const researchInterests = pgTable("research_interests", {
  id: uuid("id").defaultRandom().primaryKey(),
  profileId: uuid("profile_id")
    .notNull()
    .references(() => academicProfile.id, { onDelete: "cascade" }),
  topic: text("topic").notNull().unique(),
  description: text("description"),
  displayOrder: integer("display_order").notNull().default(0),
  reviewStatus: reviewStatusEnum("review_status").notNull().default("published"),
});

export const technicalSkills = pgTable("technical_skills", {
  id: uuid("id").defaultRandom().primaryKey(),
  category: text("category").notNull(),
  skillName: text("skill_name").notNull(),
  displayOrder: integer("display_order").notNull().default(0),
  reviewStatus: reviewStatusEnum("review_status").notNull().default("published"),
});

export const languages = pgTable("languages", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  proficiencyNote: text("proficiency_note"),
  displayOrder: integer("display_order").notNull().default(0),
});

// ---------------------------------------------------------------------------
// 3. Publications & Research Projects
// ---------------------------------------------------------------------------

export const publicationCategories = pgTable("publication_categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  displayOrder: integer("display_order").notNull().default(0),
});

export const publications = pgTable(
  "publications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    legacyKey: text("legacy_key").unique(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => publicationCategories.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    authorsText: text("authors_text").notNull(),
    venue: text("venue").notNull(),
    year: integer("year").notNull(),
    volume: text("volume"),
    issue: text("issue"),
    pages: text("pages"),
    doi: text("doi"),
    publisher: text("publisher"),
    externalUrl: text("external_url"),
    pdfPath: text("pdf_path"),
    abstract: text("abstract"),
    indexing: text("indexing"),
    impactFactor: text("impact_factor"),
    quartile: text("quartile"),
    sourcePage: integer("source_page"),
    isFeatured: boolean("is_featured").notNull().default(false),
    possibleDuplicateOf: uuid("possible_duplicate_of"),
    verificationNote: text("verification_note"),
    reviewStatus: reviewStatusEnum("review_status").notNull().default("published"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("publications_year_idx").on(table.year),
    index("publications_category_idx").on(table.categoryId),
    index("publications_status_idx").on(table.reviewStatus),
  ]
);

export const publicationAuthors = pgTable("publication_authors", {
  id: uuid("id").defaultRandom().primaryKey(),
  publicationId: uuid("publication_id")
    .notNull()
    .references(() => publications.id, { onDelete: "cascade" }),
  authorName: text("author_name").notNull(),
  authorOrder: integer("author_order").notNull().default(0),
  isPrimaryProfile: boolean("is_primary_profile").notNull().default(false),
});

export const researchProjects = pgTable(
  "research_projects",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    role: text("role").notNull(),
    funder: text("funder").notNull(),
    country: text("country"),
    amountText: text("amount_text"),
    currency: text("currency").default("PKR"),
    periodLabel: text("period_label").notNull(),
    startDate: text("start_date"),
    endDate: text("end_date"),
    category: text("category").notNull(),
    status: projectStatusEnum("status").notNull().default("completed"),
    summary: text("summary"),
    objectives: text("objectives"),
    methodology: text("methodology"),
    outcomes: text("outcomes"),
    featuredImage: text("featured_image"),
    externalUrl: text("external_url"),
    isFeatured: boolean("is_featured").notNull().default(false),
    verificationNote: text("verification_note"),
    reviewStatus: reviewStatusEnum("review_status").notNull().default("published"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("projects_status_idx").on(table.status),
    index("projects_category_idx").on(table.category),
  ]
);

export const projectPublications = pgTable(
  "project_publications",
  {
    projectId: uuid("project_id")
      .notNull()
      .references(() => researchProjects.id, { onDelete: "cascade" }),
    publicationId: uuid("publication_id")
      .notNull()
      .references(() => publications.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.projectId, table.publicationId] })]
);

export const supervisionRecords = pgTable("supervision_records", {
  id: uuid("id").defaultRandom().primaryKey(),
  level: text("level").notNull(), // phd | masters | fyp
  thesisTitle: text("thesis_title").notNull(),
  institution: text("institution"),
  fundingSource: text("funding_source"),
  supervisionRole: text("supervision_role"),
  status: text("status").notNull().default("completed"), // completed | in_progress
  reviewStatus: reviewStatusEnum("review_status").notNull().default("published"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// 4. Academic Identity, LinkedIn & Sync Logs
// ---------------------------------------------------------------------------

export const academicProfiles = pgTable("academic_profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  profileId: uuid("profile_id")
    .notNull()
    .references(() => academicProfile.id, { onDelete: "cascade" }),
  platform: text("platform").notNull().unique(),
  label: text("label").notNull(),
  url: text("url").notNull(),
  handle: text("handle"),
  description: text("description"),
  badge: text("badge"),
  isVerified: boolean("is_verified").notNull().default(true),
  publicDisplay: boolean("public_display").notNull().default(true),
  lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }),
  displayOrder: integer("display_order").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const externalProfileConnections = pgTable("external_profile_connections", {
  id: uuid("id").defaultRandom().primaryKey(),
  provider: text("provider").notNull().unique(), // linkedin
  memberId: text("member_id"),
  authorName: text("author_name"),
  encryptedAccessToken: text("encrypted_access_token"),
  tokenIv: text("token_iv"),
  tokenTag: text("token_tag"),
  permissionStatus: text("permission_status").notNull().default("unknown"),
  lastSyncAt: timestamp("last_sync_at", { withTimezone: true }),
  lastSyncState: text("last_sync_state").notNull().default("not_connected"),
  lastSyncError: text("last_sync_error"),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const integrationSyncLogs = pgTable("integration_sync_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  connectionId: uuid("connection_id").references(
    () => externalProfileConnections.id,
    { onDelete: "set null" }
  ),
  provider: text("provider").notNull(),
  state: text("state").notNull(),
  itemsAdded: integer("items_added").notNull().default(0),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const announcements = pgTable(
  "announcements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    externalPostId: text("external_post_id").unique(),
    platform: text("platform").notNull().default("linkedin"),
    authorName: text("author_name").notNull(),
    postText: text("post_text").notNull(),
    postUrl: text("post_url").notNull(),
    mediaUrl: text("media_url"),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
    synchronizedAt: timestamp("synchronized_at", { withTimezone: true }),
    sourceType: sourceTypeEnum("source_type").notNull().default("admin_manual"),
    status: text("status").notNull().default("published"), // published | draft
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("announcements_external_id_idx").on(table.externalPostId),
    index("announcements_published_idx").on(table.publishedAt),
  ]
);

// ---------------------------------------------------------------------------
// 5. Innovation, Sustainability, Collaborations & Events
// ---------------------------------------------------------------------------

export const patents = pgTable("patents", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  referenceNumber: text("reference_number"),
  status: text("status").notNull().default("pending"),
  filingDate: text("filing_date"),
  description: text("description"),
  reviewStatus: reviewStatusEnum("review_status").notNull().default("needs_review"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const technologyTransfer = pgTable("technology_transfer", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  organization: text("organization"),
  description: text("description"),
  yearLabel: text("year_label"),
  reviewStatus: reviewStatusEnum("review_status").notNull().default("published"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sustainabilityProjects = pgTable("sustainability_projects", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  pillar: text("pillar").notNull(), // Circular Economy | Green Nudges | PV Recycling | Climate Education
  description: text("description"),
  partner: text("partner"),
  periodLabel: text("period_label"),
  reviewStatus: reviewStatusEnum("review_status").notNull().default("published"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const countries = pgTable("countries", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
});

export const institutions = pgTable("institutions", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  city: text("city"),
  countryId: uuid("country_id").references(() => countries.id, {
    onDelete: "set null",
  }),
  websiteUrl: text("website_url"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
});

export const collaborations = pgTable("collaborations", {
  id: uuid("id").defaultRandom().primaryKey(),
  institutionId: uuid("institution_id")
    .notNull()
    .references(() => institutions.id, { onDelete: "cascade" }),
  collaborationType: text("collaboration_type").notNull(), // research | mou | supervision | training
  researchArea: text("research_area"),
  description: text("description"),
  periodLabel: text("period_label"),
  reviewStatus: reviewStatusEnum("review_status").notNull().default("needs_review"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const collaborationProjects = pgTable(
  "collaboration_projects",
  {
    collaborationId: uuid("collaboration_id")
      .notNull()
      .references(() => collaborations.id, { onDelete: "cascade" }),
    projectId: uuid("project_id")
      .notNull()
      .references(() => researchProjects.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.collaborationId, table.projectId] })]
);

export const eventCategories = pgTable("event_categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
});

export const events = pgTable("events", {
  id: uuid("id").defaultRandom().primaryKey(),
  categoryId: uuid("category_id").references(() => eventCategories.id, {
    onDelete: "set null",
  }),
  title: text("title").notNull(),
  organizer: text("organizer"),
  venue: text("venue"),
  eventDate: text("event_date"),
  scope: text("scope").notNull().default("national"), // international | national
  isUpcoming: boolean("is_upcoming").notNull().default(false),
  registrationUrl: text("registration_url"),
  description: text("description"),
  reviewStatus: reviewStatusEnum("review_status").notNull().default("published"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const speakingEngagements = pgTable("speaking_engagements", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  eventName: text("event_name").notNull(),
  year: integer("year").notNull(),
  location: text("location"),
  organizer: text("organizer"),
  presentationType: text("presentation_type").notNull().default("Invited Keynote"),
  eventUrl: text("event_url"),
  reviewStatus: reviewStatusEnum("review_status").notNull().default("published"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const journalReviewerRoles = pgTable("journal_reviewer_roles", {
  id: uuid("id").defaultRandom().primaryKey(),
  journalName: text("journal_name").notNull(),
  issn: text("issn"),
  details: text("details"),
  role: text("role").notNull().default("Reviewer"),
  reviewStatus: reviewStatusEnum("review_status").notNull().default("published"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// 6. Documents, Lab Facilities & Datasets
// ---------------------------------------------------------------------------

export const documentCategories = pgTable("document_categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
});

export const documents = pgTable("documents", {
  id: uuid("id").defaultRandom().primaryKey(),
  categoryId: uuid("category_id").references(() => documentCategories.id, {
    onDelete: "set null",
  }),
  title: text("title").notNull(),
  description: text("description"),
  storagePath: text("storage_path").notNull(),
  fileName: text("file_name").notNull(),
  mimeType: text("mime_type").notNull(),
  fileSizeBytes: integer("file_size_bytes").notNull(),
  versionLabel: text("version_label").default("1.0"),
  visibility: visibilityEnum("visibility").notNull().default("private"),
  downloadCount: integer("download_count").notNull().default(0),
  uploadedAt: timestamp("uploaded_at", { withTimezone: true }).defaultNow().notNull(),
});

export const labFacilities = pgTable("lab_facilities", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  isIllustrative: boolean("is_illustrative").notNull().default(false),
  visibility: visibilityEnum("visibility").notNull().default("public"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const researchDatasets = pgTable("research_datasets", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  projectId: uuid("project_id").references(() => researchProjects.id, {
    onDelete: "set null",
  }),
  visibility: visibilityEnum("visibility").notNull().default("private"),
  externalUrl: text("external_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// 7. Contact, Inquiries, Email Logs & Private References
// ---------------------------------------------------------------------------

export const contactMessages = pgTable(
  "contact_messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    institution: text("institution"),
    country: text("country"),
    category: text("category").notNull(),
    subject: text("subject").notNull(),
    message: text("message").notNull(),
    degreeLevel: text("degree_level"),
    proposedTopic: text("proposed_topic"),
    status: inquiryStatusEnum("status").notNull().default("new"),
    internalNotes: text("internal_notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("contact_messages_status_idx").on(table.status),
    index("contact_messages_category_idx").on(table.category),
  ]
);

export const inquiryAttachments = pgTable("inquiry_attachments", {
  id: uuid("id").defaultRandom().primaryKey(),
  messageId: uuid("message_id")
    .notNull()
    .references(() => contactMessages.id, { onDelete: "cascade" }),
  originalFileName: text("original_file_name").notNull(),
  storagePath: text("storage_path").notNull(),
  mimeType: text("mime_type").notNull(),
  fileSizeBytes: integer("file_size_bytes").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const emailLogs = pgTable("email_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  messageId: uuid("message_id").references(() => contactMessages.id, {
    onDelete: "set null",
  }),
  provider: text("provider").notNull(), // resend | smtp
  recipient: text("recipient").notNull(),
  subject: text("subject").notNull(),
  deliveryStatus: text("delivery_status").notNull(), // sent | failed
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const privateReferences = pgTable("private_references", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  title: text("title").notNull(),
  institution: text("institution").notNull(),
  email: text("email"),
  websiteUrl: text("website_url"),
  publicDisplay: boolean("public_display").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// 8. AI Knowledge Base, Analytics, Notifications & Settings
// ---------------------------------------------------------------------------

export const aiKnowledgeSources = pgTable("ai_knowledge_sources", {
  id: uuid("id").defaultRandom().primaryKey(),
  sourceType: text("source_type").notNull(),
  sourceId: text("source_id"),
  title: text("title").notNull(),
  content: text("content").notNull(),
  sourceUrl: text("source_url"),
  isApproved: boolean("is_approved").notNull().default(true),
  indexedAt: timestamp("indexed_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const aiUsageLogs = pgTable("ai_usage_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  questionLength: integer("question_length").notNull(),
  matchedSources: integer("matched_sources").notNull().default(0),
  tokensUsed: integer("tokens_used"),
  status: text("status").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    eventType: text("event_type").notNull(), // page_view | publication_view | download | search
    path: text("path").notNull(),
    entityId: text("entity_id"),
    countryCode: text("country_code"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("analytics_type_created_idx").on(table.eventType, table.createdAt),
  ]
);

export const notifications = pgTable("notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  category: text("category").notNull(), // inquiry | sync | system
  title: text("title").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const websiteSettings = pgTable("website_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<unknown>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
