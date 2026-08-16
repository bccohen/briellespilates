export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-white font-heading font-extrabold text-accent shadow-sm"
      style={{ width: size, height: size, fontSize: size * 0.52 }}
    >
      B
    </span>
  );
}

export function Logo({ markSize = 40, className = "" }: { markSize?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={markSize} />
      <span className="font-heading text-xl font-bold tracking-tight text-foreground">
        Brielle&apos;s Pilates
      </span>
    </span>
  );
}
