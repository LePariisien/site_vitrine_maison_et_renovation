'use client';

import { useActionState } from 'react';
import { login } from '@/app/(admin)/admin/actions/auth';
import { Button } from '@/components/ui/Button';

const inputClasses =
  'rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600';

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(login, undefined);

  return (
    <form action={formAction} className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label
          htmlFor="login-email"
          className="text-sm font-medium text-gray-900"
        >
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          className={inputClasses}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="login-password"
          className="text-sm font-medium text-gray-900"
        >
          Mot de passe
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClasses}
        />
      </div>

      {state?.error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {state.error}
        </p>
      )}

      <Button
        type="submit"
        variant="primary"
        disabled={isPending}
        className="bg-indigo-600 hover:bg-indigo-700 focus-visible:ring-indigo-600"
      >
        {isPending ? 'Connexion…' : 'Se connecter'}
      </Button>
    </form>
  );
}
