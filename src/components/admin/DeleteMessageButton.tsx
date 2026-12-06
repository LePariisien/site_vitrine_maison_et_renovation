'use client';

import { deleteMessage } from '@/app/(admin)/admin/actions/messages';

export function DeleteMessageButton({ id }: { id: string }) {
  return (
    <form
      action={deleteMessage.bind(null, id)}
      onSubmit={(event) => {
        if (!window.confirm('Supprimer définitivement ce message ?')) {
          event.preventDefault();
        }
      }}
    >
      <button
        type="submit"
        className="rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
      >
        Supprimer
      </button>
    </form>
  );
}
