"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ExternalLink } from "lucide-react";
import { PROFILE } from "@/src/data/profile";
import { AcademicProfileIcon } from "./AcademicProfileIcon";
import { FadeIn, StaggerContainer, StaggerItem } from "./MotionPrimitives";

interface HubProfile {
  label: string;
  url: string;
  handle?: string;
  description: string;
  badge: string;
}

const HUB_PROFILES: HubProfile[] = [
  {
    label: "ORCID",
    url:
      PROFILE.academicLinks.find((l) => l.label === "ORCID")?.url ||
      "https://orcid.org/0000-0003-2101-077X",
    handle: "0000-0003-2101-077X",
    description:
      "Verified persistent researcher identifier linking publications, grants, and peer-review records.",
    badge: "Persistent ID",
  },
  {
    label: "Google Scholar",
    url:
      PROFILE.academicLinks.find((l) => l.label === "Google Scholar")?.url ||
      "https://scholar.google.com/citations?user=OezNoM0AAAAJ&hl=en",
    description:
      "Comprehensive citation metrics, h-index, and indexed peer-reviewed research publications.",
    badge: "Citations & Index",
  },
  {
    label: "ResearchGate",
    url:
      PROFILE.academicLinks.find((l) => l.label === "ResearchGate")?.url ||
      "https://www.researchgate.net/profile/Dr-Abdul-Shakoor?ev=prf_overview",
    description:
      "Full-text research articles, collaborative projects, and international scientific network.",
    badge: "Research Network",
  },
  {
    label: "Web of Science",
    url:
      PROFILE.academicLinks.find((l) => l.label === "Web of Science")?.url ||
      "https://www.webofscience.com/wos/author/record/HLV-9286-2023",
    handle: "HLV-9286-2023",
    description:
      "Clarivate Web of Science researcher profile tracking Q1/ISI-indexed journal impact.",
    badge: "Clarivate Record",
  },
  {
    label: "LinkedIn",
    url:
      PROFILE.academicLinks.find((l) => l.label === "LinkedIn")?.url ||
      "https://www.linkedin.com/in/dr-abdul-shakoor-pfhea-66309651/",
    description:
      "Executive leadership, WIPO IP training, climate education, and industry partnerships.",
    badge: "Leadership & Policy",
  },
  {
    label: "UET Peshawar",
    url: "https://www.uetpeshawar.edu.pk",
    description:
      "Professor of Materials & Manufacturing Engineering, Department of Mechanical Engineering.",
    badge: "Institutional Home",
  },
];

// Global research network nodes (percentage coordinates on 1000x500 viewBox)
const NETWORK_NODES = [
  { id: "peshawar", x: 675, y: 205, primary: true }, // Pakistan / UET Peshawar
  { id: "uk", x: 472, y: 122, primary: true }, // Loughborough / Imperial UK
  { id: "europe", x: 525, y: 145, primary: false }, // Continental Europe
  { id: "usa", x: 235, y: 175, primary: false }, // North America
  { id: "china", x: 775, y: 185, primary: false }, // East Asia
  { id: "gulf", x: 615, y: 225, primary: false }, // Middle East
];

const NETWORK_PATHS = [
  { d: "M 675 205 Q 570 130 472 122", gold: true }, // Peshawar -> UK
  { d: "M 675 205 Q 600 165 525 145", gold: false }, // Peshawar -> Europe
  { d: "M 675 205 Q 725 180 775 185", gold: true }, // Peshawar -> China
  { d: "M 675 205 Q 645 210 615 225", gold: false }, // Peshawar -> Gulf
  { d: "M 472 122 Q 350 105 235 175", gold: false }, // UK -> North America
  { d: "M 525 145 Q 650 120 775 185", gold: false }, // Europe -> East Asia
];

const AMBIENT_PARTICLES = [
  { left: "12%", top: "22%", delay: 0, duration: 9 },
  { left: "28%", top: "74%", delay: 1.5, duration: 11 },
  { left: "46%", top: "18%", delay: 0.8, duration: 10 },
  { left: "64%", top: "80%", delay: 2.2, duration: 12 },
  { left: "82%", top: "28%", delay: 1.1, duration: 9.5 },
  { left: "90%", top: "66%", delay: 2.8, duration: 10.5 },
];

