import React from "react";
import type { Metadata } from "next";
import {
  RESEARCH_INTERESTS,
  TECHNICAL_SKILLS,
  FUNDED_PROJECTS,
  SUPERVISION_HIGHLIGHTS,
} from "@/src/data/research";
import { FadeIn } from "@/src/components/MotionPrimitives";
import { FlaskConical, Cpu, FolderKanban, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Research & Funded Projects",
  description:
    "Research interests, laboratory characterisation capabilities, funded grants, and postgraduate supervision of Dr. Abdul Shakoor.",
};

export default function ResearchPage() {
  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7B2C]">
              Research Portfolio
            </span>
            <h1 className="font-editorial mt-2 text-4xl font-semibold tracking-tight text-[#0B192C] sm:text-5xl">
              Research & Funded Projects
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Advancing polymer and composite materials, circular economy solutions, biomaterials, and sustainable manufacturing through national and international research grants.
            </p>
          </div>
        </FadeIn>

        {/* Research Interests */}
        <section className="mt-14">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
            <FlaskConical className="h-5 w-5 text-[#9A7B2C]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#0B192C] sm:text-3xl">
              Core Research Interests
            </h2>
          </div>
          <div className="mt-6 flex flex-wrap gap-2.5">
            {RESEARCH_INTERESTS.map((interest) => (
              <span
                key={interest}
                className="border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#0B192C]"
              >
                {interest}
              </span>
            ))}
          </div>
        </section>

        {/* Technical & Laboratory Capabilities */}
        <section className="mt-16">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
            <Cpu className="h-5 w-5 text-[#9A7B2C]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#0B192C] sm:text-3xl">
              Technical & Laboratory Capabilities
            </h2>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {TECHNICAL_SKILLS.map((group, idx) => (
              <FadeIn key={group.category} delay={idx * 0.04}>
                <div className="h-full border border-slate-200 bg-white p-6">
                  <h3 className="font-editorial text-lg font-semibold text-[#0B192C]">
                    {group.category}
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="border border-slate-200 bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* Funded Projects */}
        <section className="mt-16">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
            <FolderKanban className="h-5 w-5 text-[#9A7B2C]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#0B192C] sm:text-3xl">
              Funded Research & Consultancy Projects
            </h2>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {FUNDED_PROJECTS.map((proj, idx) => (
              <FadeIn key={proj.title} delay={idx * 0.02}>
                <div
                  data-cursor="EXPLORE"
                  className="flex h-full flex-col justify-between border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${
                          proj.status === "Active"
                            ? "border-[#0B192C] bg-[#0B192C] text-white"
                            : proj.status === "Submitted"
                            ? "border-[#9A7B2C]/40 bg-amber-50/70 text-[#9A7B2C]"
                            : "border-slate-200 bg-[#F8FAFC] text-slate-700"
                        }`}
                      >
                        {proj.status}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {proj.period}
                      </span>
                    </div>
                    <h3 className="font-editorial mt-3 text-lg font-semibold text-[#0B192C]">
                      {proj.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600">
                      <strong className="text-[#0B192C]">{proj.role}</strong> — {proj.funder}
                    </p>
                  </div>
                  {proj.amount && (
                    <div className="mt-4 border-t border-slate-100 pt-3 text-xs font-semibold uppercase tracking-wider text-[#9A7B2C]">
                      Funding: {proj.amount}
                    </div>
                  )}
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* Supervision */}
        <section className="mt-16">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
            <Users className="h-5 w-5 text-[#9A7B2C]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#0B192C] sm:text-3xl">
              Postgraduate Supervision
            </h2>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <FadeIn>
              <div className="h-full border border-slate-200 bg-white p-6">
                <h3 className="font-editorial text-xl font-semibold text-[#0B192C]">
                  PhD Supervision
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
                  {SUPERVISION_HIGHLIGHTS.phd.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#0B192C]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </FadeIn>

            <FadeIn delay={0.06}>
              <div className="h-full border border-slate-200 bg-white p-6">
                <h3 className="font-editorial text-xl font-semibold text-[#0B192C]">
                  Master&apos;s Supervision
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
                  {SUPERVISION_HIGHLIGHTS.masters.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#9A7B2C]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </FadeIn>
          </div>
        </section>
      </div>
    </div>
  );
}
