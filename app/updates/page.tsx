"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, ExternalLink, Loader2, Newspaper } from "lucide-react";
import { AcademicProfileIcon } from "@/src/components/AcademicProfileIcon";
import type { PortfolioUpdate } from "@/src/lib/linkedin-store";

const PAGE_SIZE = 6;

export default function UpdatesPage() {
  const [items, setItems] = useState<PortfolioUpdate[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchPage = async (offset: number, append: boolean) => {
    try {
      const res = await fetch(`/api/updates?limit=${PAGE_SIZE}&offset=${offset}`);
      const data = await res.json();
      const nextItems = Array.isArray(data.items) ? data.items : [];
      setItems((prev) => (append ? [...prev, ...nextItems] : nextItems));
      setTotal(typeof data.total === "number" ? data.total : 0);
    } catch {
      // Preserve current items
    }
  };

  useEffect(() => {
    fetchPage(0, false).finally(() => setLoading(false));
  }, []);

  const handleLoadMore = async () => {
    setLoadingMore(true);
    await fetchPage(items.length, true);
    setLoadingMore(false);
  };

  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-[#0B192C]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>

        <div className="mt-4 max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7B2C]">
            Academic &amp; Professional Archive
          </span>
          <h1 className="font-editorial mt-2 text-4xl font-semibold tracking-tight text-[#0B192C] sm:text-5xl">
            All News &amp; Updates
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Complete archive of Dr. Abdul Shakoor&apos;s announcements, research highlights, conferences, and professional milestones.
          </p>
        </div>

        {loading ? (
          <div className="mt-12 flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#9A7B2C]" />
            <span>Loading updates...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-12 border border-slate-200 bg-white p-12 text-center">
            <Newspaper className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-3 text-sm font-medium text-slate-600">
              No announcements have been published yet.
            </p>
            <a
              href="https://www.linkedin.com/in/dr-abdul-shakoor-pfhea-66309651/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 bg-[#0B192C] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1E293B]"
            >
              Visit LinkedIn Profile
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : (
          <>
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between border border-slate-200 bg-white"
                >
                  <div>
                    {item.media_url && (
                      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-slate-200 bg-slate-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.media_url}
                          alt="Announcement media"
                          className="h-full w-full object-cover"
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
                        <span className="border border-slate-200 bg-[#F8FAFC] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                          {item.source_type === "linkedin_api"
                            ? "LinkedIn Sync"
                            : "Official Update"}
                        </span>
                      </div>
                      <p className="mt-3 text-xs font-semibold text-[#0B192C]">
                        {item.author_name}
                      </p>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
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
              ))}
            </div>

            {items.length < total && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="inline-flex items-center gap-2 border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-[#0B192C] transition-colors hover:border-[#0B192C] disabled:opacity-60"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Loading...</span>
                    </>
                  ) : (
                    <span>Load More Updates ({total - items.length} remaining)</span>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
