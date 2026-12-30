import { UserRoundPen, UserRoundPlus } from 'lucide-react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { ErrorState } from '@/components/feedback/States';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { usePermissions } from '@/features/auth/permissions';
import { useCustomer } from '@/features/customers/api';
import { CustomerForm } from '@/features/customers/CustomerForm';

export function CustomerFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const query = useCustomer(id);
  const { canEdit } = usePermissions();
  const back = id ? { to: `/customers/${id}`, label: 'Back to profile' } : { to: '/customers', label: 'All customers' };

  if (!canEdit) return <Navigate to={back.to} replace />;

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <PageHeader
        icon={id ? UserRoundPen : UserRoundPlus}
        title={id ? 'Edit customer' : 'Add customer'}
        description={id ? query.data?.customerCode : 'A customer code is assigned automatically.'}
        back={back}
      />
      <Card className="shadow-card">
        <CardContent>
          {id && !query.data ? (
            query.isError ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : <Skeleton className="h-96" />
          ) : (
            <CustomerForm key={id ?? 'new'} customer={query.data} onCancel={() => void navigate(back.to)} onSaved={(saved) => void navigate(`/customers/${saved.id}`)} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
