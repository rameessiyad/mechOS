import { Link } from 'react-router';
import { EmptyState } from '@/components/feedback/States';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { NavItem } from '@/config/navigation';

export function ModulePlaceholderPage({ item }: { item: NavItem }) {
  return (
    <div className="grid gap-6">
      <header>
        <h1 className="text-2xl font-semibold">{item.title}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{item.summary}</p>
      </header>
      <Card className="bg-blueprint py-8 shadow-card">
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
