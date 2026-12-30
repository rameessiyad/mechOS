import type { UseQueryResult } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ErrorState } from '@/components/feedback/States';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface DashboardSectionProps<T> {
  title: string;
  description?: string;
  link?: { to: string; label: string };
  action?: ReactNode;
  query: UseQueryResult<T>;
  className?: string;
  /** Lets a table run edge to edge along the bottom of the card. */
  flush?: boolean;
  children: (data: T) => ReactNode;
}

/** A dashboard card that owns its loading and error states, so one failure stays local. */
export function DashboardSection<T>({ title, description, link, action, query, className, flush, children }: DashboardSectionProps<T>) {
  return (
    <Card className={cn('min-w-0 gap-5', flush && 'overflow-hidden pb-0', className)}>
      {/* A control such as a range toggle stacks under the text on phones. */}
      <CardHeader className={cn(action !== undefined && 'max-sm:flex max-sm:flex-col max-sm:items-start')}>
        <CardTitle>
          <h2>{title}</h2>
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {(action || link) && (
          <CardAction>
            {action ?? (
              <Link to={link!.to} className="flex items-center gap-1 text-sm font-medium text-highlight hover:underline">{link!.label} <ArrowRight className="size-3.5" /></Link>
            )}
          </CardAction>
        )}
      </CardHeader>
      <CardContent className={cn(flush && 'px-0 sm:px-0')}>
        {query.data !== undefined ? (
          children(query.data)
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <div role="status" aria-label={`Loading ${title}`} className={cn('grid gap-3', flush && 'px-5 pb-6 sm:px-6')}>
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
