import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { z } from 'zod';
import { Alert, Spinner } from '@/components/feedback/States';
import { TextField } from '@/components/forms/TextField';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { clearSession, useCurrentUser } from '@/features/auth/session';
import { ROLE_LABELS } from '@/features/auth/types';
import { getErrorMessage } from '@/lib/api-client';
import { nameSchema, newPasswordSchema } from '@/lib/validation';
import { useChangePassword, useUpdateProfile } from './api';

const profileSchema = z.object({ name: nameSchema });

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: newPasswordSchema,
    confirmPassword: z.string().min(1, 'Confirm the new password'),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });

function ProfileForm() {
  const user = useCurrentUser();
  const update = useUpdateProfile();
  const { register, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name },
  });

  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={handleSubmit((values) => update.mutate(values, { onSuccess: (saved) => reset({ name: saved.name }) }))}
    >
      {update.isError && <Alert tone="error">{getErrorMessage(update.error)}</Alert>}
      {update.isSuccess && !formState.isDirty && <Alert tone="success">Profile saved.</Alert>}
      <TextField label="Name" autoComplete="name" {...register('name')} error={formState.errors.name?.message} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Login email" value={user.email} readOnly disabled />
        <TextField label="Role" value={ROLE_LABELS[user.role]} readOnly disabled />
      </div>
      <Button type="submit" className="justify-self-end" disabled={!formState.isDirty || update.isPending}>
        {update.isPending && <Spinner />}
        Save profile
      </Button>
    </form>
  );
}

function PasswordForm() {
  const change = useChangePassword();
  const navigate = useNavigate();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const submit = handleSubmit(({ currentPassword, newPassword }) =>
    change.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: async () => {
          // Navigate first so the login page receives the notice instead of a guard redirect.
          await navigate('/login', { replace: true, state: { notice: 'Password changed. Sign in with your new password.' } });
          clearSession();
        },
      },
    ),
  );

  return (
    <form noValidate className="grid gap-4" onSubmit={submit}>
      {change.isError && <Alert tone="error">{getErrorMessage(change.error)}</Alert>}
      <TextField label="Current password" type="password" autoComplete="current-password" {...register('currentPassword')} error={formState.errors.currentPassword?.message} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="New password" type="password" autoComplete="new-password" {...register('newPassword')} error={formState.errors.newPassword?.message} />
        <TextField label="Confirm new password" type="password" autoComplete="new-password" {...register('confirmPassword')} error={formState.errors.confirmPassword?.message} />
      </div>
      <Button type="submit" variant="outline" className="justify-self-end" disabled={change.isPending}>
        {change.isPending && <Spinner />}
        Change password
      </Button>
    </form>
  );
}

export function AccountSettings() {
  return (
    <div className="grid gap-4">
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Your account information.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm />
        </CardContent>
      </Card>
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>Changing it signs you out on every device.</CardDescription>
        </CardHeader>
        <CardContent>
          <PasswordForm />
        </CardContent>
      </Card>
    </div>
  );
}
