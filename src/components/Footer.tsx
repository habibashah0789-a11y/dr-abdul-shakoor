import React from "react";
import Link from "next/link";
import { PROFILE } from "@/src/data/profile";
import { ExternalLink } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-[#0B192C] text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <h3 className="font-editorial text-xl font-semibold text-white">
              {PROFILE.name}
            </h3>
            <p className="mt-1 text-xs font-medium uppercase tracking-widest text-[#C5A059]">
              {PROFILE.credentials}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              {PROFILE.title}
              <br />
              {PROFILE.department}
              <br />
              {PROFILE.institution}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-white">
              Navigation
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="transition-colors hover:text-white">
                  About & Academic Leadership
                </Link>
              </li>
              <li>
                <Link href="/research" className="transition-colors hover:text-white">
                  Research & Funded Projects
                </Link>
              </li>
              <li>
                <Link href="/publications" className="transition-colors hover:text-white">
                  Publications Repository
                </Link>
              </li>
              <li>
                <Link href="/impact" className="transition-colors hover:text-white">
                  Innovation, IP & Climate
                </Link>
              </li>
              <li>
                <Link href="/cv" className="transition-colors hover:text-white">
                  Living Academic CV (PDF)
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-white">
                  Contact & Inquiries
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-white">
              Academic Profiles
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PROFILE.academicLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                  >
                    {link.label}
                    <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Dr. Abdul Shakoor. All rights reserved.</p>
          <p>Department of Mechanical Engineering, UET Peshawar, Pakistan</p>
        </div>
      </div>
    </footer>
  );
}
