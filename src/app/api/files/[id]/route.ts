import { eq } from "drizzle-orm";
import { get } from "@vercel/blob";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { files } from "@/lib/db/schema";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await context.params;
  const db = await getDb();
  const [file] = await db.select().from(files).where(eq(files.id, id)).limit(1);
  if (!file) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const result = await get(file.storagePath, { access: "private" });
    if (!result || result.statusCode !== 200 || !result.stream) {
      return new Response("File unavailable", { status: 404 });
    }

    return new Response(result.stream, {
      headers: {
        "Content-Type": file.fileType || "application/octet-stream",
        "Content-Disposition": `inline; filename="${file.filename.replace(/"/g, "")}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("File fetch failed", error);
    return new Response("File unavailable", { status: 500 });
  }
}
