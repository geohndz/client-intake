"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { getDb } from "@/lib/db";
import {
  clients,
  files,
  projects,
  questionnaires,
} from "@/lib/db/schema";
import {
  sendClientConfirmationEmail,
  sendNewInquiryEmail,
} from "@/lib/email";
import { formatDate, parseDateValue, projectTitleFromTypes } from "@/lib/format";
import { nextInquiryId } from "@/lib/inquiry-id";
import { questionnaireSchema } from "@/lib/questionnaire/schema";
import { rateLimit } from "@/lib/rate-limit";

export type SubmitResult =
  | { ok: true; projectId: string; inquiryId: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function submitInquiry(
  payload: unknown
): Promise<SubmitResult> {
  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limited = rateLimit(`submit:${ip}`, 5, 60 * 60 * 1000);
  if (!limited.ok) {
    return {
      ok: false,
      error: "Too many submissions from this connection. Please try again later.",
    };
  }

  const parsed = questionnaireSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please review the form — some required information is missing.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const data = parsed.data;

  try {
    const db = await getDb();
    const email = data.about.email.toLowerCase().trim();

    const existing = await db
      .select()
      .from(clients)
      .where(eq(clients.email, email))
      .limit(1);

    let clientId: string;

    const phone =
      data.about.phone?.trim() || data.final.phone?.trim() || null;

    if (existing[0]) {
      clientId = existing[0].id;
      await db
        .update(clients)
        .set({
          name: data.about.fullName.trim(),
          company: data.about.company.trim(),
          website: data.about.website || null,
          social: data.about.social || null,
          phone,
          updatedAt: new Date(),
        })
        .where(eq(clients.id, clientId));
    } else {
      const created = await db
        .insert(clients)
        .values({
          name: data.about.fullName.trim(),
          email,
          company: data.about.company.trim(),
          website: data.about.website || null,
          social: data.about.social || null,
          phone,
        })
        .returning();
      clientId = created[0]!.id;
    }

    const inquiryId = await nextInquiryId(db);
    const title = projectTitleFromTypes(
      data.project.projectTypes,
      data.about.company
    );

    const deadline = parseDateValue(data.timeline.idealCompletionDate);

    const [project] = await db
      .insert(projects)
      .values({
        clientId,
        title,
        status: "new",
        projectTypes: data.project.projectTypes,
        budgetRange: data.timeline.budgetRange,
        deadline,
        inquiryId,
      })
      .returning();

    const { pendingUploads, ...responses } = data;

    await db.insert(questionnaires).values({
      projectId: project.id,
      responses,
    });

    if (pendingUploads.length) {
      await db.insert(files).values(
        pendingUploads.map((file) => ({
          projectId: project.id,
          filename: file.filename,
          storagePath: file.storagePath,
          fileType: file.fileType,
          fileSize: file.fileSize,
          category: file.category,
        }))
      );
    }

    const submittedAt = formatDate(new Date());

    try {
      await sendNewInquiryEmail({
        company: data.about.company,
        clientName: data.about.fullName,
        projectTypes: data.project.projectTypes,
        budgetRange: data.timeline.budgetRange,
        deadline: deadline ? formatDate(deadline) : null,
        submittedAt,
        inquiryId,
        projectId: project.id,
      });
    } catch (error) {
      console.error("Admin email failed", error);
    }

    try {
      await sendClientConfirmationEmail({
        to: email,
        name: data.about.fullName,
        company: data.about.company,
        projectTypes: data.project.projectTypes,
        preferredContact: data.about.preferredContact,
        preferredContactOther: data.about.preferredContactOther,
      });
    } catch (error) {
      console.error("Client confirmation email failed", error);
    }

    return { ok: true, projectId: project.id, inquiryId };
  } catch (error) {
    console.error("Submit inquiry failed", error);
    return {
      ok: false,
      error: "Something went wrong while submitting. Please try again.",
    };
  }
}
