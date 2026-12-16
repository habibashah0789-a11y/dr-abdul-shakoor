import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { PROFILE } from "@/src/data/profile";

const VALID_CATEGORIES = new Set([
  "Research Collaboration",
  "Academic Inquiry",
  "Speaking Invitation",
  "Student Supervision",
  "General Inquiry",
]);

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

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a few minutes before trying again." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const category = typeof body.category === "string" ? body.category.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const honeypot = typeof body.website === "string" ? body.website.trim() : "";

    // Honeypot spam check: silently succeed without sending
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

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey || apiKey === "re_your_api_key_here") {
      return NextResponse.json(
        {
          error:
            "Email delivery is not configured yet (missing RESEND_API_KEY). Please configure .env.local or email shakoor@uetpeshawar.edu.pk directly.",
        },
        { status: 503 }
      );
    }

    const resend = new Resend(apiKey);
    const fromAddress =
      process.env.CONTACT_FROM_EMAIL ||
      "Portfolio Contact <onboarding@resend.dev>";

    const { error } = await resend.emails.send({
      from: fromAddress,
      to: [PROFILE.officialEmail],
      replyTo: email,
      subject: `[${category}] ${subject}`,
      text: [
        `New inquiry from Dr. Abdul Shakoor's Academic Portfolio`,
        ``,
        `Name: ${name}`,
        `Email: ${email}`,
        `Category: ${category}`,
        `Subject: ${subject}`,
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
          <div style="margin-top: 16px; padding: 16px; background: #F8FAFC; border-left: 3px solid #9A7B2C; white-space: pre-wrap;">${escapeHtml(message)}</div>
        </div>
      `,
    });

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to send email via Resend." },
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
