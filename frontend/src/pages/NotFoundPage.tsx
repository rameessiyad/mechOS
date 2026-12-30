import { Compass } from 'lucide-react';
import { Link } from 'react-router';
import { EmptyState } from '@/components/feedback/States';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <EmptyState
      icon={Compass}
      title="Page not found"
      description="The page you are looking for does not exist."
      action={
        <Button asChild size="sm">
          <Link to="/dashboard">Go to dashboard</Link>
        </Button>
      }
    />
  );
}
