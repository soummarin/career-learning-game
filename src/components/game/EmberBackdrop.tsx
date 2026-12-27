export function EmberBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute left-1/2 top-1/2 size-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.04] blur-[160px] animate-ember-pulse" />
      <div className="absolute -bottom-32 -right-32 size-[420px] rounded-full bg-gold/[0.04] blur-[120px]" />
      <div className="absolute -top-32 -left-32 size-[360px] rounded-full bg-ember/[0.05] blur-[110px]" />
      <div
        className="absolute inset-0 opacity-[0.022]"
        style={{
          backgroundImage:
            "linear-gradient(to right, oklch(0.86 0.13 88 / 0.4) 1px, transparent 1px), linear-gradient(to bottom, oklch(0.86 0.13 88 / 0.4) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
    </div>
  );
}
