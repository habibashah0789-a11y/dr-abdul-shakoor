"use client";

import React, { useState } from "react";
import { PROFILE } from "@/src/data/profile";
import { Mail, MapPin, ExternalLink, CheckCircle2 } from "lucide-react";
import { AcademicProfileIcon } from "@/src/components/AcademicProfileIcon";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Research Collaboration");
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  }

  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7B2C]">
            Academic & Consultancy Inquiries
          </span>
          <h1 className="font-editorial mt-2 text-4xl font-semibold tracking-tight text-[#0B192C] sm:text-5xl">
            Contact Dr. Abdul Shakoor
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            For research collaborations, postgraduate supervision, keynote invitations, IP/commercialisation workshops, or industrial consultancy.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left Info */}
          <div className="space-y-6 lg:col-span-5">
            <div className="border border-slate-200 bg-white p-6">
              <h2 className="font-editorial text-xl font-semibold text-[#0B192C]">
                Office & Affiliation
              </h2>
              <div className="mt-4 space-y-4 text-sm text-slate-600">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#9A7B2C]" />
                  <div>
                    <p className="font-medium text-[#0B192C]">
                      {PROFILE.department}
                    </p>
                    <p>{PROFILE.institution}</p>
                    <p>{PROFILE.location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#9A7B2C]" />
                  <div>
                    <p className="font-medium text-[#0B192C]">Official Email</p>
                    <a
                      href={`mailto:${PROFILE.officialEmail}`}
                      className="text-[#0B192C] underline decoration-[#9A7B2C]/60 underline-offset-4 hover:text-[#9A7B2C]"
                    >
                      {PROFILE.officialEmail}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 bg-white p-6">
              <h2 className="font-editorial text-xl font-semibold text-[#0B192C]">
                Verified Academic Profiles
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {PROFILE.academicLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 font-medium text-slate-700 transition-colors hover:border-[#0B192C] hover:bg-white hover:text-[#0B192C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C]"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center border border-slate-200 bg-white text-[#0B192C] transition-colors group-hover:border-[#9A7B2C]/50 group-hover:text-[#9A7B2C]">
                          <AcademicProfileIcon label={link.label} className="h-4 w-4" />
                        </span>
                        <span>
                          {link.label}
                          {link.handle && (
                            <span className="ml-1.5 text-xs text-slate-400">
                              ({link.handle})
                            </span>
                          )}
                        </span>
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#9A7B2C]" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7">
            <div className="border border-slate-200 bg-white p-6 sm:p-8">
              {submitted ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-[#9A7B2C]" />
                  <h2 className="font-editorial mt-4 text-2xl font-semibold text-[#0B192C]">
                    Inquiry Prepared
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                    Thank you, {name}. Your inquiry regarding{" "}
                    <strong>{subject}</strong> has been recorded. You may also reach out directly at{" "}
                    <a
                      href={`mailto:${PROFILE.officialEmail}`}
                      className="font-medium text-[#0B192C] underline"
                    >
                      {PROFILE.officialEmail}
                    </a>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName("");
                      setEmail("");
                      setMessage("");
                    }}
                    className="mt-6 border border-slate-300 px-4 py-2 text-sm font-medium text-[#0B192C] hover:bg-slate-50"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h2 className="font-editorial text-2xl font-semibold text-[#0B192C]">
                    Send an Inquiry
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Dr. / Prof. / Mr. / Ms."
                        className="mt-1.5 w-full border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@institution.edu"
                        className="mt-1.5 w-full border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Inquiry Topic
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="mt-1.5 w-full border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                    >
                      <option>Research Collaboration</option>
                      <option>Postgraduate Supervision (PhD / MS)</option>
                      <option>Keynote / Invited Talk</option>
                      <option>IP Education & Commercialisation</option>
                      <option>Industrial Consultancy</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Message
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Please share details of your inquiry..."
                      className="mt-1.5 w-full border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#0B192C] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1E293B] sm:w-auto"
                  >
                    Submit Inquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
