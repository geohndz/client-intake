import { redirect } from "next/navigation";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // Projects share the inquiry detail view for MVP.
  redirect(`/admin/inquiries/${id}`);
}
