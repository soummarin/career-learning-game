import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end animate-slide-up">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-gold/70">
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-none tracking-wide text-foreground ember-text-glow">
          {title.toUpperCase()}
        </h2>
        {description && <p className="mt-2 max-w-2xl text-sm text-foreground/55">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}
