import React from "react";
import Link from "next/link";
import { ArrowRight, Award, BookOpen, Globe2, FlaskConical, ExternalLink } from "lucide-react";
import { PROFILE } from "@/src/data/profile";
import { FUNDED_PROJECTS } from "@/src/data/research";
import { PUBLICATIONS } from "@/src/data/publications";
import {
  FadeIn,
  AnimatedCounter,
  MagneticButton,
  StaggerContainer,
  StaggerItem,
  WordReveal,
  SpotlightCard,
} from "@/src/components/MotionPrimitives";
import { InteractivePortrait } from "@/src/components/InteractivePortrait";
import { LatestUpdatesSection } from "@/src/components/LatestUpdatesSection";
import { UnifiedAcademicIdentityHub } from "@/src/components/UnifiedAcademicIdentityHub";

export default function HomePage() {
  const featuredProjects = FUNDED_PROJECTS.slice(0, 3);
  const featuredPubs = PUBLICATIONS.filter((p) => p.featured).slice(0, 4);

  return (
    <div className="bg-[#F8FAFC]">
      {/* Executive Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <FadeIn>
                <div className="inline-flex items-center gap-2.5 border-l-2 border-[#9A7B2C] pl-3 text-xs font-semibold uppercase tracking-widest text-[#9A7B2C]">
                  <span>{PROFILE.credentials}</span>
                  <span className="text-slate-300">|</span>
                  <span className="text-slate-600">{PROFILE.institution}</span>
                </div>

                <h1 className="font-editorial mt-5 text-4xl font-semibold tracking-tight text-[#0B192C] sm:text-5xl lg:text-6xl">
                  <WordReveal text={PROFILE.name} />
                </h1>
                <p className="mt-2 text-lg font-medium text-[#1E293B] sm:text-xl">
                  {PROFILE.title}
                </p>

                <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  {PROFILE.summary}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <MagneticButton>
                    <Link
                      href="/research"
                      className="group inline-flex items-center gap-2 bg-[#0B192C] px-6 py-3 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1E293B] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C] focus-visible:ring-offset-2 active:translate-y-0"
                    >
                      Explore Research & Projects
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                  </MagneticButton>
                  <Link
                    href="/publications"
                    className="inline-flex items-center gap-2 border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-[#0B192C] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0B192C] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C] focus-visible:ring-offset-2 active:translate-y-0"
                  >
                    Publications Repository
                  </Link>
                </div>

                {/* Academic Identifiers */}
                <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 pt-6 text-xs font-medium text-slate-500">
                  <span className="uppercase tracking-widest text-slate-400">
                    Academic Profiles:
                  </span>
                  {PROFILE.academicLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-700 transition-colors hover:text-[#9A7B2C] focus-visible:outline-none focus-visible:underline"
                    >
                      {link.label}
                      <ExternalLink className="h-3 w-3 opacity-60" />
                    </a>
                  ))}
                </div>
              </FadeIn>
            </div>

            {/* Interactive 3D Professor Portrait */}
            <div className="lg:col-span-4">
              <FadeIn delay={0.1}>
                <InteractivePortrait
                  name={PROFILE.name}
                  credentials={PROFILE.credentials}
                  department={PROFILE.department}
                />
              </FadeIn>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Metrics Strip with Animated Counters */}
      <section className="border-b border-slate-200 bg-[#0B192C] text-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <StaggerContainer className="grid grid-cols-2 gap-6 md:grid-cols-4" staggerDelay={0.08}>
            {PROFILE.metrics.map((metric) => (
              <StaggerItem key={metric.label}>
                <div className="group border-l-2 border-[#C5A059]/70 px-4 py-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C5A059] hover:bg-white/[0.04]">
                  <div className="font-editorial text-3xl font-semibold tracking-tight text-white transition-colors group-hover:text-[#E5C17B] sm:text-4xl">
                    <AnimatedCounter value={metric.value} />
                  </div>
                  <div className="mt-1.5 text-xs font-medium uppercase tracking-wider text-slate-400 transition-colors group-hover:text-slate-200">
                    {metric.label}
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Three Pillars of Excellence */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <FadeIn>
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7B2C]">
              Core Competencies
            </span>
            <h2 className="font-editorial mt-2 text-3xl font-semibold tracking-tight text-[#0B192C]">
              Three Dimensions of Academic & Executive Impact
            </h2>
            <p className="mt-3 text-slate-600">
              Integrating fundamental materials engineering with university leadership, intellectual property ecosystems, and climate action.
            </p>
          </div>
        </FadeIn>

        <StaggerContainer className="mt-10 grid gap-6 md:grid-cols-3">
          <StaggerItem>
            <div className="flex h-full flex-col border border-slate-200 bg-white p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
              <div className="flex h-10 w-10 items-center justify-center border border-slate-200 bg-[#F8FAFC] text-[#0B192C]">
                <Award className="h-5 w-5" />
              </div>
              <h3 className="font-editorial mt-5 text-xl font-semibold text-[#0B192C]">
                Academic Excellence
              </h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                Over 20 years of teaching and postgraduate supervision (including Imperial College London PhD co-supervision), Principal Fellow (PFHEA), and Washington Accord Program Evaluator.
              </p>
              <Link
                href="/about"
                className="group mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B192C] transition-colors hover:text-[#9A7B2C]"
              >
                Leadership & Timeline
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="flex h-full flex-col border border-slate-200 bg-white p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
              <div className="flex h-10 w-10 items-center justify-center border border-slate-200 bg-[#F8FAFC] text-[#0B192C]">
                <FlaskConical className="h-5 w-5" />
              </div>
              <h3 className="font-editorial mt-5 text-xl font-semibold text-[#0B192C]">
                Research Excellence
              </h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                50+ peer-reviewed publications in Q1/Scopus journals spanning polymer composites, biodegradable materials, UHMWPE biomaterials, PV recycling, and advanced characterisation (SEM, TEM, XRD, AFM).
              </p>
              <Link
                href="/research"
                className="group mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B192C] transition-colors hover:text-[#9A7B2C]"
              >
                Research & Grants
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="flex h-full flex-col border border-slate-200 bg-white p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
              <div className="flex h-10 w-10 items-center justify-center border border-slate-200 bg-[#F8FAFC] text-[#0B192C]">
                <Globe2 className="h-5 w-5" />
              </div>
              <h3 className="font-editorial mt-5 text-xl font-semibold text-[#0B192C]">
                Innovation & Global Impact
              </h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                Former Director ORIC (PKR 965.5M+ R&D portfolio), WIPO-certified IP Master Trainer, and British Council Climate Education Master Facilitator leading Green Nudges initiatives.
              </p>
              <Link
                href="/impact"
                className="group mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B192C] transition-colors hover:text-[#9A7B2C]"
              >
                IP, Policy & Climate
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </StaggerItem>
        </StaggerContainer>
      </section>

      {/* Featured Funded Projects */}
      <section className="border-y border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7B2C]">
                Sponsored Research
              </span>
              <h2 className="font-editorial mt-1 text-3xl font-semibold tracking-tight text-[#0B192C]">
                Featured Funded Projects
              </h2>
              <p className="mt-2 text-slate-600">
                National and international grants in climate action, circular economy, and advanced composites.
              </p>
            </div>
            <Link
              href="/research"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B192C] hover:text-[#9A7B2C]"
            >
              All Funded Projects
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>

          <StaggerContainer className="mt-8 grid gap-6 md:grid-cols-3">
            {featuredProjects.map((project) => (
              <StaggerItem key={project.title}>
                <SpotlightCard
                  tilt
                  cursorLabel="EXPLORE"
                  className="flex h-full flex-col justify-between border border-slate-200 bg-[#F8FAFC] p-6 transition-all duration-200 hover:border-slate-300 hover:bg-white hover:shadow-md"
                >
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="border border-[#0B192C]/20 bg-white px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-[#0B192C]">
                          {project.status}
                        </span>
                        <span className="text-xs font-medium text-slate-500">
                          {project.period}
                        </span>
                      </div>
                      <h3 className="font-editorial mt-4 text-lg font-semibold leading-snug text-[#0B192C]">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-xs font-medium text-slate-600">
                        {project.role} • {project.funder}
                      </p>
                    </div>
                    {project.amount && (
                      <div className="mt-4 border-t border-slate-200 pt-3 text-xs font-semibold uppercase tracking-wider text-[#9A7B2C]">
                        Grant: {project.amount}
                      </div>
                    )}
                  </div>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Selected High-Impact Publications */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7B2C]">
              Selected Scholarship
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-semibold tracking-tight text-[#0B192C]">
              Selected High-Impact Publications
            </h2>
            <p className="mt-2 text-slate-600">
              Peer-reviewed articles in leading Q1 ISI-indexed and Scopus-indexed journals.
            </p>
          </div>
          <Link
            href="/publications"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B192C] hover:text-[#9A7B2C]"
          >
            Search All Publications
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>

        <StaggerContainer className="mt-8 space-y-4">
          {featuredPubs.map((pub) => (
            <StaggerItem key={pub.id}>
              <div
                data-cursor="READ PAPER"
                className="border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-slate-300 hover:shadow-sm"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="bg-[#0B192C] px-2.5 py-0.5 text-white">
                    {pub.year}
                  </span>
                  {pub.quartile && (
                    <span className="border border-[#9A7B2C]/30 bg-amber-50/70 px-2 py-0.5 text-[#9A7B2C]">
                      {pub.quartile}
                    </span>
                  )}
                  {pub.impactFactor && (
                    <span className="border border-slate-200 bg-slate-50 px-2 py-0.5 text-[#0B192C]">
                      IF: {pub.impactFactor}
                    </span>
                  )}
                  <span className="text-slate-500">{pub.indexing}</span>
                </div>
                <h3 className="font-editorial mt-2.5 text-lg font-semibold text-[#0B192C]">
                  {pub.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600">{pub.authors}</p>
                <p className="mt-1 text-xs font-medium italic text-slate-500">
                  {pub.venue}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>

        <div className="mt-12 border border-slate-200 bg-[#0B192C] p-8 text-center text-white sm:p-12">
          <BookOpen className="mx-auto h-7 w-7 text-[#C5A059]" />
          <h3 className="font-editorial mt-3 text-2xl font-semibold">
            Academic Collaboration & Executive Consultancy
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">
            Connect regarding postgraduate supervision, industrial materials characterisation, IP training, or climate sustainability initiatives.
          </p>
          <div className="mt-6">
            <MagneticButton>
              <Link
                href="/contact"
                data-cursor="LET'S CONNECT"
                className="group inline-flex items-center gap-2 border border-[#C5A059] bg-[#C5A059] px-6 py-3 text-sm font-semibold text-[#0B192C] transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white"
              >
                Contact Dr. Abdul Shakoor
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* Unified Academic Identity Hub */}
      <UnifiedAcademicIdentityHub />

      {/* Latest News & Updates */}
      <LatestUpdatesSection />
    </div>
  );
}
