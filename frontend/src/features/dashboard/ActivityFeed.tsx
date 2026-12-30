import { Building2, CarFront, Contact, History, PencilLine, UserRoundPlus, type LucideIcon } from 'lucide-react';
import { EmptyState } from '@/components/feedback/States';
import { formatDateTime } from '@/lib/format';
import { useActivity } from './api';
import { DashboardSection } from './DashboardSection';
import type { ActivityItem } from './types';

const ICONS: Record<ActivityItem['type'], LucideIcon> = {
  WORKSHOP_CREATED: Building2,
  WORKSHOP_UPDATED: PencilLine,
  USER_ADDED: UserRoundPlus,
  CUSTOMER_ADDED: Contact,
  VEHICLE_ADDED: CarFront,
};

export function ActivityFeed({ className }: { className?: string }) {
  return (
    <DashboardSection className={className} title="Recent activity" query={useActivity()}>
      {({ items }) =>
        items.length === 0 ? (
          <EmptyState icon={History} title="No activity yet" description="New records will show up here." />
        ) : (
          <ol className="grid gap-4">
            {items.map((item) => {
              const Icon = ICONS[item.type];
              return (
                <li key={item.id} className="flex gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-highlight">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="truncate text-sm text-muted-foreground">{item.detail}</p>
                    <time dateTime={item.occurredAt} className="text-xs text-muted-foreground">{formatDateTime(item.occurredAt)}</time>
                  </div>
                </li>
              );
            })}
          </ol>
        )
      }
    </DashboardSection>
  );
}
