"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Calendar, Newspaper } from "lucide-react";
import { AcademicProfileIcon } from "./AcademicProfileIcon";
import { FadeIn, StaggerContainer, StaggerItem } from "./MotionPrimitives";
import type { PortfolioUpdate } from "@/src/lib/linkedin-store";

export function LatestUpdatesSection() {
  const [updates, setUpdates] = useState<PortfolioUpdate[]>([]);
  const [total, setTotal] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/updates?limit=6")
      .then((res) => (res.ok ? res.json() : { items: [], total: 0 }))
      .then((data) => {
        if (!active) return;
        setUpdates(Array.isArray(data.items) ? data.items : []);
        setTotal(typeof data.total === "number" ? data.total : 0);
      })
      .catch(() => {
        if (!active) return;
        setUpdates([]);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7B2C]">
                Academic &amp; Professional Feed
              </span>
              <h2 className="font-editorial mt-1 text-3xl font-semibold tracking-tight text-[#0B192C]">
                Latest News &amp; Updates
              </h2>
              <p className="mt-2 max-w-2xl text-slate-600">
                Discover the latest academic activities, research developments, achievements, and professional engagements.
              </p>
            </div>
            <Link
              href="/updates"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B192C] hover:text-[#9A7B2C]"
            >
              View All Updates {total > 0 ? `(${total})` : ""}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </FadeIn>

        {!loaded ? (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-56 animate-pulse border border-slate-200 bg-[#F8FAFC] p-6"
              />
            ))}
          </div>
        ) : updates.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-between gap-6 border border-slate-200 bg-[#F8FAFC] p-8 sm:flex-row">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-slate-200 bg-white text-[#9A7B2C]">
                <Newspaper className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-editorial text-lg font-semibold text-[#0B192C]">
                  Follow Latest Announcements on LinkedIn
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  No portfolio announcements have been published yet. Visit Dr. Abdul Shakoor&apos;s official LinkedIn profile for his latest updates.
                </p>
              </div>
            </div>
            <a
              href="https://www.linkedin.com/in/dr-abdul-shakoor-pfhea-66309651/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 bg-[#0B192C] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E293B]"
            >
              <AcademicProfileIcon label="LinkedIn" className="h-4 w-4" />
              <span>View on LinkedIn</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : (
          <StaggerContainer className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {updates.map((item) => (
              <StaggerItem key={item.id}>
                <article className="flex h-full flex-col justify-between border border-slate-200 bg-[#F8FAFC] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:shadow-md">
                  <div>
                    {item.media_url && (
                      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-slate-200 bg-slate-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.media_url}
                          alt="Announcement media"
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    )}

                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
                          <Calendar className="h-3.5 w-3.5 text-[#9A7B2C]" />
                          {new Date(item.published_at).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                        <span className="border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                          {item.source_type === "linkedin_api"
                            ? "LinkedIn Sync"
                            : "Official Update"}
                        </span>
                      </div>

                      <p className="mt-3 text-xs font-semibold text-[#0B192C]">
                        {item.author_name}
                      </p>

                      <p className="mt-2 line-clamp-5 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                        {item.post_text}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 px-6 py-3.5">
                    <a
                      href={item.post_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9A7B2C] hover:underline"
                    >
                      <AcademicProfileIcon label="LinkedIn" className="h-3.5 w-3.5" />
                      <span>View on LinkedIn</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </div>
    </section>
  );
}
