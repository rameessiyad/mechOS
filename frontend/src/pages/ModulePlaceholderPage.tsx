import { Link } from 'react-router';
import { EmptyState } from '@/components/feedback/States';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { NavItem } from '@/config/navigation';

export function ModulePlaceholderPage({ item }: { item: NavItem }) {
  return (
    <div className="grid gap-6">
      <PageHeader icon={item.icon} title={item.title} description={item.summary} />
      <Card className="bg-blueprint py-14">
        <EmptyState
          icon={item.icon}
          title={`${item.title} is not available yet`}
          description="This module is planned for a later phase of MechOS."
          action={
            <Button asChild variant="outline" size="sm">
              <Link to="/dashboard">Back to dashboard</Link>
            </Button>
          }
        />
      </Card>
    </div>
  );
}
