"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth-helpers";
import { getDb } from "@/lib/db";
import { files, notes, projects, type ProjectStatus } from "@/lib/db/schema";
import { INQUIRY_STATUSES } from "@/lib/constants";
import { deletePrivateFile } from "@/lib/storage";

export async function updateProjectStatus(id: string, status: string) {
  await requireAdmin();
  if (
    !INQUIRY_STATUSES.includes(status as (typeof INQUIRY_STATUSES)[number]) &&
    status !== "active" &&
    status !== "completed"
  ) {
    return { ok: false as const, error: "Invalid status" };
  }

  const db = await getDb();
  await db
    .update(projects)
    .set({
      status: status as ProjectStatus,
      archived: status === "archived" ? 1 : 0,
      updatedAt: new Date(),
    })
    .where(eq(projects.id, id));

  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");
  revalidatePath(`/admin/inquiries/${id}`);
  revalidatePath("/admin/projects");
  return { ok: true as const };
}

export async function createNote(projectId: string, content: string) {
  await requireAdmin();
  const trimmed = content.trim();
  if (!trimmed) return { ok: false as const, error: "Note cannot be empty." };

  const db = await getDb();
  await db.insert(notes).values({ projectId, content: trimmed });
  revalidatePath(`/admin/inquiries/${projectId}`);
  revalidatePath(`/admin/projects/${projectId}`);
  return { ok: true as const };
}

export async function updateNote(noteId: string, content: string) {
  await requireAdmin();
  const trimmed = content.trim();
  if (!trimmed) return { ok: false as const, error: "Note cannot be empty." };

  const db = await getDb();
  const [note] = await db
    .select()
    .from(notes)
    .where(eq(notes.id, noteId))
    .limit(1);
  if (!note) return { ok: false as const, error: "Note not found." };

  await db
    .update(notes)
    .set({ content: trimmed, updatedAt: new Date() })
    .where(eq(notes.id, noteId));

  revalidatePath(`/admin/inquiries/${note.projectId}`);
  revalidatePath(`/admin/projects/${note.projectId}`);
  return { ok: true as const };
}

export async function deleteNote(noteId: string) {
  await requireAdmin();
  const db = await getDb();
  const [note] = await db
    .select()
    .from(notes)
    .where(eq(notes.id, noteId))
    .limit(1);
  if (!note) return { ok: false as const, error: "Note not found." };

  await db.delete(notes).where(eq(notes.id, noteId));
  revalidatePath(`/admin/inquiries/${note.projectId}`);
  revalidatePath(`/admin/projects/${note.projectId}`);
  return { ok: true as const };
}

export async function deleteProject(id: string) {
  await requireAdmin();
  const db = await getDb();

  const [project] = await db
    .select({ id: projects.id })
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);
  if (!project) return { ok: false as const, error: "Inquiry not found." };

  const fileRows = await db
    .select({ storagePath: files.storagePath })
    .from(files)
    .where(eq(files.projectId, id));

  await Promise.all(
    fileRows.map((file) => deletePrivateFile(file.storagePath))
  );
  await db.delete(projects).where(eq(projects.id, id));

  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin/projects");
  revalidatePath("/admin/clients");
  redirect("/admin/inquiries");
}
