import { ArrowLeft, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface ProfileHeaderProps {
  back: { to: string; label: string };
  avatar: ReactNode;
  title: ReactNode;
  badges: ReactNode;
  meta: { icon: LucideIcon; content: ReactNode }[];
  actions: ReactNode;
}

export function ProfileHeader({ back, avatar, title, badges, meta, actions }: ProfileHeaderProps) {
  return (
    <header className="grid gap-3">
      <Link to={back.to} className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-highlight">
        <ArrowLeft className="size-3.5" /> {back.label}
      </Link>
      <div className="relative overflow-hidden rounded-2xl border bg-card p-5 shadow-card sm:p-6">
        <div aria-hidden="true" className="absolute inset-0 bg-blueprint mask-l-from-30%" />
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-highlight via-highlight/30 to-transparent" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl border bg-accent text-highlight">{avatar}</span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <h1 className="text-2xl font-semibold break-words">{title}</h1>
                {badges}
              </div>
              <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                {meta.map(({ icon: Icon, content }, index) => (
                  <li key={index} className="flex items-center gap-1.5">
                    <Icon className="size-3.5 text-highlight" /> {content}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">{actions}</div>
        </div>
      </div>
    </header>
  );
}
