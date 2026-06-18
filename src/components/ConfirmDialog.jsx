import { Icon } from "./Icons";

export function ConfirmDialog({ action, onCancel, onConfirm }) {
  if (!action) return null;

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/55 p-4">
      <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-200">
            <Icon name="alert" className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-950 dark:text-white">{action.title}</h2>
            <p className="mt-2 whitespace-pre-line text-sm font-semibold text-slate-600 dark:text-slate-300">{action.message}</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button type="button" className="secondary-button" onClick={onCancel}>
            {action.cancelLabel}
          </button>
          <button type="button" className={action.confirmClassName || "danger-button"} onClick={onConfirm}>
            {action.confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
