"use client";

export function AutoSubmitForm({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <form
      className={className}
      onChange={(event) => {
        const target = event.target as HTMLElement;
        if (target.tagName === "SELECT") {
          event.currentTarget.requestSubmit();
        }
      }}
    >
      {children}
    </form>
  );
}
