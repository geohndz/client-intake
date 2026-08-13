import { Resend } from "resend";

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is not set");
  return new Resend(key);
}

function fromAddress() {
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() || "hello@geovanyhernandez.com";
  if (from.includes("<")) return from;
  return `Geo Hernandez <${from}>`;
}

function toAddress() {
  return process.env.RESEND_TO_EMAIL || process.env.ADMIN_EMAIL;
}

function replyToAddress() {
  return toAddress();
}

async function sendEmail(
  payload: Parameters<Resend["emails"]["send"]>[0]
) {
  const { data, error } = await getResend().emails.send(payload);
  if (error) throw new Error(error.message);
  return data;
}

export type InquiryEmailPayload = {
  company: string;
  clientName: string;
  projectTypes: string[];
  budgetRange?: string | null;
  deadline?: string | null;
  submittedAt: string;
  inquiryId: string;
  projectId: string;
};

export async function sendNewInquiryEmail(payload: InquiryEmailPayload) {
  const to = toAddress();
  if (!to) {
    console.warn("RESEND_TO_EMAIL / ADMIN_EMAIL not set; skipping admin email");
    return;
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const viewUrl = `${appUrl}/admin/inquiries/${payload.projectId}`;
  const types = payload.projectTypes.join(", ") || "Project inquiry";

  await sendEmail({
    from: fromAddress(),
    to,
    subject: `New Project Inquiry — ${payload.company}`,
    text: [
      payload.company,
      types,
      "",
      `Inquiry ID: ${payload.inquiryId}`,
      `Client: ${payload.clientName}`,
      "",
      `Budget:`,
      payload.budgetRange || "Not specified",
      "",
      `Deadline:`,
      payload.deadline || "Not specified",
      "",
      `Submitted:`,
      payload.submittedAt,
      "",
      `View Inquiry → ${viewUrl}`,
    ].join("\n"),
    html: `
      <div style="font-family: Helvetica, Arial, sans-serif; color: #0A0A0A; line-height: 1.5;">
        <h1 style="font-size: 22px; margin: 0 0 8px;">${escapeHtml(payload.company)}</h1>
        <p style="margin: 0 0 24px; color: #5F5F5F;">${escapeHtml(types)}</p>
        <p style="margin: 0 0 4px; color: #6B6B6B; font-size: 13px;">Budget</p>
        <p style="margin: 0 0 16px;">${escapeHtml(payload.budgetRange || "Not specified")}</p>
        <p style="margin: 0 0 4px; color: #6B6B6B; font-size: 13px;">Deadline</p>
        <p style="margin: 0 0 16px;">${escapeHtml(payload.deadline || "Not specified")}</p>
        <p style="margin: 0 0 4px; color: #6B6B6B; font-size: 13px;">Submitted</p>
        <p style="margin: 0 0 24px;">${escapeHtml(payload.submittedAt)}</p>
        <p style="margin: 0 0 8px; color: #6B6B6B; font-size: 13px;">${escapeHtml(payload.inquiryId)}</p>
        <a href="${viewUrl}" style="display:inline-block;background:#0A0A0A;color:#fff;text-decoration:none;padding:14px 22px;border-radius:999px;font-weight:600;">View Inquiry</a>
      </div>
    `,
  });
}

export async function sendClientConfirmationEmail(input: {
  to: string;
  name: string;
  company: string;
  projectTypes: string[];
  preferredContact?: string;
  preferredContactOther?: string;
}) {
  const name = input.name.trim() || "there";
  const company = input.company.trim() || "your project";
  const project = projectPhrase(input.projectTypes);
  const reachOut = reachOutPhrase(
    input.preferredContact,
    input.preferredContactOther
  );
  const replyTo = replyToAddress();
  await sendEmail({
    from: fromAddress(),
    to: input.to,
    ...(replyTo ? { replyTo } : {}),
    subject: `I got your ${project} inquiry`,
    text: [
      `Hey ${name},`,
      "",
      `I got your ${project} for ${company}. I'll review the information you shared and ${reachOut}. I'm excited for our partnership.`,
      "",
      `— Geo`,
    ].join("\n"),
    html: `
      <div style="font-family: Helvetica, Arial, sans-serif; color: #0A0A0A; line-height: 1.6; font-size: 16px;">
        <p style="margin: 0 0 18px;">Hey ${escapeHtml(name)},</p>
        <p style="margin: 0 0 18px;">I got your ${escapeHtml(project)} for ${escapeHtml(company)}. I'll review the information you shared and ${escapeHtml(reachOut)}. I'm excited for our partnership.</p>
        <p style="margin: 0;">— Geo</p>
      </div>
    `,
  });
}

function reachOutPhrase(method?: string, other?: string) {
  if (method === "Email") return "reach out via email";
  if (method === "Phone") return "reach out by phone";
  if (method === "Text") return "reach out by text";
  if (method === "Other" && other?.trim()) {
    return `reach out via ${other.trim()}`;
  }
  return "reach out soon";
}

function projectPhrase(types: string[]) {
  if (!types.length) return "project inquiry";
  if (types.length === 1) return types[0];
  if (types.length === 2) return `${types[0]} and ${types[1]}`;
  return `${types.slice(0, -1).join(", ")}, and ${types.at(-1)}`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
