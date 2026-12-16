import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  INNOVATION_PILLARS,
  KEYNOTE_TALKS,
  CONSULTANCY_SERVICES,
} from "@/src/data/impact";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
  AccordionItem,
} from "@/src/components/MotionPrimitives";
import { Lightbulb, Mic2, Briefcase, ArrowRight } from "lucide-react";
import { LinkedInAnnouncements } from "@/src/components/LinkedInAnnouncements";

export const metadata: Metadata = {
  title: "Innovation, IP & Climate",
  description:
    "WIPO IP Master Trainer, ORIC & TISC commercialisation leadership, British Council Climate Education, and international keynote talks.",
};

export default function ImpactPage() {
  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7B2C]">
              Technology Transfer, IP & Sustainability
            </span>
            <h1 className="font-editorial mt-2 text-4xl font-semibold tracking-tight text-[#0B192C] sm:text-5xl">
              Innovation, IP & Climate Action
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Translating academic research into commercialised technologies, building national intellectual property capacity, and leading behavioural climate action initiatives.
            </p>
          </div>
        </FadeIn>

        {/* Three Pillars */}
        <StaggerContainer className="mt-14 grid gap-6 md:grid-cols-3">
          {INNOVATION_PILLARS.map((pillar) => (
            <StaggerItem key={pillar.title}>
              <div className="flex h-full flex-col border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
                <div className="flex h-10 w-10 items-center justify-center border border-slate-200 bg-[#F8FAFC] text-[#0B192C]">
                  <Lightbulb className="h-5 w-5" />
                </div>
                <h2 className="font-editorial mt-4 text-xl font-semibold text-[#0B192C]">
                  {pillar.title}
                </h2>
                <p className="mt-1 text-xs font-semibold text-[#9A7B2C]">
                  {pillar.subtitle}
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                  {pillar.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#9A7B2C]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Consultancy Services */}
        <section id="consultancy" className="mt-16">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
            <Briefcase className="h-5 w-5 text-[#9A7B2C]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#0B192C] sm:text-3xl">
              {CONSULTANCY_SERVICES.heading}
            </h2>
          </div>
          <p className="mt-4 max-w-4xl text-sm leading-relaxed text-slate-600 sm:text-base">
            {CONSULTANCY_SERVICES.intro}
          </p>

          <StaggerContainer className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {CONSULTANCY_SERVICES.areas.map((area) => (
              <StaggerItem key={area.title}>
                <div className="flex h-full flex-col border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
                  <h3 className="font-editorial text-lg font-semibold text-[#0B192C]">
                    {area.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {area.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <div className="mt-6 flex flex-col justify-between gap-4 border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
            <p className="max-w-3xl text-sm text-slate-600">
              {CONSULTANCY_SERVICES.partners}
            </p>
            <Link
              href="/contact"
              data-cursor="LET'S CONNECT"
              className="group inline-flex shrink-0 items-center gap-2 bg-[#0B192C] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E293B]"
            >
              Consultancy Enquiries
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </section>

        {/* LinkedIn Announcements */}
        <LinkedInAnnouncements />

        {/* Invited Keynote Talks */}
        <section className="mt-16">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
            <Mic2 className="h-5 w-5 text-[#9A7B2C]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#0B192C] sm:text-3xl">
              Invited Keynote Talks (International Conferences)
            </h2>
          </div>
          <div className="mt-6 space-y-3">
            {KEYNOTE_TALKS.map((talk, idx) => (
              <AccordionItem
                key={talk.title}
                title={talk.title}
                subtitle={`${talk.year} • ${talk.event}`}
                defaultOpen={idx === 0}
              >
                <p>
                  Delivered as an Invited Keynote Speaker at{" "}
                  <strong className="text-[#0B192C]">{talk.event}</strong> ({talk.year}).
                </p>
              </AccordionItem>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
