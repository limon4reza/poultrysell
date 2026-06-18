import { useState } from "react";
import { MAX_BATCH_PCS, roundWeight, toNumber } from "../utils/calculations";
import { formatKg, formatTime } from "../utils/formatters";
import { sanitizeDecimalInput, sanitizeIntegerInput } from "../utils/inputSanitizers";
import { Icon } from "./Icons";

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

export function BatchHistory({ batches, onBatchUpdate, maxBatchPcs = MAX_BATCH_PCS, t }) {
  const [editingId, setEditingId] = useState("");
  const [editWeight, setEditWeight] = useState("");
  const [editPcs, setEditPcs] = useState("");
  const [editError, setEditError] = useState("");

  const groups = [...buildBatchGroups(batches)].reverse();
  const isBangla = t("pcs") !== "pcs";

  function startEdit(batch) {
    setEditingId(batch.id);
    setEditWeight(String(batch.weight ?? ""));
    setEditPcs(String(batch.pcs ?? ""));
    setEditError("");
  }

  function cancelEdit() {
    setEditingId("");
    setEditWeight("");
    setEditPcs("");
    setEditError("");
  }

  function saveEdit(batch) {
    const weight = roundWeight(editWeight);
    const pcs = Math.trunc(toNumber(editPcs));

    if (!weight || weight <= 0 || !pcs || pcs < 1 || pcs > maxBatchPcs) {
      setEditError(t("editBatchInvalid", { max: maxBatchPcs }));
      return;
    }

    const saved = onBatchUpdate?.(batch.id, { weight, pcs });
    if (saved !== false) cancelEdit();
  }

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
                      <th className="px-3 py-2 text-right">{t("actions")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {group.rows.map((batch) => {
                      const isEditing = editingId === batch.id;

                      return (
                        <tr key={batch.id} className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                          <td className="whitespace-nowrap px-3 py-3 font-black text-slate-950 dark:text-white">{batch.id}</td>
                          <td className="whitespace-nowrap px-3 py-3">{formatTime(batch.time)}</td>
                          <td className="whitespace-nowrap px-3 py-3">
                            {isEditing ? (
                              <input
                                className="h-10 w-28 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold text-slate-950 outline-none focus:border-farm-leaf focus:ring-2 focus:ring-green-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:ring-green-900/40"
                                inputMode="decimal"
                                aria-label={t("weight")}
                                value={editWeight}
                                onChange={(event) => setEditWeight(sanitizeDecimalInput(event.target.value))}
                              />
                            ) : (
                              formatKg(batch.weight, t("kg"))
                            )}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3">
                            {isEditing ? (
                              <input
                                className="h-10 w-20 rounded-md border border-slate-300 bg-white px-3 text-center text-sm font-bold text-slate-950 outline-none focus:border-farm-leaf focus:ring-2 focus:ring-green-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:ring-green-900/40"
                                inputMode="numeric"
                                aria-label={t("pcsLabel")}
                                value={editPcs}
                                onChange={(event) => setEditPcs(sanitizeIntegerInput(event.target.value))}
                              />
                            ) : (
                              batch.pcs
                            )}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3">
                            <div>{formatKg(batch.runningTotalWeight, t("kg"))} / {batch.runningTotalPcs} {t("pcs")}</div>
                            {isEditing && editError ? (
                              <p className="mt-1 max-w-52 whitespace-normal text-xs font-bold text-red-600 dark:text-red-300">{editError}</p>
                            ) : null}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3">
                            <div className="flex justify-end gap-2">
                              {isEditing ? (
                                <>
                                  <button
                                    type="button"
                                    className="grid h-9 w-9 place-items-center rounded-md bg-farm-leaf text-white transition hover:bg-farm-leafLight focus:outline-none focus:ring-2 focus:ring-green-200 dark:focus:ring-green-900"
                                    onClick={() => saveEdit(batch)}
                                    title={t("saveEdit")}
                                    aria-label={t("saveEdit")}
                                  >
                                    <Icon name="check" className="h-4 w-4" />
                                  </button>
                                  <button
                                    type="button"
                                    className="grid h-9 w-9 place-items-center rounded-md border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 dark:focus:ring-slate-700"
                                    onClick={cancelEdit}
                                    title={t("cancelEdit")}
                                    aria-label={t("cancelEdit")}
                                  >
                                    <Icon name="close" className="h-4 w-4" />
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  className="grid h-9 w-9 place-items-center rounded-md border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 dark:focus:ring-slate-700"
                                  onClick={() => startEdit(batch)}
                                  title={t("editBatch")}
                                  aria-label={t("editBatch")}
                                  disabled={!onBatchUpdate}
                                >
                                  <Icon name="edit" className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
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
