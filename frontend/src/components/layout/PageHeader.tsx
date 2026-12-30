import { ArrowLeft, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface PageHeaderProps {
  icon: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  back?: { to: string; label: string };
}

export function PageHeader({ icon: Icon, title, description, actions, back }: PageHeaderProps) {
  return (
    <header className="grid gap-3">
      {back && (
        <Link to={back.to} className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-highlight">
          <ArrowLeft className="size-3.5" /> {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <span className="hidden size-12 shrink-0 place-items-center rounded-xl border bg-linear-to-br from-accent to-card text-highlight shadow-card sm:grid">
            <Icon className="size-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold sm:text-[1.7rem]">{title}</h1>
            {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
          </div>
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}
