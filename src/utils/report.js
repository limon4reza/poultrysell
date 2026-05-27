import { formatAverage, formatDateTime, formatKg, formatMoney, formatTime } from "./formatters";

const GROUP_SIZE = 10;

export function exportReportToPdf({ batches, session, summary, t, language }) {
  const reportWindow = window.open("", "_blank", "width=980,height=720");

  if (!reportWindow) {
    window.print();
    return {
      ok: false,
      message: t("popupBlocked"),
    };
  }

  reportWindow.document.open();
  reportWindow.document.write(buildReportHtml({ batches, session, summary, t, language }));
  reportWindow.document.close();
  reportWindow.focus();
  reportWindow.setTimeout(() => reportWindow.print(), 300);

  return {
    ok: true,
    message: t("reportOpened"),
  };
}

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

function buildReportHtml({ batches, session, summary, t, language }) {
  const kg = t("kg");
  const pcs = t("pcs");
  const isBangla = language === "bn";
  const groups = buildBatchGroups(batches);
  const batchTables = groups
    .map((group) => {
      const rows = group.rows
        .map(
          (batch) => `
            <tr>
              <td>${batch.id}</td>
              <td>${formatTime(batch.time)}</td>
              <td>${formatKg(batch.weight, kg)}</td>
              <td>${batch.pcs}</td>
              <td>${formatKg(batch.runningTotalWeight, kg)} / ${batch.runningTotalPcs} ${pcs}</td>
            </tr>
          `
        )
        .join("");

      return `
        <section class="batch-set">
          <div class="set-head">
            <div>
              <h2>${isBangla ? "সেট" : "Set"} ${group.id}</h2>
              <p>${group.rows[0]?.id} - ${group.rows.at(-1)?.id}</p>
            </div>
            <div class="set-summary">
              <div><span>${t("weight")}</span><strong>${formatKg(group.totalWeight, kg)}</strong></div>
              <div><span>${t("pcsLabel")}</span><strong>${group.totalPcs} ${pcs}</strong></div>
              <div><span>${t("average")}</span><strong>${formatKg(group.average, kg)}</strong></div>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>${t("batchId")}</th>
                <th>${t("time")}</th>
                <th>${t("weight")}</th>
                <th>${t("pcsLabel")}</th>
                <th>${t("runningTotal")}</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </section>
      `;
    })
    .join("");

  return `
    <!doctype html>
    <html lang="${language === "bn" ? "bn" : "en"}">
      <head>
        <title>${t("poultrySaleReport")}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #172033; margin: 32px; }
          h1 { margin: 0 0 4px; font-size: 28px; }
          p { margin: 4px 0; color: #475569; }
          .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 24px 0; }
          .box { border: 1px solid #d8dee9; border-radius: 8px; padding: 14px; }
          .label { color: #64748b; font-size: 12px; text-transform: uppercase; }
          .value { font-size: 22px; font-weight: 700; margin-top: 6px; }
          .batch-set { border: 1px solid #d8dee9; border-radius: 8px; margin-top: 18px; overflow: hidden; page-break-inside: avoid; }
          .set-head { align-items: center; background: #f8fafc; border-bottom: 1px solid #d8dee9; display: flex; justify-content: space-between; gap: 16px; padding: 12px; }
          .set-head h2 { font-size: 18px; margin: 0 0 4px; }
          .set-head p { margin: 0; }
          .set-summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; min-width: 360px; }
          .set-summary div { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px; }
          .set-summary span { color: #64748b; display: block; font-size: 11px; text-transform: uppercase; }
          .set-summary strong { display: block; font-size: 14px; margin-top: 3px; }
          table { width: 100%; border-collapse: collapse; margin-top: 18px; }
          .batch-set table { margin-top: 0; }
          th, td { border-bottom: 1px solid #e2e8f0; padding: 10px; text-align: left; }
          th { background: #f1f5f9; font-size: 12px; text-transform: uppercase; }
          @media print { body { margin: 18mm; } }
        </style>
      </head>
      <body>
        <h1>${t("poultrySaleReport")}</h1>
        <p>${session.flockName || t("liveSellingSession")} | ${t("buyer")}: ${session.buyerName || t("notSet")}</p>
        <p>${t("generated")}: ${formatDateTime(new Date().toISOString())}</p>
        <div class="grid">
          <div class="box"><div class="label">${t("totalSoldReport")}</div><div class="value">${summary.totalPcs} ${pcs}</div></div>
          <div class="box"><div class="label">${t("weighedPcs")}</div><div class="value">${summary.batchTotalPcs} ${pcs}</div></div>
          <div class="box"><div class="label">${t("rejectedPcs")}</div><div class="value">${summary.rejectedPcs} ${pcs}</div></div>
          <div class="box"><div class="label">${t("batchWeight")}</div><div class="value">${formatKg(summary.batchTotalWeight, kg)}</div></div>
          <div class="box"><div class="label">${t("rejectedWeight")}</div><div class="value">${formatKg(summary.finalDeductionWeight, kg)}</div></div>
          <div class="box"><div class="label">${t("finalNetWeight")}</div><div class="value">${formatKg(summary.totalWeight, kg)}</div></div>
          <div class="box"><div class="label">${t("average")}</div><div class="value">${formatAverage(summary.averageWeight, kg)}</div></div>
          <div class="box"><div class="label">${t("remaining")}</div><div class="value">${summary.remainingChickens !== null ? `${summary.remainingChickens} ${pcs}` : "—"}</div></div>
          <div class="box"><div class="label">${t("pricePerKgReport")}</div><div class="value">${formatMoney(summary.pricePerKg, t("currency"))}</div></div>
          <div class="box"><div class="label">${t("totalAmount")}</div><div class="value">${formatMoney(summary.totalAmount, t("currency"))}</div></div>
        </div>
        ${batchTables || `<table><tbody><tr><td>${t("noBatches")}</td></tr></tbody></table>`}
      </body>
    </html>
  `;
}
