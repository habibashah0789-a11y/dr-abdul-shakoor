import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts } from "pdf-lib";
import {
  AWARDS_AND_FELLOWSHIPS,
  CAREER_TIMELINE,
  JOURNAL_REVIEWER_ROLES,
  PROFILE,
  QUALIFICATIONS,
} from "@/src/data/profile";
import {
  FUNDED_PROJECTS,
  RESEARCH_INTERESTS,
  SUPERVISION_HIGHLIGHTS,
  TECHNICAL_SKILLS,
} from "@/src/data/research";
import { PUBLICATIONS } from "@/src/data/publications";
import { KEYNOTE_TALKS } from "@/src/data/impact";
import { getPublishedUpdates } from "@/src/lib/linkedin-store";

const PAGE_WIDTH = 595.28; // A4
const PAGE_HEIGHT = 841.89;
const MARGIN_LEFT = 62;
const MARGIN_RIGHT = 44;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT;

const NAVY = rgb(0.08, 0.2, 0.36);
const CRIMSON = rgb(0.62, 0.11, 0.2);
const DARK_TEXT = rgb(0.1, 0.12, 0.16);
const MUTED_TEXT = rgb(0.35, 0.4, 0.48);

function sanitizePdfText(text: string): string {
  // Standard PDFWinAnsi encoding supports ASCII + basic Latin-1; replace unsupported Unicode safely
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "*")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
}

