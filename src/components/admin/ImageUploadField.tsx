'use client';

import { useId, useState, type ChangeEvent } from 'react';
import { uploadImage } from '@/app/(admin)/admin/actions/upload';

const inputClasses =
  'w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 aria-[invalid=true]:border-red-500';

type ImageUploadFieldProps = {
  name: string;
  defaultValue: string;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
};

export function ImageUploadField({
  name,
  defaultValue,
  required,
  invalid,
  describedBy,
}: ImageUploadFieldProps) {
  const fileInputId = useId();
  const [value, setValue] = useState(defaultValue);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setStatus('uploading');
    setError(null);

    const formData = new FormData();
    formData.set('file', file);
    const result = await uploadImage(formData);

    if (result.ok) {
      setValue(result.url);
      setStatus('idle');
    } else {
      setError(result.error);
      setStatus('error');
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        {value && (
          // eslint-disable-next-line @next/next/no-img-element -- chemin dynamique saisi par l'admin, next/image exige des dimensions connues à l'avance
          <img
            src={value}
            alt=""
            className="h-16 w-16 rounded-md border border-gray-200 object-contain"
          />
        )}
        <div className="flex flex-col gap-1">
          <label
            htmlFor={fileInputId}
            className="inline-flex w-fit cursor-pointer rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            {status === 'uploading' ? 'Envoi…' : 'Choisir un fichier'}
          </label>
          <input
            id={fileInputId}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            disabled={status === 'uploading'}
            className="sr-only"
          />
          {error && (
            <p role="alert" className="text-sm font-medium text-red-700">
              {error}
            </p>
          )}
        </div>
      </div>

      <input
        type="text"
        name={name}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        required={required}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        placeholder="/images/mon-fichier.png"
        className={inputClasses}
      />
    </div>
  );
}
