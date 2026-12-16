"use client";

import React, { useRef, useState } from "react";
import { PROFILE, CV_CONFIG } from "@/src/data/profile";
import {
  Mail,
  MapPin,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Loader2,
  Send,
  Upload,
  FileText,
  X,
  Download,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { AcademicProfileIcon } from "@/src/components/AcademicProfileIcon";
import { FadeIn } from "@/src/components/MotionPrimitives";

const INQUIRY_CATEGORIES = [
  "Research Collaboration",
  "Academic Inquiry",
  "Speaking Invitation",
  "Student Supervision",
  "General Inquiry",
] as const;

const MAX_FILES = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx"];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ContactPage() {
  const shouldReduceMotion = useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<string>(INQUIRY_CATEGORIES[0]);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.officialEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    setFileError("");

    const next = [...files];
    for (const file of Array.from(incoming)) {
      if (next.length >= MAX_FILES) {
        setFileError(`Maximum of ${MAX_FILES} attachments allowed.`);
        break;
      }

      const lower = file.name.toLowerCase();
      const validExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
      if (!validExt) {
        setFileError(
          `"${file.name}" is not supported. Only PDF, DOC, and DOCX files are allowed.`
        );
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        setFileError(`"${file.name}" exceeds the 5 MB file size limit.`);
        continue;
      }

      const duplicate = next.some(
        (f) => f.name === file.name && f.size === file.size
      );
      if (!duplicate) {
        next.push(file);
      }
    }
    setFiles(next);
  };

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setFileError("");
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;

    setStatus("sending");
    setErrorMessage("");

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("subject", subject);
      formData.append("category", category);
      formData.append("message", message);
      formData.append("website", website);
      for (const file of files) {
        formData.append("attachments", file);
      }

      const res = await fetch("/api/contact", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setErrorMessage(
          data?.error || "Failed to send message. Please try again."
        );
        return;
      }

      setStatus("success");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setFiles([]);
    } catch {
      setStatus("error");
      setErrorMessage(
        "Network error while sending your message. Please try again."
      );
    }
  }

  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7B2C]">
              Academic &amp; Consultancy Inquiries
            </span>
            <h1 className="font-editorial mt-2 text-4xl font-semibold tracking-tight text-[#0B192C] sm:text-5xl">
              Contact Dr. Abdul Shakoor
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Send a message directly—with optional research proposals, CVs, or collaboration documents—for research, postgraduate supervision, speaking invitations, or institutional consultancy.
            </p>
          </div>
        </FadeIn>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left Info, CV Download & Academic Profiles */}
          <div className="space-y-6 lg:col-span-5">
            {/* Office & Affiliation */}
            <div className="border border-slate-200 bg-white p-6">
              <h2 className="font-editorial text-xl font-semibold text-[#0B192C]">
                Office &amp; Affiliation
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
                  <div className="flex-1">
                    <p className="font-medium text-[#0B192C]">Official Email</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <a
                        href={`mailto:${PROFILE.officialEmail}`}
                        className="text-[#0B192C] underline decoration-[#9A7B2C]/60 underline-offset-4 hover:text-[#9A7B2C]"
                      >
                        {PROFILE.officialEmail}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label="Copy email address"
                        className="inline-flex items-center gap-1 border border-slate-200 bg-[#F8FAFC] px-2 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-[#9A7B2C] hover:text-[#0B192C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C]"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Download Academic CV */}
            <div className="border border-slate-200 bg-white p-6">
              <h2 className="font-editorial text-xl font-semibold text-[#0B192C]">
                Curriculum Vitae
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                File: {CV_CONFIG.fileName} ({CV_CONFIG.format})
              </p>
              {CV_CONFIG.available ? (
                <a
                  href={CV_CONFIG.filePath}
                  download={CV_CONFIG.fileName}
                  className="group mt-4 inline-flex w-full items-center justify-center gap-2 bg-[#0B192C] px-4 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1E293B]"
                >
                  <Download className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
                  <span>Download Academic CV (PDF)</span>
                </a>
              ) : (
                <div className="mt-4 border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-[#9A7B2C]">
                  Approved CV PDF pending upload. Place{" "}
                  <code className="font-mono font-semibold">{CV_CONFIG.fileName}</code>{" "}
                  in <code className="font-mono">public/cv/</code> and enable{" "}
                  <code className="font-mono">CV_CONFIG.available</code>.
                </div>
              )}
            </div>

            {/* Academic & Research Profiles */}
            <div className="border border-slate-200 bg-white p-6">
              <h2 className="font-editorial text-xl font-semibold text-[#0B192C]">
                Academic &amp; Research Profiles
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {PROFILE.academicLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0B192C] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C]"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-slate-200 bg-white text-[#0B192C] transition-colors group-hover:border-[#9A7B2C]/50 group-hover:text-[#9A7B2C]">
                          <AcademicProfileIcon label={link.label} className="h-4 w-4" />
                        </span>
                        <span className="leading-tight">
                          <span className="block font-medium text-[#0B192C]">
                            {link.label}
                            {link.handle && (
                              <span className="ml-1.5 text-xs font-normal text-slate-400">
                                ({link.handle})
                              </span>
                            )}
                          </span>
                          {link.description && (
                            <span className="mt-0.5 block text-xs text-slate-500">
                              {link.description}
                            </span>
                          )}
                        </span>
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#9A7B2C]" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Direct Email Form with Attachments */}
          <div className="lg:col-span-7">
            <div className="border border-slate-200 bg-white p-6 sm:p-8">
              <AnimatePresence mode="wait">
                {status === "success" ? (
                  <motion.div
                    key="success"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                    className="py-10 text-center"
                  >
                    <CheckCircle2 className="mx-auto h-12 w-12 text-[#9A7B2C]" />
                    <h2 className="font-editorial mt-4 text-2xl font-semibold text-[#0B192C]">
                      Message Sent Successfully
                    </h2>
                    <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                      Your message has been delivered directly to{" "}
                      <strong className="text-[#0B192C]">
                        {PROFILE.officialEmail}
                      </strong>
                      . Dr. Abdul Shakoor will respond to your email address.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStatus("idle")}
                      className="mt-6 border border-slate-300 px-5 py-2.5 text-sm font-medium text-[#0B192C] transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C]"
                    >
                      Send Another Message
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    initial={shouldReduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-5"
                  >
                    <h2 className="font-editorial text-2xl font-semibold text-[#0B192C]">
                      Send a Direct Message
                    </h2>

                    {/* Honeypot field */}
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="website">Website</label>
                      <input
                        id="website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </div>

                    {status === "error" && errorMessage && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                        >
                          Full Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          minLength={2}
                          maxLength={120}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Dr. / Prof. / Mr. / Ms."
                          className="mt-1.5 w-full border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B192C] transition-colors focus:border-[#0B192C] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0B192C]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          maxLength={200}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@institution.edu"
                          className="mt-1.5 w-full border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B192C] transition-colors focus:border-[#0B192C] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0B192C]"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-category"
                          className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                        >
                          Inquiry Category
                        </label>
                        <select
                          id="contact-category"
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="mt-1.5 w-full border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B192C] transition-colors focus:border-[#0B192C] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0B192C]"
                        >
                          {INQUIRY_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="contact-subject"
                          className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                        >
                          Subject
                        </label>
                        <input
                          id="contact-subject"
                          type="text"
                          required
                          minLength={3}
                          maxLength={200}
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder="Brief subject of your message"
                          className="mt-1.5 w-full border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B192C] transition-colors focus:border-[#0B192C] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0B192C]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        required
                        minLength={10}
                        maxLength={5000}
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Please share details of your inquiry..."
                        className="mt-1.5 w-full border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B192C] transition-colors focus:border-[#0B192C] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0B192C]"
                      />
                    </div>

                    {/* Drag-and-Drop Document Attachments */}
                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                        Research Document Attachments (Optional)
                      </span>
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragging(false);
                          addFiles(e.dataTransfer.files);
                        }}
                        onClick={() => fileInputRef.current?.click()}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            fileInputRef.current?.click();
                          }
                        }}
                        role="button"
                        tabIndex={0}
                        aria-label="Upload research documents (PDF, DOC, DOCX, max 3 files, 5 MB each)"
                        className={`mt-1.5 cursor-pointer border border-dashed p-5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C] ${
                          isDragging
                            ? "border-[#9A7B2C] bg-amber-50/40"
                            : "border-slate-300 bg-[#F8FAFC] hover:border-[#0B192C]"
                        }`}
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          multiple
                          accept=".pdf,.doc,.docx"
                          onChange={(e) => {
                            addFiles(e.target.files);
                            e.target.value = "";
                          }}
                          className="hidden"
                        />
                        <Upload className="mx-auto h-5 w-5 text-[#9A7B2C]" />
                        <p className="mt-2 text-sm font-medium text-[#0B192C]">
                          Drag &amp; drop files here, or click to browse
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          PDF, DOC, DOCX • Max 3 files • Up to 5 MB per file
                        </p>
                      </div>

                      {fileError && (
                        <p role="alert" className="mt-2 text-xs font-medium text-red-600">
                          {fileError}
                        </p>
                      )}

                      {files.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {files.map((file, idx) => (
                            <li
                              key={`${file.name}-${file.size}`}
                              className="flex items-center justify-between border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs"
                            >
                              <span className="flex items-center gap-2 truncate">
                                <FileText className="h-4 w-4 shrink-0 text-[#9A7B2C]" />
                                <span className="truncate font-medium text-[#0B192C]">
                                  {file.name}
                                </span>
                                <span className="shrink-0 text-slate-500">
                                  ({formatBytes(file.size)})
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={() => removeFile(idx)}
                                aria-label={`Remove ${file.name}`}
                                className="ml-2 p-1 text-slate-400 transition-colors hover:text-red-600"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="inline-flex w-full items-center justify-center gap-2 bg-[#0B192C] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                      {status === "sending" ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Sending Message...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          <span>Send Message</span>
                        </>
                      )}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
