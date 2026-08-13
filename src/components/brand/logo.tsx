import Image from "next/image";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  /** Invert white logo paths to ink on light surfaces */
  ink?: boolean;
  size?: number;
};

export function Logo({ className, ink = true, size = 28 }: LogoProps) {
  const height = Math.round(size * (584.48 / 431.36));

  return (
    <Image
      src="/logo.svg"
      alt="Geo Hernandez"
      width={size}
      height={height}
      className={cn(
        "shrink-0 object-contain",
        ink && "brightness-0",
        className
      )}
      style={{ width: size, height }}
      unoptimized
      priority
    />
  );
}

export function BrandMark({
  className,
  showWordmark = true,
}: {
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Logo size={28} />
      {showWordmark ? (
        <div className="leading-tight">
          <p className="text-[15px] font-semibold tracking-tight text-[var(--bk-ink)]">
            Geo Hernandez
          </p>
          <p className="bk-meta">Client Portal</p>
        </div>
      ) : null}
    </div>
  );
}
