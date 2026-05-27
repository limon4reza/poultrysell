import { formatKg, formatTime } from "../utils/formatters";

export function LastBatchPreview({ batches, t }) {
  const lastBatch = batches.at(-1);

  return (
    <section className="surface p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">{t("runningTotal")}</p>
          <h2 className="text-base font-black text-slate-950 dark:text-white">{t("batchHistory")}</h2>
        </div>
        {lastBatch ? (
          <span className="rounded-md bg-green-50 px-2 py-1 text-xs font-black text-farm-leaf dark:bg-green-950/40 dark:text-green-200">
            {lastBatch.id}
          </span>
        ) : null}
      </div>

      {lastBatch ? (
        <div className="mt-2 grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-slate-100 p-2 dark:bg-slate-800">
            <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">{t("weight")}</p>
            <p className="mt-1 text-base font-black text-slate-950 dark:text-white">{formatKg(lastBatch.weight, t("kg"))}</p>
          </div>
          <div className="rounded-lg bg-slate-100 p-2 dark:bg-slate-800">
            <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">{t("pcsLabel")}</p>
            <p className="mt-1 text-base font-black text-slate-950 dark:text-white">
              {lastBatch.pcs} {t("pcs")}
            </p>
          </div>
          <div className="rounded-lg bg-slate-100 p-2 dark:bg-slate-800">
            <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">{t("time")}</p>
            <p className="mt-1 text-base font-black text-slate-950 dark:text-white">{formatTime(lastBatch.time)}</p>
          </div>
        </div>
      ) : (
        <p className="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">{t("noBatches")}</p>
      )}
    </section>
  );
}