function wrapText(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number
): string[] {
  const clean = sanitizePdfText(text).replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function GET() {
  try {
    const pdfDoc = await PDFDocument.create();
    const fontRegular = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const fontBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
    const fontItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);

    const pages: PDFPage[] = [];
    let page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    pages.push(page);
    let y = PAGE_HEIGHT - 48;

    const drawPageChrome = (p: PDFPage) => {
      // Left signature navy margin rule matching professor's CV style
      p.drawRectangle({
        x: 42,
        y: 36,
        width: 2.5,
        height: PAGE_HEIGHT - 72,
        color: NAVY,
      });
    };

    drawPageChrome(page);

    const ensureSpace = (needed: number) => {
      if (y - needed < 54) {
        page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
        pages.push(page);
        drawPageChrome(page);
        y = PAGE_HEIGHT - 52;
      }
    };

    const drawLines = (
      text: string,
      opts: {
        font?: PDFFont;
        size?: number;
        color?: ReturnType<typeof rgb>;
        indent?: number;
        maxWidth?: number;
        lineHeight?: number;
      } = {}
    ) => {
      const font = opts.font ?? fontRegular;
      const size = opts.size ?? 9.5;
      const color = opts.color ?? DARK_TEXT;
      const indent = opts.indent ?? 0;
      const maxWidth = (opts.maxWidth ?? CONTENT_WIDTH) - indent;
      const lineHeight = opts.lineHeight ?? size * 1.35;

      const lines = wrapText(text, font, size, maxWidth);
      for (const line of lines) {
        ensureSpace(lineHeight);
        page.drawText(line, {
          x: MARGIN_LEFT + indent,
          y,
          size,
          font,
          color,
        });
        y -= lineHeight;
      }
    };

    const drawSectionHeader = (title: string) => {
      ensureSpace(32);
      y -= 8;
      page.drawRectangle({
        x: 26,
        y: y + 11,
        width: PAGE_WIDTH - 56,
        height: 2,
        color: NAVY,
      });
      page.drawText(sanitizePdfText(title.toUpperCase()), {
        x: MARGIN_LEFT,
        y: y - 4,
        size: 11,
        font: fontBold,
        color: CRIMSON,
      });
      y -= 20;
    };

    // Embed Professor Portrait on Page 1
    let portraitDrawn = false;
    try {
      const imgPath = path.join(
        process.cwd(),
        "public",
        "images",
        "professor-shakoor.jpg"
      );
      const imgBytes = await fs.readFile(imgPath);
      const jpgImage = await pdfDoc.embedJpg(imgBytes);
      page.drawImage(jpgImage, {
        x: PAGE_WIDTH - MARGIN_RIGHT - 76,
        y: PAGE_HEIGHT - 134,
        width: 76,
        height: 92,
      });
      portraitDrawn = true;
    } catch {
      // Portrait optional if missing
    }

    // Header Block
    page.drawText(sanitizePdfText("ABDUL SHAKOOR"), {
      x: MARGIN_LEFT,
      y,
      size: 18,
      font: fontBold,
      color: DARK_TEXT,
    });
    page.drawText(sanitizePdfText(`  ${PROFILE.credentials}`), {
      x: MARGIN_LEFT + fontBold.widthOfTextAtSize("ABDUL SHAKOOR", 18),
      y: y + 1,
      size: 10.5,
      font: fontBold,
      color: NAVY,
    });
    y -= 18;

    const headerWidth = portraitDrawn ? CONTENT_WIDTH - 88 : CONTENT_WIDTH;
    drawLines(`${PROFILE.department}, ${PROFILE.institution}, ${PROFILE.location}`, {
      size: 9.5,
      color: NAVY,
      maxWidth: headerWidth,
    });
    drawLines(`Email: ${PROFILE.officialEmail}`, {
      size: 9,
      color: MUTED_TEXT,
      maxWidth: headerWidth,
    });
    for (const link of PROFILE.academicLinks) {
      drawLines(`${link.label}: ${link.url}`, {
        size: 8.5,
        color: NAVY,
        maxWidth: headerWidth,
      });
    }
    if (portraitDrawn && y > PAGE_HEIGHT - 142) {
      y = PAGE_HEIGHT - 144;
    }

    // 1. Professional Profile
    drawSectionHeader("Professional Profile");
    drawLines(`${PROFILE.summary} ${PROFILE.secondarySummary}`, { size: 9.5 });

    // 2. Dynamic Live Updates from Portfolio / LinkedIn
    const { items: liveUpdates } = await getPublishedUpdates();
    if (liveUpdates.length > 0) {
      drawSectionHeader("Recent Achievements & LinkedIn Updates");
      for (const upd of liveUpdates) {
        const dateStr = new Date(upd.published_at).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
        const sourceTag =
          upd.source_type === "linkedin_api" ? "LinkedIn Sync" : "Portfolio Update";
        drawLines(`[${dateStr}] (${sourceTag})`, {
          font: fontBold,
          size: 9,
          color: NAVY,
        });
        drawLines(upd.post_text, { size: 9, indent: 10 });
        y -= 4;
      }
    }

    // 3. Professional Experiences & Leadership
    drawSectionHeader("Professional Experiences & Leadership");
    for (const role of CAREER_TIMELINE) {
      ensureSpace(34);
      drawLines(`[${role.period}]  ${role.title}`, {
        font: fontBold,
        size: 9.5,
        color: DARK_TEXT,
      });
      drawLines(`${role.organization} - ${role.location}`, {
        font: fontItalic,
        size: 9,
        color: MUTED_TEXT,
        indent: 8,
      });
      for (const h of role.highlights) {
        drawLines(`* ${h}`, { size: 9, indent: 14 });
      }
      y -= 4;
    }

    // 4. Qualifications
    drawSectionHeader("Qualifications");
    for (const q of QUALIFICATIONS) {
      ensureSpace(26);
      drawLines(`[${q.period}]  ${q.degree}`, { font: fontBold, size: 9.5 });
      drawLines(`${q.institution}, ${q.location}`, {
        size: 9,
        color: MUTED_TEXT,
        indent: 10,
      });
      if (q.thesisOrFocus) {
        drawLines(q.thesisOrFocus, {
          font: fontItalic,
          size: 8.5,
          indent: 10,
        });
      }
      y -= 3;
    }

    // 5. Funded Projects
    drawSectionHeader("Funded Projects");
    for (const proj of FUNDED_PROJECTS) {
      const amountText = proj.amount ? ` (${proj.amount})` : "";
      drawLines(
        `* ${proj.role}: "${proj.title}" - ${proj.funder}${amountText} [${proj.period}]`,
        { size: 9 }
      );
    }

    // 6. Research Supervision
    drawSectionHeader("Research Supervision Activities");
    drawLines("Ph.D. Supervision", { font: fontBold, size: 9.5 });
    for (const item of SUPERVISION_HIGHLIGHTS.phd) {
      drawLines(`* ${item}`, { size: 9, indent: 10 });
    }
    y -= 3;
    drawLines("Master's Supervision", { font: fontBold, size: 9.5 });
    for (const item of SUPERVISION_HIGHLIGHTS.masters) {
      drawLines(`* ${item}`, { size: 9, indent: 10 });
    }

    // 7. Research Interests & Technical Skills
    drawSectionHeader("Research Interests");
    drawLines(RESEARCH_INTERESTS.join("  |  "), { size: 9 });

    drawSectionHeader("Technical Skills");
    for (const group of TECHNICAL_SKILLS) {
      drawLines(`${group.category}: ${group.items.join(", ")}`, { size: 9 });
    }

    // 8. Achievements & Reviewer Roles
    drawSectionHeader("Achievements & Fellowships");
    for (const award of AWARDS_AND_FELLOWSHIPS) {
      drawLines(`* ${award}`, { size: 9 });
    }

    drawSectionHeader("Journal Reviewer Roles");
    for (const rev of JOURNAL_REVIEWER_ROLES) {
      drawLines(`* Reviewer, ${rev.journal} (${rev.details})`, { size: 9 });
    }

    // 9. Invited Keynote Talks
    drawSectionHeader("Invited Keynote Talks - International Conferences");
    KEYNOTE_TALKS.forEach((talk, idx) => {
      drawLines(`${idx + 1}. "${talk.title}" - ${talk.event} (${talk.year})`, {
        size: 9,
      });
    });

    // 10. Publications
    drawSectionHeader("Publications");
    const categories = [
      "International Journal",
      "National Journal",
      "International Conference",
    ] as const;

    for (const cat of categories) {
      const list = PUBLICATIONS.filter((p) => p.category === cat);
      if (list.length === 0) continue;
      y -= 3;
      drawLines(`${cat.toUpperCase()}S`, {
        font: fontBold,
        size: 9.5,
        color: CRIMSON,
      });
      list.forEach((pub, idx) => {
        const meta = [
          pub.indexing,
          pub.quartile,
          pub.impactFactor ? `IF ${pub.impactFactor}` : null,
        ]
          .filter(Boolean)
          .join(", ");
        drawLines(
          `${idx + 1}. ${pub.authors} (${pub.year}). "${pub.title}." ${pub.venue}${
            meta ? ` (${meta})` : ""
          }.`,
          { size: 8.5, indent: 6 }
        );
      });
    }

    // Add Page X of Y footers
    const totalPages = pages.length;
    pages.forEach((p, idx) => {
      const footerText = `Page ${idx + 1} of ${totalPages}  |  Generated ${new Date().toLocaleDateString(
        "en-US",
        { year: "numeric", month: "short", day: "numeric" }
      )}`;
      p.drawText(footerText, {
        x: PAGE_WIDTH - MARGIN_RIGHT - fontRegular.widthOfTextAtSize(footerText, 8),
        y: 22,
        size: 8,
        font: fontRegular,
        color: MUTED_TEXT,
      });
    });

    const pdfBytes = await pdfDoc.save();
    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="Dr-Abdul-Shakoor-CV.pdf"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("CV PDF generation failed:", err);
    return NextResponse.json(
      { error: "Unable to generate CV PDF." },
      { status: 500 }
    );
  }
}
