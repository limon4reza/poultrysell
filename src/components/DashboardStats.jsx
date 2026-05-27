import { formatAverage, formatKg, formatMoney } from "../utils/formatters";
import { StatCard } from "./StatCard";

export function DashboardStats({ summary, currency, successPulse, t }) {
  const kg = t("kg");
  const pcs = t("pcs");

  return (
    <section className="border-b border-slate-200 bg-slate-50/95 py-1.5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 sm:sticky sm:top-0 sm:z-30 sm:py-3">
      <div className="mx-auto grid max-w-7xl grid-cols-3 gap-1.5 px-3 sm:grid-cols-2 sm:gap-3 sm:px-6 md:grid-cols-3 lg:grid-cols-6 lg:px-8">
        <StatCard
          label={t("totalSold")}
          value={`${summary.totalPcs} ${pcs}`}
          detail={
            summary.rejectedPcs > 0
              ? t("weighedMinusRejected", { weighed: summary.batchTotalPcs, rejected: summary.rejectedPcs })
              : t("finalSoldPcs")
          }
          tone="green"
          isLive={successPulse}
        />
        <StatCard
          label={t("totalWeight")}
          value={formatKg(summary.totalWeight, kg)}
          detail={
            summary.finalDeductionWeight > 0
              ? t("weightMinusRejected", {
                  total: formatKg(summary.batchTotalWeight, kg),
                  rejected: formatKg(summary.finalDeductionWeight, kg),
                })
              : t("finalNetKg")
          }
          tone="blue"
          isLive={successPulse}
        />
        <StatCard
          label={t("average")}
          value={formatAverage(summary.averageWeight, kg)}
          detail={t("perChicken")}
          tone="amber"
          isLive={successPulse}
        />
        <div className="hidden contents sm:contents">
          <StatCard
            label={t("remaining")}
            value={summary.remainingChickens !== null ? `${summary.remainingChickens} ${pcs}` : "—"}
            detail={summary.remainingChickens !== null ? t("notYetWeighed") : t("notSet")}
            tone={summary.remainingChickens === 0 ? "green" : "slate"}
          />
          <StatCard
            label={t("sellAmount")}
            value={formatMoney(summary.totalAmount, currency)}
            detail={t("weightXPrice")}
            tone="green"
            isLive={successPulse}
          />
          <StatCard
            label={t("pricePerKg")}
            value={formatMoney(summary.pricePerKg, currency)}
            detail={t("editableRate")}
            tone="blue"
          />
        </div>
      </div>
    </section>
  );
}
