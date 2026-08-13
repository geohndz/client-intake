"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/clients", label: "Clients" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/inquiries", label: "Inquiries" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminShell({
  children,
  onSignOut,
}: {
  children: React.ReactNode;
  onSignOut: () => Promise<void>;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-dvh bg-[var(--bk-field)]">
      <aside className="hidden w-[280px] shrink-0 flex-col border-r border-[var(--bk-hairline)] bg-[var(--bk-card)] md:flex">
        <div className="flex h-20 items-center px-[26px]">
          <BrandMark />
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-4 pb-6">
          {NAV.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-[var(--bk-radius-pill)] px-4 py-3 text-[15px] font-semibold transition-colors",
                  active
                    ? "bg-[var(--bk-ink)] text-white"
                    : "text-[var(--bk-ink-2)] hover:bg-[var(--bk-tile)] hover:text-[var(--bk-ink)]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="px-4 pb-6">
          <form action={onSignOut}>
            <Button type="submit" variant="ghost" className="w-full">
              Sign out
            </Button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-[var(--bk-hairline)] bg-[var(--bk-card)] px-5 py-4 md:hidden">
          <div className="flex items-center gap-3">
            <BrandMark showWordmark={false} />
            <p className="text-sm font-semibold">
              {NAV.find((item) =>
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href)
              )?.label ?? "Admin"}
            </p>
          </div>
          <form action={onSignOut}>
            <Button type="submit" variant="ghost" size="xs">
              Sign out
            </Button>
          </form>
        </header>
        <nav className="flex gap-2 overflow-x-auto border-b border-[var(--bk-hairline)] bg-[var(--bk-card)] px-4 py-3 md:hidden">
          {NAV.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "whitespace-nowrap rounded-[var(--bk-radius-pill)] px-4 py-2 text-[13px] font-semibold",
                  active
                    ? "bg-[var(--bk-ink)] text-white"
                    : "bg-[var(--bk-tile)] text-[var(--bk-ink-2)]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <main className="flex-1 px-5 py-8 md:px-10 md:py-10">{children}</main>
      </div>
    </div>
  );
}
