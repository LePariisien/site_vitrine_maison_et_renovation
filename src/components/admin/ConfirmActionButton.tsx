'use client';

type ConfirmActionButtonProps = {
  action: () => Promise<void>;
  label: string;
  confirmMessage: string;
};

export function ConfirmActionButton({
  action,
  label,
  confirmMessage,
}: ConfirmActionButtonProps) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) {
          event.preventDefault();
        }
      }}
    >
      <button
        type="submit"
        className="rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
      >
        {label}
      </button>
    </form>
  );
}
