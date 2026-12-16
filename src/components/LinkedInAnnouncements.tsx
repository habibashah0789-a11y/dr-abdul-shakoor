"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, RefreshCw } from "lucide-react";
import { AcademicProfileIcon } from "./AcademicProfileIcon";

interface LinkedInPost {
  id: string;
  text: string;
  publishedAt: string;
  url: string;
}

export function LinkedInAnnouncements() {
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(false);
  const [posts, setPosts] = useState<LinkedInPost[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/linkedin")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setConfigured(Boolean(data.configured));
        setPosts(Array.isArray(data.posts) ? data.posts : []);
        if (data.error) setError(data.error);
      })
      .catch(() => {
        if (active) setError("Could not load LinkedIn updates.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mt-16">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2.5">
          <AcademicProfileIcon label="LinkedIn" className="h-5 w-5 text-[#9A7B2C]" />
          <h2 className="font-editorial text-2xl font-semibold text-[#0B192C] sm:text-3xl">
            LinkedIn Announcements &amp; Updates
          </h2>
        </div>
        <a
          href="https://www.linkedin.com/in/dr-abdul-shakoor-pfhea-66309651/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9A7B2C] hover:underline"
        >
          View on LinkedIn
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {loading ? (
        <div className="mt-6 flex items-center gap-2 border border-slate-200 bg-white p-6 text-sm text-slate-500">
          <RefreshCw className="h-4 w-4 animate-spin text-[#9A7B2C]" />
          <span>Checking for latest LinkedIn announcements...</span>
        </div>
      ) : !configured ? (
        <div className="mt-6 border border-slate-200 bg-white p-6 text-sm text-slate-600">
          <p className="font-medium text-[#0B192C]">
            Automatic LinkedIn Sync Ready
          </p>
          <p className="mt-1.5">
            To automatically display Dr. Abdul Shakoor&apos;s latest LinkedIn posts here, add{" "}
            <code className="font-mono text-xs">LINKEDIN_ACCESS_TOKEN</code> and{" "}
            <code className="font-mono text-xs">LINKEDIN_PERSON_URN</code> to{" "}
            <code className="font-mono text-xs">.env.local</code>.
          </p>
        </div>
      ) : error ? (
        <div className="mt-6 border border-amber-200 bg-amber-50/60 p-6 text-sm text-[#9A7B2C]">
          {error}
        </div>
      ) : posts.length === 0 ? (
        <div className="mt-6 border border-slate-200 bg-white p-6 text-sm text-slate-600">
          No recent public announcements returned from LinkedIn.
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.id}
              className="flex flex-col justify-between border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
            >
              <p className="line-clamp-5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {post.text}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>
                  {new Date(post.publishedAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
                <a
                  href={post.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#9A7B2C] hover:underline"
                >
                  Read Post <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