export function UnifiedAcademicIdentityHub() {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 768);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  const enableRichMotion = !shouldReduceMotion && isDesktop;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], [-18, 18]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="unified-identity-heading"
      className="relative overflow-hidden border-y border-slate-800 bg-gradient-to-b from-[#07101F] via-[#0B192C] to-[#081324] py-20 text-white sm:py-24"
    >
      {/* Geometric Coordinate Grid Pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(197,160,89,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,184,166,0.4) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Atmospheric Radial Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_25%_20%,rgba(15,118,110,0.18),transparent_55%),radial-gradient(ellipse_at_75%_65%,rgba(197,160,89,0.14),transparent_55%)]"
      />

      {/* World Map Silhouette & Interconnected Network Layer */}
      <motion.div
        aria-hidden="true"
        style={enableRichMotion ? { y: bgParallaxY } : undefined}
        className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-80"
      >
        <svg
          viewBox="0 0 1000 500"
          fill="none"
          className="h-full w-full max-w-6xl object-contain opacity-65"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="goldNodeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E5C17B" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#C5A059" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="tealNodeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0F766E" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Understated World Continents Silhouette */}
          <g fill="rgba(148, 163, 184, 0.08)" stroke="rgba(148, 163, 184, 0.14)" strokeWidth="0.75">
            {/* North America */}
            <path d="M 110 110 L 210 90 L 295 115 L 285 165 L 245 205 L 200 225 L 170 200 L 140 165 Z" />
            {/* South America */}
            <path d="M 245 250 L 305 265 L 330 315 L 295 395 L 265 410 L 245 340 Z" />
            {/* Europe & UK */}
            <path d="M 455 105 L 545 95 L 575 130 L 540 165 L 470 160 L 450 135 Z" />
            {/* Africa */}
            <path d="M 465 185 L 555 180 L 595 235 L 560 345 L 510 365 L 475 290 L 450 230 Z" />
            {/* Asia */}
            <path d="M 565 105 L 745 95 L 845 140 L 820 225 L 735 255 L 655 245 L 595 195 Z" />
            {/* Australia */}
            <path d="M 760 310 L 845 305 L 865 360 L 800 385 L 755 350 Z" />
          </g>

          {/* Network Paths (Gold & Teal) */}
          {NETWORK_PATHS.map((path, idx) => (
            <g key={idx}>
              <path
                d={path.d}
                stroke={path.gold ? "rgba(197, 160, 89, 0.35)" : "rgba(20, 184, 166, 0.28)"}
                strokeWidth={path.gold ? "1.25" : "1"}
                strokeDasharray="4 4"
              />
              {enableRichMotion && (
                <motion.path
                  d={path.d}
                  stroke={path.gold ? "#E5C17B" : "#2DD4BF"}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray="18 220"
                  initial={{ strokeDashoffset: 238, opacity: 0.25 }}
                  animate={{ strokeDashoffset: 0, opacity: [0.2, 0.75, 0.2] }}
                  transition={{
                    duration: 5.5 + idx * 0.7,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
              )}
            </g>
          ))}

          {/* Glowing Connection Nodes */}
          {NETWORK_NODES.map((node, idx) => (
            <g key={node.id}>
              <circle
                cx={node.x}
                cy={node.y}
                r={node.primary ? 24 : 16}
                fill={node.primary ? "url(#goldNodeGlow)" : "url(#tealNodeGlow)"}
              />
              {enableRichMotion ? (
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r={node.primary ? 4.2 : 3}
                  fill={node.primary ? "#E5C17B" : "#2DD4BF"}
                  animate={{ opacity: [0.6, 1, 0.6], scale: [1, 1.25, 1] }}
                  transition={{
                    duration: 3.5 + idx * 0.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              ) : (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={node.primary ? 4 : 3}
                  fill={node.primary ? "#E5C17B" : "#2DD4BF"}
                />
              )}
            </g>
          ))}
        </svg>
      </motion.div>

      {/* Delicate Ambient Digital Particles (Desktop Only) */}
      {enableRichMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {AMBIENT_PARTICLES.map((p, idx) => (
            <motion.span
              key={idx}
              style={{ left: p.left, top: p.top }}
              initial={{ opacity: 0.15, y: 0 }}
              animate={{ opacity: [0.15, 0.55, 0.15], y: [-8, 8, -8] }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute h-1 w-1 rounded-full bg-[#E5C17B]"
            />
          ))}
        </div>
      )}

      {/* Dark Contrast Overlay for Crisp Typography Readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#07101F]/45"
      />

      {/* Foreground Content & 6 Glass Profile Cards */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 border border-[#C5A059]/40 bg-[#0B192C]/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#E5C17B]">
              UNIFIED ACADEMIC IDENTITY
            </span>
            <h2
              id="unified-identity-heading"
              className="font-editorial mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl"
            >
              One Academic Identity. A World of Research.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Explore Dr. Abdul Shakoor&apos;s verified academic presence across international research platforms and institutional networks.
            </p>
          </div>
        </FadeIn>

        <StaggerContainer
          className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          staggerDelay={0.06}
        >
          {HUB_PROFILES.map((profile) => (
            <StaggerItem key={profile.label}>
              <a
                href={profile.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col justify-between border border-white/15 bg-white/[0.04] p-6 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C5A059]/60 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C17B]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center border border-white/15 bg-[#0B192C]/90 text-white transition-colors group-hover:border-[#C5A059]/60 group-hover:text-[#E5C17B]">
                      <AcademicProfileIcon
                        label={profile.label}
                        className="h-5 w-5"
                      />
                    </div>
                    <span className="border border-teal-400/25 bg-teal-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-teal-300">
                      {profile.badge}
                    </span>
                  </div>

                  <h3 className="font-editorial mt-5 text-xl font-semibold text-white transition-colors group-hover:text-[#E5C17B]">
                    {profile.label}
                  </h3>
                  {profile.handle && (
                    <p className="mt-0.5 font-mono text-xs text-[#C5A059]">
                      {profile.handle}
                    </p>
                  )}
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {profile.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs font-semibold uppercase tracking-wider text-[#E5C17B]">
                  <span>Verified Profile</span>
                  <ExternalLink className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </a>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
