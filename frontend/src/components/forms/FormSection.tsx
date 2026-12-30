import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function FormSection({ icon: Icon, title, description, children }: { icon: LucideIcon; title: string; description?: string; children: ReactNode }) {
  return (
    <section className="grid gap-4">
      <div className="flex items-center gap-3 border-b pb-3">
        <span className="grid size-8 place-items-center rounded-lg bg-accent text-highlight">
          <Icon className="size-4" />
        </span>
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
      </div>
      <div className="grid content-start gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}
