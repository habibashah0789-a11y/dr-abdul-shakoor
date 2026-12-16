import React from "react";
import type { Metadata } from "next";
import {
  PROFILE,
  QUALIFICATIONS,
  CAREER_TIMELINE,
  AWARDS_AND_FELLOWSHIPS,
  JOURNAL_REVIEWER_ROLES,
} from "@/src/data/profile";
import { FadeIn } from "@/src/components/MotionPrimitives";
import { Award, Briefcase, GraduationCap, BookCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "About & Academic Leadership",
  description:
    "Academic biography, UK and Pakistan qualifications, ORIC/TISC leadership, and honours of Dr. Abdul Shakoor.",
};

export default function AboutPage() {
  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7B2C]">
              Academic Biography & Leadership
            </span>
            <h1 className="font-editorial mt-2 text-4xl font-semibold tracking-tight text-[#0B192C] sm:text-5xl">
              {PROFILE.name}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              {PROFILE.summary}
            </p>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {PROFILE.secondarySummary}
            </p>
          </div>
        </FadeIn>

        {/* Qualifications */}
        <section className="mt-16">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
            <GraduationCap className="h-5 w-5 text-[#9A7B2C]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#0B192C] sm:text-3xl">
              Academic Qualifications
            </h2>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {QUALIFICATIONS.map((q, idx) => (
              <FadeIn key={q.degree} delay={idx * 0.03}>
                <div className="h-full border border-slate-200 bg-white p-6">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A7B2C]">
                    <span>{q.location}</span>
                    <span className="text-slate-500">{q.period}</span>
                  </div>
                  <h3 className="font-editorial mt-2 text-lg font-semibold text-[#0B192C]">
                    {q.degree}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{q.institution}</p>
                  {q.thesisOrFocus && (
                    <p className="mt-3 border-t border-slate-100 pt-3 text-xs italic text-slate-500">
                      {q.thesisOrFocus}
                    </p>
                  )}
                  {q.note && (
                    <p className="mt-2 text-xs font-medium text-[#9A7B2C]">
                      {q.note}
                    </p>
                  )}
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* Career Timeline */}
        <section className="mt-16">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
            <Briefcase className="h-5 w-5 text-[#9A7B2C]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#0B192C] sm:text-3xl">
              Academic & Executive Leadership Timeline
            </h2>
          </div>

          <div className="mt-8 space-y-6 border-l-2 border-slate-300 pl-6">
            {CAREER_TIMELINE.map((role, idx) => (
              <FadeIn key={`${role.title}-${role.period}`} delay={idx * 0.02}>
                <div className="relative border border-slate-200 bg-white p-6">
                  <span className="absolute -left-[31px] top-6 h-3 w-3 border-2 border-white bg-[#0B192C]" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="border border-slate-200 bg-[#F8FAFC] px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-[#0B192C]">
                      {role.category}
                    </span>
                    <span className="text-xs font-semibold text-[#9A7B2C]">
                      {role.period}
                    </span>
                  </div>
                  <h3 className="font-editorial mt-2.5 text-xl font-semibold text-[#0B192C]">
                    {role.title}
                  </h3>
                  <p className="text-sm font-medium text-slate-600">
                    {role.organization} — {role.location}
                  </p>
                  <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
                    {role.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#9A7B2C]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* Awards & Journal Reviewing */}
        <section className="mt-16 grid gap-8 lg:grid-cols-2">
          <FadeIn>
            <div className="h-full border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <Award className="h-5 w-5 text-[#9A7B2C]" />
                <h2 className="font-editorial text-2xl font-semibold text-[#0B192C]">
                  Awards, Fellowships & Honours
                </h2>
              </div>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                {AWARDS_AND_FELLOWSHIPS.map((award) => (
                  <li key={award} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#9A7B2C]" />
                    <span>{award}</span>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>

          <FadeIn delay={0.08}>
            <div className="h-full border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <BookCheck className="h-5 w-5 text-[#0B192C]" />
                <h2 className="font-editorial text-2xl font-semibold text-[#0B192C]">
                  Journal Reviewer Roles
                </h2>
              </div>
              <div className="mt-4 space-y-3">
                {JOURNAL_REVIEWER_ROLES.map((item) => (
                  <div
                    key={item.journal}
                    className="border border-slate-200 bg-[#F8FAFC] p-3.5"
                  >
                    <div className="text-sm font-semibold text-[#0B192C]">
                      {item.journal}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {item.details}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        </section>
      </div>
    </div>
  );
}
