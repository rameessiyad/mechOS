import type { UseQueryResult } from '@tanstack/react-query';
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
  children: (data: T) => ReactNode;
}

/** A dashboard card that owns its loading and error states, so one failure stays local. */
export function DashboardSection<T>({ title, description, link, action, query, className, children }: DashboardSectionProps<T>) {
  return (
    <Card className={cn('min-w-0 gap-4 shadow-card', className)}>
      {/* A control such as a range toggle stacks under the text on phones. */}
      <CardHeader className={cn(action !== undefined && 'max-sm:flex max-sm:flex-col max-sm:items-start')}>
        <CardTitle className="font-display">
          <h2>{title}</h2>
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {(action || link) && (
          <CardAction>
            {action ?? (
              <Link to={link!.to} className="text-sm text-highlight hover:underline">{link!.label}</Link>
            )}
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {query.data !== undefined ? (
          children(query.data)
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <div role="status" aria-label={`Loading ${title}`} className="grid gap-3">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
