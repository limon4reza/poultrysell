import { formatAverage, formatDateTime, formatKg, formatMoney } from "./formatters";

export function buildShareText({ batches, session, summary, t }) {
  const kg = t("kg");
  const pcs = t("pcs");
  const lines = [
    t("poultrySaleReport"),
    `${session.flockName || t("liveSellingSession")}`,
    `${t("buyer")}: ${session.buyerName || t("notSet")}`,
    `${t("generated")}: ${formatDateTime(new Date().toISOString())}`,
    "",
    `${t("totalSoldReport")}: ${summary.totalPcs} ${pcs}`,
    `${t("weighedPcs")}: ${summary.batchTotalPcs} ${pcs}`,
    `${t("rejectedPcs")}: ${summary.rejectedPcs} ${pcs}`,
    `${t("batchWeight")}: ${formatKg(summary.batchTotalWeight, kg)}`,
    `${t("rejectedWeight")}: ${formatKg(summary.finalDeductionWeight, kg)}`,
    `${t("finalNetWeight")}: ${formatKg(summary.totalWeight, kg)}`,
    `${t("average")}: ${formatAverage(summary.averageWeight, kg)}`,
    `${t("pricePerKgReport")}: ${formatMoney(summary.pricePerKg, t("currency"))}`,
    `${t("totalAmount")}: ${formatMoney(summary.totalAmount, t("currency"))}`,
    `${t("batchesCount", { count: batches.length })}`,
  ];

  return lines.join("\n");
}

async function copyText(text, t) {
  if (!navigator.clipboard?.writeText) {
    return { ok: false, message: t("shareNotAvailable") };
  }

  await navigator.clipboard.writeText(text);
  return { ok: true, message: t("shareCopied") };
}

export async function shareReportSummary({ batches, session, summary, t }) {
  const text = buildShareText({ batches, session, summary, t });
  const title = t("poultrySaleReport");

  try {
    if (navigator.share) {
      await navigator.share({ title, text });
      return { ok: true, message: t("shareOpened") };
    }

    return await copyText(text, t);
  } catch (error) {
    if (error?.name === "AbortError") {
      return { ok: false, message: t("shareCancelled") };
    }

    try {
      return await copyText(text, t);
    } catch {
      return { ok: false, message: t("shareNotAvailable") };
    }
  }
}
