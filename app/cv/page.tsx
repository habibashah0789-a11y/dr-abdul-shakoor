import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { Download, ExternalLink, Sparkles } from "lucide-react";
import {
  AWARDS_AND_FELLOWSHIPS,
  CAREER_TIMELINE,
  CV_CONFIG,
  JOURNAL_REVIEWER_ROLES,
  PROFILE,
  QUALIFICATIONS,
} from "@/src/data/profile";
import {
  FUNDED_PROJECTS,
  RESEARCH_INTERESTS,
  SUPERVISION_HIGHLIGHTS,
  TECHNICAL_SKILLS,
} from "@/src/data/research";
import { PUBLICATIONS } from "@/src/data/publications";
import { KEYNOTE_TALKS } from "@/src/data/impact";
import { getPublishedUpdates } from "@/src/lib/linkedin-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Curriculum Vitae (Living Academic CV)",
  description:
    "Complete, automatically updated Curriculum Vitae of Dr. Abdul Shakoor (PhD, PFHEA, FPAE, FIEP) with instant PDF download.",
};

export default async function LivingCvPage() {
  const { items: liveUpdates } = await getPublishedUpdates();

  return (
    <div className="bg-[#F8FAFC] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Top Action Bar */}
        <div className="mb-8 flex flex-col justify-between gap-4 border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#9A7B2C]">
              <Sparkles className="h-3.5 w-3.5" />
              Living Academic Document
            </span>
            <h1 className="font-editorial mt-1 text-2xl font-semibold text-[#0B192C] sm:text-3xl">
              Curriculum Vitae — {PROFILE.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Automatically incorporates new portfolio achievements and LinkedIn-synchronized updates into the downloadable PDF.
            </p>
          </div>
          <a
            href={CV_CONFIG.filePath}
            download={CV_CONFIG.fileName}
            className="group inline-flex shrink-0 items-center justify-center gap-2 bg-[#0B192C] px-5 py-3 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1E293B]"
          >
            <Download className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
            <span>Download CV (PDF)</span>
          </a>
        </div>

        {/* CV Sheet modeled on Professor's 10-page CV */}
        <div className="relative border border-slate-200 bg-white p-6 shadow-sm sm:p-10 md:pl-14">
          {/* Left Navy Accent Rule */}
          <div
            aria-hidden="true"
            className="absolute bottom-8 left-5 top-8 hidden w-[3px] bg-[#1E3A5F] sm:block"
          />

          {/* CV Header */}
          <div className="flex flex-col justify-between gap-6 border-b-2 border-[#1E3A5F] pb-6 sm:flex-row sm:items-start">
            <div>
              <h2 className="font-editorial text-2xl font-bold tracking-tight text-[#0B192C] sm:text-3xl">
                ABDUL SHAKOOR{" "}
                <span className="text-base font-semibold text-[#1E3A5F]">
                  {PROFILE.credentials}
                </span>
              </h2>
              <p className="mt-1 text-sm font-medium text-[#1E3A5F]">
                {PROFILE.department}, {PROFILE.institution}, {PROFILE.location}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Email:{" "}
                <a
                  href={`mailto:${PROFILE.officialEmail}`}
                  className="text-[#1E3A5F] underline"
                >
                  {PROFILE.officialEmail}
                </a>
              </p>
              <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {PROFILE.academicLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#1E3A5F] underline hover:text-[#9A7B2C]"
                  >
                    {link.label}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </div>

            <div className="relative h-28 w-24 shrink-0 overflow-hidden border border-slate-300">
              <Image
                src="/images/professor-shakoor.jpg"
                alt={PROFILE.name}
                fill
                className="object-cover object-top"
              />
            </div>
          </div>

          {/* Professional Profile */}
          <section className="mt-6">
            <h3 className="border-t-2 border-[#1E3A5F] pt-2 text-xs font-bold uppercase tracking-widest text-[#9E1B32]">
              Professional Profile
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {PROFILE.summary} {PROFILE.secondarySummary}
            </p>
          </section>

          {/* Dynamic Recent Achievements & LinkedIn Updates */}
          {liveUpdates.length > 0 && (
            <section className="mt-7">
              <h3 className="border-t-2 border-[#1E3A5F] pt-2 text-xs font-bold uppercase tracking-widest text-[#9E1B32]">
                Recent Achievements &amp; LinkedIn Updates (Auto-Updated)
              </h3>
              <div className="mt-3 space-y-3">
                {liveUpdates.map((u) => (
                  <div
                    key={u.id}
                    className="border-l-2 border-[#9A7B2C] bg-[#F8FAFC] p-3 text-sm"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[#1E3A5F]">
                      <span>
                        {new Date(u.published_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                      <span className="uppercase tracking-wider text-[#9A7B2C]">
                        {u.source_type === "linkedin_api"
                          ? "LinkedIn Sync"
                          : "Portfolio Update"}
                      </span>
                    </div>
                    <p className="mt-1 whitespace-pre-line text-slate-700">
                      {u.post_text}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Professional Experiences */}
          <section className="mt-7">
            <h3 className="border-t-2 border-[#1E3A5F] pt-2 text-xs font-bold uppercase tracking-widest text-[#9E1B32]">
              Professional Experiences &amp; Leadership
            </h3>
            <div className="mt-3 space-y-4">
              {CAREER_TIMELINE.map((role) => (
                <div key={`${role.title}-${role.period}`} className="text-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold text-[#0B192C]">
                      {role.title}
                    </span>
                    <span className="text-xs font-medium text-[#1E3A5F]">
                      [{role.period}]
                    </span>
                  </div>
                  <p className="text-xs italic text-slate-500">
                    {role.organization} — {role.location}
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-slate-700">
                    {role.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Qualifications */}
          <section className="mt-7">
            <h3 className="border-t-2 border-[#1E3A5F] pt-2 text-xs font-bold uppercase tracking-widest text-[#9E1B32]">
              Qualifications
            </h3>
            <div className="mt-3 space-y-2.5 text-sm">
              {QUALIFICATIONS.map((q) => (
                <div key={q.degree}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold text-[#0B192C]">
                      {q.degree}
                    </span>
                    <span className="text-xs text-[#1E3A5F]">[{q.period}]</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {q.institution}, {q.location}
                  </p>
                  {q.thesisOrFocus && (
                    <p className="text-xs italic text-slate-500">
                      {q.thesisOrFocus}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Funded Projects */}
          <section className="mt-7">
            <h3 className="border-t-2 border-[#1E3A5F] pt-2 text-xs font-bold uppercase tracking-widest text-[#9E1B32]">
              Funded Projects
            </h3>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs text-slate-700">
              {FUNDED_PROJECTS.map((p) => (
                <li key={p.title}>
                  <strong>{p.role}:</strong> &ldquo;{p.title}&rdquo; —{" "}
                  {p.funder}
                  {p.amount ? ` (${p.amount})` : ""} [{p.period}]
                </li>
              ))}
            </ul>
          </section>

          {/* Research Supervision */}
          <section className="mt-7">
            <h3 className="border-t-2 border-[#1E3A5F] pt-2 text-xs font-bold uppercase tracking-widest text-[#9E1B32]">
              Research Supervision Activities
            </h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 text-xs text-slate-700">
              <div>
                <p className="font-semibold text-[#0B192C]">Ph.D. Supervision</p>
                <ul className="mt-1 list-disc space-y-1 pl-4">
                  {SUPERVISION_HIGHLIGHTS.phd.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-[#0B192C]">
                  Master&apos;s Supervision
                </p>
                <ul className="mt-1 list-disc space-y-1 pl-4">
                  {SUPERVISION_HIGHLIGHTS.masters.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Research Interests & Technical Skills */}
          <section className="mt-7">
            <h3 className="border-t-2 border-[#1E3A5F] pt-2 text-xs font-bold uppercase tracking-widest text-[#9E1B32]">
              Research Interests &amp; Technical Skills
            </h3>
            <p className="mt-2 text-xs text-slate-700">
              {RESEARCH_INTERESTS.join(" • ")}
            </p>
            <div className="mt-3 space-y-1 text-xs text-slate-700">
              {TECHNICAL_SKILLS.map((g) => (
                <p key={g.category}>
                  <strong>{g.category}:</strong> {g.items.join(", ")}
                </p>
              ))}
            </div>
          </section>

          {/* Achievements & Journal Reviewer Roles */}
          <section className="mt-7">
            <h3 className="border-t-2 border-[#1E3A5F] pt-2 text-xs font-bold uppercase tracking-widest text-[#9E1B32]">
              Achievements &amp; Journal Reviewer Roles
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700">
              {AWARDS_AND_FELLOWSHIPS.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-slate-700">
              {JOURNAL_REVIEWER_ROLES.map((r) => (
                <li key={r.journal}>
                  Reviewer, <strong>{r.journal}</strong> ({r.details})
                </li>
              ))}
            </ul>
          </section>

          {/* Invited Keynote Talks */}
          <section className="mt-7">
            <h3 className="border-t-2 border-[#1E3A5F] pt-2 text-xs font-bold uppercase tracking-widest text-[#9E1B32]">
              Invited Keynote Talks — International Conferences
            </h3>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs text-slate-700">
              {KEYNOTE_TALKS.map((t) => (
                <li key={t.title}>
                  &ldquo;{t.title}&rdquo; — {t.event} ({t.year})
                </li>
              ))}
            </ol>
          </section>

          {/* Publications */}
          <section className="mt-7">
            <h3 className="border-t-2 border-[#1E3A5F] pt-2 text-xs font-bold uppercase tracking-widest text-[#9E1B32]">
              Publications ({PUBLICATIONS.length} Listed)
            </h3>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-xs text-slate-700">
              {PUBLICATIONS.map((pub) => (
                <li key={pub.id}>
                  {pub.authors} ({pub.year}). &ldquo;{pub.title}.&rdquo;{" "}
                  <em>{pub.venue}</em> ({pub.indexing}
                  {pub.quartile ? `, ${pub.quartile}` : ""}
                  {pub.impactFactor ? `, IF ${pub.impactFactor}` : ""}).
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
