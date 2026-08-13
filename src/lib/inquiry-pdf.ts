import { jsPDF } from "jspdf";
import { STATUS_COLORS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import {
  buildInquirySections,
  inquiryStatusLabel,
  type InquiryDocumentInput,
} from "@/lib/inquiry-document";

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN = 48;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const INK: [number, number, number] = [10, 10, 10];
const MUTED: [number, number, number] = [95, 95, 95];
const HAIRLINE: [number, number, number] = [224, 224, 224];
const FIELD: [number, number, number] = [238, 238, 238];
const ACCENT: [number, number, number] = [203, 249, 79];

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ];
}

function wrap(doc: jsPDF, text: string, width: number, size: number) {
  doc.setFontSize(size);
  return doc.splitTextToSize(text, width) as string[];
}

export function buildInquiryPdf(input: InquiryDocumentInput): Buffer {
  const { project } = input;
  const sections = buildInquirySections(input);
  const doc = new jsPDF({
    unit: "pt",
    format: "letter",
    compress: true,
  });

  let y = 0;

  const addPageChrome = (isFirst: boolean) => {
    doc.setFillColor(...FIELD);
    doc.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, "F");
    doc.setFillColor(...ACCENT);
    doc.rect(0, 0, PAGE_WIDTH, 8, "F");
    y = isFirst ? 40 : MARGIN;
  };

  const ensureSpace = (needed: number) => {
    if (y + needed <= PAGE_HEIGHT - 42) return;
    doc.addPage();
    addPageChrome(false);
  };

  addPageChrome(true);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...INK);
  doc.text("Geo Hernandez", MARGIN, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  doc.text("Project Inquiry", PAGE_WIDTH - MARGIN, y, { align: "right" });
  y += 28;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(...INK);
  const titleLines = wrap(doc, project.company, CONTENT_WIDTH, 22);
  for (const line of titleLines) {
    ensureSpace(26);
    doc.text(line, MARGIN, y);
    y += 26;
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(...MUTED);
  const subtitleLines = wrap(doc, project.title, CONTENT_WIDTH, 12);
  for (const line of subtitleLines) {
    ensureSpace(18);
    doc.text(line, MARGIN, y);
    y += 18;
  }
  y += 10;

  const statusLabel = inquiryStatusLabel(project.status);
  const colors = STATUS_COLORS[project.status] ?? {
    bg: "#E8E8E8",
    fg: "#5F5F5F",
  };
  const [bgR, bgG, bgB] = hexToRgb(colors.bg);
  const [fgR, fgG, fgB] = hexToRgb(colors.fg);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  const chipWidth = doc.getTextWidth(statusLabel.toUpperCase()) + 20;
  const chipHeight = 18;
  ensureSpace(chipHeight + 8);
  doc.setFillColor(bgR, bgG, bgB);
  doc.roundedRect(MARGIN, y - 12, chipWidth, chipHeight, 9, 9, "F");
  doc.setTextColor(fgR, fgG, fgB);
  doc.text(statusLabel.toUpperCase(), MARGIN + 10, y);
  y += 22;

  doc.setFont("courier", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  doc.text(
    `${project.inquiryId}  ·  Submitted ${formatDate(project.createdAt)}`,
    MARGIN,
    y
  );
  y += 28;

  doc.setDrawColor(...HAIRLINE);
  doc.setLineWidth(0.75);
  doc.line(MARGIN, y, PAGE_WIDTH - MARGIN, y);
  y += 24;

  for (const section of sections) {
    ensureSpace(36);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text(section.title.toUpperCase(), MARGIN, y);
    y += 16;

    for (const item of section.lines) {
      const value = item.value ?? "";
      const labelLines = wrap(doc, item.label, CONTENT_WIDTH, 9);
      const valueLines = wrap(doc, value, CONTENT_WIDTH, 11);
      ensureSpace(labelLines.length * 12 + valueLines.length * 15 + 14);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(...MUTED);
      for (const line of labelLines) {
        doc.text(line, MARGIN, y);
        y += 12;
      }

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(...INK);
      for (const line of valueLines) {
        ensureSpace(15);
        doc.text(line, MARGIN, y);
        y += 15;
      }
      y += 10;
    }

    y += 8;
  }

  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i += 1) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text(
      `${project.inquiryId}  ·  Geo Hernandez`,
      MARGIN,
      PAGE_HEIGHT - 24
    );
    doc.text(`Page ${i} of ${pageCount}`, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - 24, {
      align: "right",
    });
  }

  return Buffer.from(doc.output("arraybuffer"));
}
