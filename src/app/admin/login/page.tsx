import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { auth, signIn } from "@/lib/auth";

export const metadata = {
  title: "Admin Sign In",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  if (session?.user) redirect("/admin");

  const params = await searchParams;
  const error =
    params.error === "CredentialsSignin"
      ? "Those credentials don’t match. Please try again."
      : params.error
        ? "Unable to sign in. Please try again."
        : null;

  async function login(formData: FormData) {
    "use server";
    try {
      await signIn("credentials", {
        email: String(formData.get("email") ?? "").trim(),
        password: String(formData.get("password") ?? ""),
        redirectTo: "/admin",
      });
    } catch (err) {
      // Auth.js throws a redirect on success — only treat real auth failures as errors.
      if (err instanceof AuthError) {
        redirect("/admin/login?error=CredentialsSignin");
      }
      throw err;
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[var(--bk-field)] px-5 py-10">
      <div className="bk-card w-full max-w-md">
        <BrandMark className="mb-8" />
        <h1 className="bk-page-title mb-2 text-[32px]">Sign in</h1>
        <p className="bk-support mb-8">
          Private access to the Geo Hernandez client portal.
        </p>
        <form action={login} className="flex flex-col gap-5">
          <Field label="Email" htmlFor="email">
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
            />
          </Field>
          <Field label="Password" htmlFor="password">
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </Field>
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <Button type="submit" className="w-full">
            Continue
          </Button>
        </form>
      </div>
    </div>
  );
}
