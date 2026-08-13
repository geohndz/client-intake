import { cache } from "react";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth-helpers";
import { getDb } from "@/lib/db";
import {
  clients,
  files,
  notes,
  projects,
  questionnaires,
  type ProjectStatus,
} from "@/lib/db/schema";

export const PAGE_SIZE = 25;

export async function getOverviewStats() {
  await requireAdmin();
  const db = await getDb();

  const statusRows = await db
    .select({
      status: projects.status,
      count: sql<number>`count(*)::int`,
    })
    .from(projects)
    .groupBy(projects.status);

  const counts = {
    newInquiries: 0,
    activeProjects: 0,
    awaitingResponse: 0,
    completed: 0,
  };

  for (const row of statusRows) {
    if (row.status === "new") counts.newInquiries += row.count;
    if (row.status === "active" || row.status === "accepted") {
      counts.activeProjects += row.count;
    }
    if (
      row.status === "contacted" ||
      row.status === "proposal_sent" ||
      row.status === "reviewing"
    ) {
      counts.awaitingResponse += row.count;
    }
    if (row.status === "completed") counts.completed += row.count;
  }

  const recent = await db
    .select({
      id: projects.id,
      title: projects.title,
      status: projects.status,
      budgetRange: projects.budgetRange,
      createdAt: projects.createdAt,
      company: clients.company,
      clientName: clients.name,
      inquiryId: projects.inquiryId,
    })
    .from(projects)
    .innerJoin(clients, eq(projects.clientId, clients.id))
    .orderBy(desc(projects.createdAt))
    .limit(8);

  return { counts, recent };
}

export async function searchProjects(input: {
  q?: string;
  status?: string;
  budget?: string;
  projectType?: string;
  archived?: string;
  page?: number | string;
}) {
  await requireAdmin();
  const db = await getDb();
  const page = Math.max(1, Number(input.page) || 1);
  const offset = (page - 1) * PAGE_SIZE;

  const filters = [];

  if (input.q?.trim()) {
    const term = `%${input.q.trim()}%`;
    filters.push(
      or(
        ilike(clients.name, term),
        ilike(clients.company, term),
        ilike(clients.email, term),
        ilike(projects.title, term),
        ilike(projects.inquiryId, term)
      )
    );
  }

  if (input.status && input.status !== "all") {
    filters.push(eq(projects.status, input.status as ProjectStatus));
  }

  if (input.budget && input.budget !== "all") {
    filters.push(eq(projects.budgetRange, input.budget));
  }

  if (input.projectType && input.projectType !== "all") {
    filters.push(sql`${projects.projectTypes}::jsonb ? ${input.projectType}`);
  }

  if (input.archived === "archived") {
    filters.push(eq(projects.archived, 1));
  } else if (input.archived !== "all") {
    filters.push(eq(projects.archived, 0));
  }

  const where = filters.length ? and(...filters) : undefined;

  const [countRow] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(projects)
    .innerJoin(clients, eq(projects.clientId, clients.id))
    .where(where);

  const rows = await db
    .select({
      id: projects.id,
      title: projects.title,
      status: projects.status,
      budgetRange: projects.budgetRange,
      createdAt: projects.createdAt,
      deadline: projects.deadline,
      projectTypes: projects.projectTypes,
      inquiryId: projects.inquiryId,
      company: clients.company,
      clientName: clients.name,
      email: clients.email,
    })
    .from(projects)
    .innerJoin(clients, eq(projects.clientId, clients.id))
    .where(where)
    .orderBy(desc(projects.createdAt))
    .limit(PAGE_SIZE)
    .offset(offset);

  return {
    rows,
    total: countRow?.total ?? 0,
    page,
    pageSize: PAGE_SIZE,
  };
}

export const getProjectDetail = cache(async function getProjectDetail(
  id: string
) {
  await requireAdmin();
  const db = await getDb();

  const [project] = await db
    .select({
      id: projects.id,
      title: projects.title,
      status: projects.status,
      budgetRange: projects.budgetRange,
      createdAt: projects.createdAt,
      updatedAt: projects.updatedAt,
      deadline: projects.deadline,
      projectTypes: projects.projectTypes,
      inquiryId: projects.inquiryId,
      archived: projects.archived,
      clientId: clients.id,
      company: clients.company,
      clientName: clients.name,
      email: clients.email,
      website: clients.website,
      phone: clients.phone,
      social: clients.social,
    })
    .from(projects)
    .innerJoin(clients, eq(projects.clientId, clients.id))
    .where(eq(projects.id, id))
    .limit(1);

  if (!project) return null;

  const [questionnaire] = await db
    .select()
    .from(questionnaires)
    .where(eq(questionnaires.projectId, id))
    .limit(1);

  const fileRows = await db
    .select()
    .from(files)
    .where(eq(files.projectId, id))
    .orderBy(desc(files.uploadedAt));

  const noteRows = await db
    .select()
    .from(notes)
    .where(eq(notes.projectId, id))
    .orderBy(desc(notes.createdAt));

  return { project, questionnaire, files: fileRows, notes: noteRows };
});

export async function listClients(input: {
  q?: string;
  page?: number | string;
} = {}) {
  await requireAdmin();
  const db = await getDb();
  const page = Math.max(1, Number(input.page) || 1);
  const offset = (page - 1) * PAGE_SIZE;
  const q = input.q;

  const where = q?.trim()
    ? or(
        ilike(clients.name, `%${q.trim()}%`),
        ilike(clients.company, `%${q.trim()}%`),
        ilike(clients.email, `%${q.trim()}%`)
      )
    : undefined;

  const [countRow] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(clients)
    .where(where);

  const rows = await db
    .select({
      id: clients.id,
      name: clients.name,
      email: clients.email,
      company: clients.company,
      website: clients.website,
      createdAt: clients.createdAt,
      projectCount: sql<number>`count(${projects.id})::int`,
    })
    .from(clients)
    .leftJoin(projects, eq(projects.clientId, clients.id))
    .where(where)
    .groupBy(clients.id)
    .orderBy(asc(clients.company))
    .limit(PAGE_SIZE)
    .offset(offset);

  return {
    rows,
    total: countRow?.total ?? 0,
    page,
    pageSize: PAGE_SIZE,
  };
}

export async function getClientDetail(id: string) {
  await requireAdmin();
  const db = await getDb();

  const [client] = await db
    .select()
    .from(clients)
    .where(eq(clients.id, id))
    .limit(1);
  if (!client) return null;

  const projectRows = await db
    .select()
    .from(projects)
    .where(eq(projects.clientId, id))
    .orderBy(desc(projects.createdAt));

  return { client, projects: projectRows };
}
