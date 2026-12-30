import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate } from 'react-router';
import { z } from 'zod';
import { Alert, ErrorState, FullScreenLoader, Spinner } from '@/components/feedback/States';
import { TextField } from '@/components/forms/TextField';
import { WorkshopFields } from '@/components/forms/WorkshopFields';
import { Button } from '@/components/ui/button';
import { authApi } from '@/features/auth/api';
import { startClientSession, useSetupStatus } from '@/features/auth/session';
import { AuthLayout } from '@/layouts/AuthLayout';
import { getErrorMessage } from '@/lib/api-client';
import { emailSchema, nameSchema, newPasswordSchema, workshopSchema } from '@/lib/validation';
import { cn } from '@/lib/utils';

const schema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: newPasswordSchema,
    confirmPassword: z.string().min(1, 'Confirm your password'),
    workshop: workshopSchema,
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
    // Check the match on step one, before the workshop fields are filled in.
    when: () => true,
  });

const STEPS = ['Administrator', 'Workshop'];

export function SetupPage() {
  const [step, setStep] = useState(0);
  const status = useSetupStatus();
  const { register, handleSubmit, trigger, formState } = useForm({
    resolver: zodResolver(schema),
    // Errors raised by "Continue" clear as soon as the field is corrected.
    mode: 'onTouched',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      workshop: { name: '', phone: '', email: '', address: '', city: '', state: '', pincode: '', gstNumber: '' },
    },
  });
  const setup = useMutation({ mutationFn: authApi.setup, onSuccess: startClientSession });
  const { errors } = formState;

  if (status.isPending) return <FullScreenLoader />;
  if (status.data && !status.data.setupRequired) return <Navigate to="/login" replace />;

  const next = async (event: FormEvent) => {
    event.preventDefault();
    if (await trigger(['name', 'email', 'password', 'confirmPassword'], { shouldFocus: true })) setStep(1);
  };

  const submit = handleSubmit(({ confirmPassword: _, ...values }) => setup.mutate(values));

  return (
    <AuthLayout>
      <div className="w-full max-w-lg">
        <h1 className="text-2xl font-semibold">Set up your workshop</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">This is done once and creates the owner account.</p>

        {status.isError ? (
          <ErrorState error={status.error} onRetry={() => void status.refetch()} />
        ) : (
          <>
            <ol className="mt-6 grid grid-cols-2 gap-2">
              {STEPS.map((label, index) => (
                <li key={label} aria-current={index === step ? 'step' : undefined}>
                  <span className={cn('block h-1 rounded-full', index <= step ? 'bg-highlight' : 'bg-secondary')} />
                  <span className={cn('mt-2 block text-xs font-medium', index === step ? 'text-foreground' : 'text-muted-foreground')}>
                    {index + 1}. {label}
                  </span>
                </li>
              ))}
            </ol>

            <form noValidate className="mt-6 grid gap-4" onSubmit={step === 0 ? next : submit}>
              {setup.isError && <Alert tone="error">{getErrorMessage(setup.error)}</Alert>}
              {step === 0 ? (
                <div key="account" className="grid gap-4 sm:grid-cols-2">
                  <TextField className="sm:col-span-2" label="Your name" autoComplete="name" autoFocus {...register('name')} error={errors.name?.message} />
                  <TextField className="sm:col-span-2" label="Login email" type="email" autoComplete="username" {...register('email')} error={errors.email?.message} />
                  <TextField label="Password" type="password" autoComplete="new-password" hint="10+ characters with a letter and a number" {...register('password')} error={errors.password?.message} />
                  <TextField label="Confirm password" type="password" autoComplete="new-password" {...register('confirmPassword')} error={errors.confirmPassword?.message} />
                </div>
              ) : (
                <div key="workshop">
                  <WorkshopFields field={(name) => register(`workshop.${name}`)} errors={errors.workshop} />
                </div>
              )}

              <div className="mt-2 flex justify-between gap-3">
                {step === 1 ? (
                  <Button type="button" variant="outline" size="lg" onClick={() => setStep(0)}>
                    <ArrowLeft /> Back
                  </Button>
                ) : (
                  <span />
                )}
                <Button type="submit" size="lg" disabled={setup.isPending}>
                  {setup.isPending && <Spinner />}
                  {step === 0 ? (
                    <>
                      Continue <ArrowRight />
                    </>
                  ) : (
                    'Create workshop'
                  )}
                </Button>
              </div>
            </form>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
