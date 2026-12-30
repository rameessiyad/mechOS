import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface Detail {
  label: string;
  value: ReactNode;
  /** Spans both columns, for addresses and notes. */
  wide?: boolean;
}

export function DetailCard({ icon: Icon, title, details, action, children, className }: { icon: LucideIcon; title: string; details: Detail[]; action?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <Card className={cn('gap-5', className)}>
      <CardHeader className="flex items-center justify-between gap-3">
        <CardTitle className="flex items-center gap-3">
          <span className="grid size-8 place-items-center rounded-lg icon-tile"><Icon className="size-4" /></span>
          <h2>{title}</h2>
        </CardTitle>
        {action}
      </CardHeader>
      <CardContent className="grid gap-4">
        <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
          {details.map((detail) => (
            <div key={detail.label} className={cn('min-w-0', detail.wide && 'sm:col-span-2')}>
              <dt className="text-xs font-medium text-muted-foreground">{detail.label}</dt>
              <dd className="mt-1 text-sm font-medium break-words whitespace-pre-line">
                {detail.value === null || detail.value === undefined || detail.value === '' ? <span className="text-muted-foreground">—</span> : detail.value}
              </dd>
            </div>
          ))}
        </dl>
        {children}
      </CardContent>
    </Card>
  );
}
