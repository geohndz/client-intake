import { requireAdmin } from "@/lib/auth-helpers";

export const metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const session = await requireAdmin();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <header>
        <h1 className="bk-page-title">Settings</h1>
        <p className="bk-support mt-2">
          Studio configuration for the client portal.
        </p>
      </header>

      <section className="bk-card flex flex-col gap-5">
        <div>
          <p className="bk-meta mb-1">Signed in as</p>
          <p className="font-semibold">{session.user?.email}</p>
        </div>
        <div>
          <p className="bk-meta mb-1">From email</p>
          <p className="font-semibold">
            {process.env.RESEND_FROM_EMAIL || "Not configured"}
          </p>
        </div>
        <div>
          <p className="bk-meta mb-1">Notification inbox</p>
          <p className="font-semibold">
            {process.env.RESEND_TO_EMAIL ||
              process.env.ADMIN_EMAIL ||
              "Not configured"}
          </p>
        </div>
        <p className="bk-support">
          Email addresses and credentials are managed through environment
          variables — never stored in the client.
        </p>
      </section>
    </div>
  );
}
