import { formatKg, formatTime } from "../utils/formatters";

const GROUP_SIZE = 10;

function buildBatchGroups(batches) {
  const groups = [];

  for (let index = 0; index < batches.length; index += GROUP_SIZE) {
    const rows = batches.slice(index, index + GROUP_SIZE);
    const totalWeight = rows.reduce((sum, batch) => sum + Number(batch.weight || 0), 0);
    const totalPcs = rows.reduce((sum, batch) => sum + Number(batch.pcs || 0), 0);
    const average = totalPcs > 0 ? totalWeight / totalPcs : 0;

    groups.push({
      id: groups.length + 1,
      rows,
      totalWeight,
      totalPcs,
      average,
    });
  }

  return groups;
}

export function BatchHistory({ batches, t }) {
  const groups = [...buildBatchGroups(batches)].reverse();
  const isBangla = t("pcs") !== "pcs";

  return (
    <section className="surface overflow-hidden">
      <div className="flex flex-col gap-1 border-b border-slate-200 p-4 dark:border-slate-700 sm:p-5">
        <p className="text-sm font-bold uppercase text-farm-leaf dark:text-green-300">{t("batchHistory")}</p>
        <h2 className="text-xl font-black text-slate-950 dark:text-white">{t("liveRunningRecord")}</h2>
      </div>

      {groups.length === 0 ? (
        <div className="px-4 py-10 text-center text-base font-semibold text-slate-500 dark:text-slate-400">
          {t("noBatches")}
        </div>
      ) : (
        <div className="grid gap-4 bg-slate-50 p-3 dark:bg-slate-950 sm:p-4">
          {groups.map((group) => (
            <div key={group.id} className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
              <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-100 p-3 dark:border-slate-700 dark:bg-slate-800 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-black text-slate-950 dark:text-white">
                    {isBangla ? "সেট" : "Set"} {group.id}
                  </p>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    {group.rows[0]?.id} - {group.rows.at(-1)?.id}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-md bg-white px-3 py-2 dark:bg-slate-900">
                    <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">{t("weight")}</p>
                    <p className="text-sm font-black text-slate-950 dark:text-white">{formatKg(group.totalWeight, t("kg"))}</p>
                  </div>
                  <div className="rounded-md bg-white px-3 py-2 dark:bg-slate-900">
                    <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">{t("pcsLabel")}</p>
                    <p className="text-sm font-black text-slate-950 dark:text-white">
                      {group.totalPcs} {t("pcs")}
                    </p>
                  </div>
                  <div className="rounded-md bg-white px-3 py-2 dark:bg-slate-900">
                    <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">{t("average")}</p>
                    <p className="text-sm font-black text-slate-950 dark:text-white">{formatKg(group.average, t("kg"))}</p>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left dark:divide-slate-700">
                  <thead className="bg-white text-xs font-black uppercase text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                    <tr>
                      <th className="px-3 py-2">{t("batchId")}</th>
                      <th className="px-3 py-2">{t("time")}</th>
                      <th className="px-3 py-2">{t("weight")}</th>
                      <th className="px-3 py-2">{t("pcsLabel")}</th>
                      <th className="px-3 py-2">{t("runningTotal")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {group.rows.map((batch) => (
                      <tr key={batch.id} className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                        <td className="whitespace-nowrap px-3 py-3 font-black text-slate-950 dark:text-white">{batch.id}</td>
                        <td className="whitespace-nowrap px-3 py-3">{formatTime(batch.time)}</td>
                        <td className="whitespace-nowrap px-3 py-3">{formatKg(batch.weight, t("kg"))}</td>
                        <td className="whitespace-nowrap px-3 py-3">{batch.pcs}</td>
                        <td className="whitespace-nowrap px-3 py-3">
                          {formatKg(batch.runningTotalWeight, t("kg"))} / {batch.runningTotalPcs} {t("pcs")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
