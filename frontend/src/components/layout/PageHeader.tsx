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
          <span className="hidden size-13 shrink-0 place-items-center rounded-2xl icon-tile sm:grid">
            <Icon className="size-6" />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
            {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
    </header>
  );
}
