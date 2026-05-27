import { Icon } from "./Icons";

export function ReportPanel({ batches, onExport, onShare, t }) {
  const disabled = batches.length === 0;

  return (
    <section className="surface p-4 sm:p-5">
      <p className="text-sm font-bold uppercase text-farm-wheat dark:text-amber-200">{t("reports")}</p>
      <h2 className="mt-1 text-xl font-black text-slate-950 dark:text-white">{t("dailySaleExport")}</h2>
      <p className="mt-2 text-sm font-semibold text-slate-500 dark:text-slate-400">{t("reportHelp")}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <button type="button" className="primary-button w-full" onClick={onExport} disabled={disabled}>
          <Icon name="download" />
          {t("exportPdf")}
        </button>
        <button type="button" className="secondary-button w-full" onClick={onShare} disabled={disabled}>
          <Icon name="share" />
          {t("shareReport")}
        </button>
      </div>
    </section>
  );
}
