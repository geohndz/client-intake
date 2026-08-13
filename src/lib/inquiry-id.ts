import { eq, sql } from "drizzle-orm";
import type { Database } from "@/lib/db";
import { inquiryCounters } from "@/lib/db/schema";

export async function nextInquiryId(db: Database): Promise<string> {
  const year = new Date().getFullYear();

  await db
    .insert(inquiryCounters)
    .values({ year, lastNumber: 1 })
    .onConflictDoUpdate({
      target: inquiryCounters.year,
      set: { lastNumber: sql`${inquiryCounters.lastNumber} + 1` },
    });

  const [row] = await db
    .select()
    .from(inquiryCounters)
    .where(eq(inquiryCounters.year, year))
    .limit(1);

  const number = row?.lastNumber ?? 1;
  return `GH-${year}-${String(number).padStart(4, "0")}`;
}
