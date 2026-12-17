import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { PROFILE } from "@/src/data/profile";

const VALID_CATEGORIES = new Set([
  "Research Collaboration",
  "Academic Inquiry",
  "Speaking Invitation",
  "Student Supervision",
  "General Inquiry",
]);

const MAX_FILES = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

// Simple in-memory IP rate limiter (5 requests per 10 minutes)
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const ipRequests = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (ipRequests.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX) {
    ipRequests.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  ipRequests.set(ip, timestamps);
  return false;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function sanitizeFilename(name: string): string {
  const base = name.split(/[/\\]/).pop() || "document";
  return base.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
}

/**
 * Validate actual file magic bytes to prevent spoofed extensions or executables.
 * Supports: PDF (%PDF-), DOC (OLE2 D0 CF 11 E0), DOCX (ZIP PK\x03\x04).
 */
function hasValidDocumentSignature(buf: Buffer, ext: string): boolean {
  if (buf.length < 8) return false;

  // Reject Windows/Linux executables explicitly
  if (buf[0] === 0x4d && buf[1] === 0x5a) return false; // MZ
  if (
    buf[0] === 0x7f &&
    buf[1] === 0x45 &&
    buf[2] === 0x4c &&
    buf[3] === 0x46
  ) {
    return false; // ELF
  }

  if (ext === ".pdf") {
    return buf.subarray(0, 5).toString("ascii") === "%PDF-";
  }

  if (ext === ".doc") {
    return (
      buf[0] === 0xd0 &&
      buf[1] === 0xcf &&
      buf[2] === 0x11 &&
      buf[3] === 0xe0 &&
      buf[4] === 0xa1 &&
      buf[5] === 0xb1 &&
      buf[6] === 0x1a &&
      buf[7] === 0xe1
    );
  }

  if (ext === ".docx") {
    return (
      buf[0] === 0x50 &&
      buf[1] === 0x4b &&
      buf[2] === 0x03 &&
      buf[3] === 0x04
    );
  }

  return false;
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        {
          error:
            "Too many requests. Please wait a few minutes before trying again.",
        },
        { status: 429 }
      );
    }

    const formData = await request.formData();
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const subject = String(formData.get("subject") ?? "").trim();
    const category = String(formData.get("category") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const honeypot = String(formData.get("website") ?? "").trim();

    // Honeypot spam check
    if (honeypot) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    if (name.length < 2 || name.length > 120) {
      return NextResponse.json(
        { error: "Please enter your full name (2–120 characters)." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email) || email.length > 200) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (subject.length < 3 || subject.length > 200) {
      return NextResponse.json(
        { error: "Please enter a subject (3–200 characters)." },
        { status: 400 }
      );
    }

    if (!VALID_CATEGORIES.has(category)) {
      return NextResponse.json(
        { error: "Please select a valid inquiry category." },
        { status: 400 }
      );
    }

    if (message.length < 10 || message.length > 5000) {
      return NextResponse.json(
        { error: "Please enter a message (10–5000 characters)." },
        { status: 400 }
      );
    }

    const rawFiles = formData
      .getAll("attachments")
      .filter((item): item is File => item instanceof File && item.size > 0);

    if (rawFiles.length > MAX_FILES) {
      return NextResponse.json(
        { error: `Maximum of ${MAX_FILES} attachments allowed per message.` },
        { status: 400 }
      );
    }

    const attachments: { filename: string; content: Buffer }[] = [];
    for (const file of rawFiles) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          {
            error: `File "${sanitizeFilename(file.name)}" exceeds the 5 MB limit.`,
          },
          { status: 400 }
        );
      }

      const lower = file.name.toLowerCase();
      const ext = lower.endsWith(".pdf")
        ? ".pdf"
        : lower.endsWith(".docx")
        ? ".docx"
        : lower.endsWith(".doc")
        ? ".doc"
        : "";

      if (!ext) {
        return NextResponse.json(
          {
            error: `Unsupported file type for "${sanitizeFilename(file.name)}". Only PDF, DOC, and DOCX are allowed.`,
          },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      if (!hasValidDocumentSignature(buffer, ext)) {
        return NextResponse.json(
          {
            error: `File "${sanitizeFilename(file.name)}" failed content signature verification.`,
          },
          { status: 400 }
        );
      }

      attachments.push({
        filename: sanitizeFilename(file.name),
        content: buffer,
      });
    }

    const smtpUser = process.env.SMTP_USER;
    const smtpPassword = process.env.SMTP_PASSWORD;
    if (!smtpUser || !smtpPassword) {
      return NextResponse.json(
        {
          error:
            "Email delivery is not configured yet. Please configure the email and password environment variables or email shakoor@uetpeshawar.edu.pk directly.",
        },
        { status: 503 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: smtpUser,
        pass: smtpPassword,
      },
    });

    try {
      await transporter.sendMail({
        from: { name: PROFILE.name, address: smtpUser },
        to: smtpUser,
        replyTo: email,
        subject: `[${category}] ${subject}`,
        attachments: attachments.map(({ filename, content }) => ({
          filename,
          content,
        })),
        text: [
          `New inquiry from Dr. Abdul Shakoor's Academic Portfolio`,
          ``,
          `Name: ${name}`,
          `Email: ${email}`,
          `Category: ${category}`,
          `Subject: ${subject}`,
          attachments.length > 0
            ? `Attachments: ${attachments.map((a) => a.filename).join(", ")}`
            : `Attachments: None`,
          ``,
          `Message:`,
          message,
        ].join("\n"),
        html: `
          <div style="font-family: Arial, sans-serif; color: #0B192C; max-width: 600px; margin: 0 auto; border: 1px solid #E2E8F0; padding: 24px;">
            <h2 style="margin: 0 0 16px; color: #0B192C; border-bottom: 2px solid #9A7B2C; padding-bottom: 8px;">
              New Portfolio Inquiry
            </h2>
            <p style="margin: 6px 0;"><strong>Name:</strong> ${escapeHtml(name)}</p>
            <p style="margin: 6px 0;"><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p style="margin: 6px 0;"><strong>Category:</strong> ${escapeHtml(category)}</p>
            <p style="margin: 6px 0;"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
            <p style="margin: 6px 0;"><strong>Attachments:</strong> ${
              attachments.length > 0
                ? escapeHtml(attachments.map((a) => a.filename).join(", "))
                : "None"
            }</p>
            <div style="margin-top: 16px; padding: 16px; background: #F8FAFC; border-left: 3px solid #9A7B2C; white-space: pre-wrap;">${escapeHtml(message)}</div>
          </div>
        `,
      });
    } catch (error) {
      console.error("Contact email delivery failed:", error);
      return NextResponse.json(
        { error: "Unable to send your message right now. Please try again later." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to process your request. Please try again later." },
      { status: 500 }
    );
  }
}
