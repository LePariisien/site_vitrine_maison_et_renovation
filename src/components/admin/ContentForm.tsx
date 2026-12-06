'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import type {
  FieldConfig,
  FormAction,
  FormValues,
} from '@/lib/content-admin/fields';
import { cn } from '@/lib/utils';
import { ImageUploadField } from './ImageUploadField';

const inputClasses =
  'w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 aria-[invalid=true]:border-red-500';

type ContentFormProps = {
  fields: FieldConfig[];
  action: FormAction;
  initialValues: FormValues;
  submitLabel?: string;
  cancelHref?: string;
};

export function ContentForm({
  fields,
  action,
  initialValues,
  submitLabel = 'Enregistrer',
  cancelHref,
}: ContentFormProps) {
  const [state, formAction, isPending] = useActionState(action, undefined);
  const values = state?.values ?? initialValues;
  const errors = state?.errors ?? {};

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-6">
      {fields.map((field) => {
        const id = `field-${field.name}`;
        const error = errors[field.name];
        const describedBy =
          [field.help ? `${id}-help` : null, error ? `${id}-error` : null]
            .filter(Boolean)
            .join(' ') || undefined;

        if (field.type === 'checkbox') {
          return (
            <div key={field.name} className="flex flex-col gap-1">
              <label
                htmlFor={id}
                className="flex items-center gap-2 text-sm font-medium text-gray-900"
              >
                <input
                  id={id}
                  name={field.name}
                  type="checkbox"
                  defaultChecked={values[field.name] === 'on'}
                  aria-describedby={describedBy}
                  className="h-4 w-4 rounded border-gray-300"
                />
                {field.label}
              </label>
              {field.help && (
                <p id={`${id}-help`} className="text-sm text-gray-500">
                  {field.help}
                </p>
              )}
            </div>
          );
        }

        const commonProps = {
          id,
          name: field.name,
          defaultValue: values[field.name] ?? '',
          required: field.required,
          maxLength: field.maxLength,
          placeholder: field.placeholder,
          'aria-invalid': error ? true : undefined,
          'aria-describedby': describedBy,
          className: inputClasses,
        };

        return (
          <div key={field.name} className="flex flex-col gap-2">
            <label htmlFor={id} className="text-sm font-medium text-gray-900">
              {field.label}
              {field.required && (
                <span aria-hidden="true" className="text-red-600">
                  {' '}
                  *
                </span>
              )}
            </label>
            {field.type === 'path' && field.upload ? (
              <ImageUploadField
                name={field.name}
                defaultValue={values[field.name] ?? ''}
                required={field.required}
                invalid={Boolean(error)}
                describedBy={describedBy}
              />
            ) : field.type === 'textarea' ? (
              <textarea {...commonProps} rows={field.rows ?? 4} />
            ) : (
              <input
                {...commonProps}
                type={
                  field.type === 'email'
                    ? 'email'
                    : field.type === 'number'
                      ? 'number'
                      : 'text'
                }
                min={field.min}
                max={field.max}
              />
            )}
            {field.help && (
              <p id={`${id}-help`} className="text-sm text-gray-500">
                {field.help}
              </p>
            )}
            {error && (
              <p
                id={`${id}-error`}
                className="text-sm font-medium text-red-700"
              >
                {error}
              </p>
            )}
          </div>
        );
      })}

      {state?.message && (
        <p
          role={state.success ? 'status' : 'alert'}
          className={cn(
            'text-sm font-medium',
            state.success ? 'text-green-700' : 'text-red-700',
          )}
        >
          {state.message}
        </p>
      )}

      <div className="flex items-center gap-4">
        <Button
          type="submit"
          variant="primary"
          disabled={isPending}
          className="bg-indigo-600 hover:bg-indigo-700 focus-visible:ring-indigo-600"
        >
          {isPending ? 'Enregistrement…' : submitLabel}
        </Button>
        {cancelHref && (
          <Link
            href={cancelHref}
            className="text-sm font-medium text-gray-700 hover:text-indigo-600"
          >
            Annuler
          </Link>
        )}
      </div>
    </form>
  );
}
