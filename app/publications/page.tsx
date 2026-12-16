"use client";

import React, { useMemo, useState } from "react";
import { PUBLICATIONS, PublicationCategory } from "@/src/data/publications";
import { PROFILE } from "@/src/data/profile";
import { Search, ExternalLink, BookOpen } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const CATEGORIES: ("All" | PublicationCategory)[] = [
  "All",
  "International Journal",
  "National Journal",
  "International Conference",
];

export default function PublicationsPage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | PublicationCategory>("All");
  const [selectedYear, setSelectedYear] = useState<string>("All");
  const shouldReduceMotion = useReducedMotion();

  const years = useMemo(() => {
    const unique = Array.from(new Set(PUBLICATIONS.map((p) => p.year))).sort((a, b) => b - a);
    return ["All", ...unique.map(String)];
  }, []);

  const filtered = useMemo(() => {
    return PUBLICATIONS.filter((pub) => {
      const matchesCat = selectedCategory === "All" || pub.category === selectedCategory;
      const matchesYear = selectedYear === "All" || String(pub.year) === selectedYear;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        pub.title.toLowerCase().includes(q) ||
        pub.authors.toLowerCase().includes(q) ||
        pub.venue.toLowerCase().includes(q) ||
        pub.indexing.toLowerCase().includes(q);
      return matchesCat && matchesYear && matchesQuery;
    });
  }, [query, selectedCategory, selectedYear]);

  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7B2C]">
            Peer-Reviewed Scholarship
          </span>
          <h1 className="font-editorial mt-2 text-4xl font-semibold tracking-tight text-[#0B192C] sm:text-5xl">
            Publications Repository
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Search and filter Dr. Abdul Shakoor&apos;s peer-reviewed international journal articles, national journal papers, and international conference proceedings.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {PROFILE.academicLinks.slice(0, 4).map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B192C] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0B192C] hover:text-[#9A7B2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C]"
              >
                {link.label}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-10 border border-slate-200 bg-white p-5">
          <div className="grid gap-4 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title, author, journal, or indexing..."
                aria-label="Search publications"
                className="w-full border border-slate-300 bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-[#0B192C] placeholder:text-slate-400 transition-colors focus:border-[#0B192C] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0B192C]"
              />
            </div>

            <div className="md:col-span-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as "All" | PublicationCategory)}
                aria-label="Filter by category"
                className="w-full border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B192C] transition-colors focus:border-[#0B192C] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0B192C]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "All" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                aria-label="Filter by year"
                className="w-full border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B192C] transition-colors focus:border-[#0B192C] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0B192C]"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y === "All" ? "All Years" : y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing <strong className="text-[#0B192C]">{filtered.length}</strong> of{" "}
              {PUBLICATIONS.length} listed publications
            </span>
            {(query || selectedCategory !== "All" || selectedYear !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory("All");
                  setSelectedYear("All");
                }}
                className="font-semibold text-[#9A7B2C] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C]"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Publications List with Smooth Filter Transitions */}
        <div className="mt-8 space-y-4">
          {filtered.length === 0 ? (
            <div className="border border-slate-200 bg-white p-12 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-600">
                No publications match your current search or filter criteria.
              </p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {filtered.map((pub) => (
                <motion.article
                  key={pub.id}
                  data-cursor="READ PAPER"
                  layout={!shouldReduceMotion}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-slate-300 hover:shadow-sm"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="bg-[#0B192C] px-2.5 py-0.5 text-white">
                      {pub.year}
                    </span>
                    <span className="border border-slate-200 bg-[#F8FAFC] px-2 py-0.5 text-slate-700">
                      {pub.category}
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
                  <h2 className="font-editorial mt-2.5 text-lg font-semibold text-[#0B192C]">
                    {pub.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{pub.authors}</p>
                  <p className="mt-1 text-xs font-medium italic text-slate-500">
                    {pub.venue}
                  </p>
                </motion.article>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
