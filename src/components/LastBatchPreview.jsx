import { formatKg } from "../utils/formatters";

const SET_SIZE = 10;

export function LastBatchPreview({ batches, t }) {
  const currentSetIndex = Math.floor(Math.max(batches.length - 1, 0) / SET_SIZE);
  const currentSetNumber = currentSetIndex + 1;
  const currentSetStart = currentSetIndex * SET_SIZE;
  const currentSetBatches = batches.slice(currentSetStart, currentSetStart + SET_SIZE);
  const lastBatch = currentSetBatches.at(-1);
  const setWeight = currentSetBatches.reduce((sum, batch) => sum + Number(batch.weight || 0), 0);
  const setPcs = currentSetBatches.reduce((sum, batch) => sum + Number(batch.pcs || 0), 0);
  const setAverage = setPcs > 0 ? setWeight / setPcs : 0;
  const setLabel = t("pcs") === "pcs" ? "Set" : "সেট";
  const slots = Array.from({ length: SET_SIZE }, (_, index) => {
    const batch = currentSetBatches[index];
    const expectedId = `B${String(currentSetStart + index + 1).padStart(3, "0")}`;

    return {
      batch,
      expectedId,
    };
  });

  return (
    <section className="surface p-2.5 sm:p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-black text-slate-950 dark:text-white">
              {setLabel} {currentSetNumber}
            </h2>
            <span className="rounded-md bg-green-50 px-2 py-0.5 text-[11px] font-black text-farm-leaf dark:bg-green-950/40 dark:text-green-200">
              {currentSetBatches.length}/{SET_SIZE}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {setPcs} {t("pcs")} / {formatKg(setAverage, t("kg"))} {t("average")}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">{t("weight")}</p>
          <p className="text-base font-black text-slate-950 dark:text-white">{formatKg(setWeight, t("kg"))}</p>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-5 gap-1.5">
        {slots.map(({ batch, expectedId }, index) => {
          const isLatest = Boolean(batch && lastBatch && batch.id === lastBatch.id);

          return (
            <div
              key={expectedId}
              className={`min-h-11 rounded-md border px-1 py-1 text-center ${
                isLatest
                  ? "border-green-300 bg-green-50 text-farm-leaf dark:border-green-800 dark:bg-green-950/40 dark:text-green-100"
                  : batch
                    ? "border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    : "border-slate-100 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600"
              }`}
            >
              <p className="truncate text-[9px] font-black leading-tight">{batch?.id || index + 1}</p>
              <p className="mt-0.5 truncate text-[11px] font-black leading-tight">
                {batch ? Number(batch.weight || 0).toFixed(2) : "-"}
              </p>
              <p className="truncate text-[9px] font-bold leading-tight opacity-80">
                {batch ? `${batch.pcs} ${t("pcs")}` : ""}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
