import { buildSummary } from "../utils/calculations";
import { formatAverage, formatDateTime, formatKg, formatMoney } from "../utils/formatters";
import { Icon } from "./Icons";

function getSaleSummary(sale) {
  return sale.summary || buildSummary(sale.batches || [], sale.session || {});
}

export function SalesHistoryPanel({ salesHistory, onExportSale, onShareSale, t }) {
  const sales = (Array.isArray(salesHistory) ? [...salesHistory] : []).sort((a, b) => {
    const dateA = new Date(a.closedAt || a.savedAt || a.batches?.at(-1)?.time || 0).getTime();
    const dateB = new Date(b.closedAt || b.savedAt || b.batches?.at(-1)?.time || 0).getTime();
    return dateB - dateA;
  });
  const kg = t("kg");
  const pcs = t("pcs");

  return (
    <section className="surface overflow-hidden">
      <div className="border-b border-slate-200 p-4 dark:border-slate-700 sm:p-5">
        <p className="text-sm font-bold uppercase text-farm-sky dark:text-blue-300">{t("savedSalesHistory")}</p>
        <h2 className="mt-1 text-xl font-black text-slate-950 dark:text-white">{t("previousSales")}</h2>
        <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">{t("previousSalesHelp")}</p>
      </div>

      {sales.length === 0 ? (
        <div className="px-4 py-8 text-center text-base font-semibold text-slate-500 dark:text-slate-400">
          {t("noSavedSales")}
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {sales.map((sale, index) => {
            const summary = getSaleSummary(sale);
            const savedAt = sale.closedAt || sale.savedAt || sale.batches?.at(-1)?.time || new Date().toISOString();
            const title =
              sale.session?.buyerName ||
              sale.session?.flockName ||
              `${t("previousSale")} ${sales.length - index}`;

            return (
              <article key={sale.id || sale.closedAt || index} className="grid gap-3 p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
                <div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="text-base font-black text-slate-950 dark:text-white">{title}</h3>
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {t("savedOn")}: {formatDateTime(savedAt)}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
                    <p>
                      <span className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400">{t("totalSold")}</span>
                      <strong className="text-slate-950 dark:text-white">{summary.totalPcs} {pcs}</strong>
                    </p>
                    <p>
                      <span className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400">{t("totalWeight")}</span>
                      <strong className="text-slate-950 dark:text-white">{formatKg(summary.totalWeight, kg)}</strong>
                    </p>
                    <p>
                      <span className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400">{t("average")}</span>
                      <strong className="text-slate-950 dark:text-white">{formatAverage(summary.averageWeight, kg)}</strong>
                    </p>
                    <p>
                      <span className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400">{t("sellAmount")}</span>
                      <strong className="text-slate-950 dark:text-white">{formatMoney(summary.totalAmount, t("currency"))}</strong>
                    </p>
                  </div>
                  <p className="mt-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                    {t("batchesCount", { count: sale.batches?.length || 0 })}
                  </p>
                </div>

                <div className="grid gap-2 sm:w-44">
                  <button type="button" className="secondary-button min-h-12 w-full" onClick={() => onExportSale(sale)}>
                    <Icon name="download" />
                    {t("exportSale")}
                  </button>
                  <button type="button" className="secondary-button min-h-12 w-full" onClick={() => onShareSale(sale)}>
                    <Icon name="share" />
                    {t("shareSale")}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
