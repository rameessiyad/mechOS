import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function FormSection({ icon: Icon, title, description, children }: { icon: LucideIcon; title: string; description?: string; children: ReactNode }) {
  return (
    <section className="grid gap-5">
      <div className="flex items-center gap-3 border-b pb-4">
        <span className="grid size-9 place-items-center rounded-lg icon-tile">
          <Icon className="size-4" />
        </span>
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
      </div>
      <div className="grid content-start gap-x-5 gap-y-4.5 sm:grid-cols-2">{children}</div>
    </section>
  );
}
