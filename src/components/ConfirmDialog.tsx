import ModalShell from "./ModalShell";

interface Props {
  title: string;
  description?: string;
  confirmLabel: string;
  cancelLabel?: string;
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  title,
  description,
  confirmLabel,
  cancelLabel = "Отмена",
  pending = false,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <ModalShell
      onClose={() => {
        if (!pending) onCancel();
      }}
      labelledBy="confirm-dialog-title"
      role="alertdialog"
      className="w-full max-w-sm p-6"
    >
      <h2 id="confirm-dialog-title" className="font-display text-lg">
        {title}
      </h2>
      {description && (
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          {description}
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          className="cursor-pointer rounded-lg px-4 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 disabled:opacity-50"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={pending}
          className="cursor-pointer rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-60"
        >
          {confirmLabel}
        </button>
      </div>
    </ModalShell>
  );
}
