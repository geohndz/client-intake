import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getProjectDetail } from "@/lib/admin-data";
import { inquiryPdfFilename } from "@/lib/inquiry-document";
import { buildInquiryPdf } from "@/lib/inquiry-pdf";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.redirect(new URL("/admin/login", _request.url));
  }

  const { id } = await context.params;
  const detail = await getProjectDetail(id);
  if (!detail) {
    return new NextResponse("Inquiry not found", { status: 404 });
  }

  const pdf = buildInquiryPdf({
    project: detail.project,
    questionnaire: detail.questionnaire
      ? { responses: detail.questionnaire.responses }
      : null,
    files: detail.files,
    notes: detail.notes,
  });
  const filename = inquiryPdfFilename(detail.project);

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename.replace(/"/g, "")}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
