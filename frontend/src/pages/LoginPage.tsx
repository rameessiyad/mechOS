import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation } from 'react-router';
import { z } from 'zod';
import { Alert, ErrorState, FullScreenLoader, Spinner } from '@/components/feedback/States';
import { TextField } from '@/components/forms/TextField';
import { Button } from '@/components/ui/button';
import { authApi } from '@/features/auth/api';
import { startClientSession, useSetupStatus } from '@/features/auth/session';
import { AuthLayout } from '@/layouts/AuthLayout';
import { getErrorMessage } from '@/lib/api-client';
import { emailSchema } from '@/lib/validation';

const schema = z.object({ email: emailSchema, password: z.string().min(1, 'Password is required') });

export function LoginPage() {
  const notice = (useLocation().state as { notice?: string } | null)?.notice;
  const setup = useSetupStatus();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });
  const login = useMutation({ mutationFn: authApi.login, onSuccess: startClientSession });

  if (setup.isPending) return <FullScreenLoader />;
  if (setup.data?.setupRequired) return <Navigate to="/setup" replace />;

  return (
    <AuthLayout>
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-semibold">Sign in</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Enter your workshop account details.</p>

        {setup.isError ? (
          <ErrorState error={setup.error} onRetry={() => void setup.refetch()} />
        ) : (
          <form noValidate className="mt-7 grid gap-4" onSubmit={handleSubmit((values) => login.mutate(values))}>
            {notice && !login.isError && <Alert tone="success">{notice}</Alert>}
            {login.isError && <Alert tone="error">{getErrorMessage(login.error)}</Alert>}
            <TextField label="Email" type="email" autoComplete="username" autoFocus {...register('email')} error={formState.errors.email?.message} />
            <TextField label="Password" type="password" autoComplete="current-password" {...register('password')} error={formState.errors.password?.message} />
            <Button type="submit" size="lg" disabled={login.isPending}>
              {login.isPending && <Spinner />}
              Sign in
            </Button>
          </form>
        )}
      </div>
    </AuthLayout>
  );
}
