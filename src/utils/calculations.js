export const DEFAULT_BATCH_PCS = 10;
export const MAX_BATCH_PCS = 999;
export const BATCH_SIZE = DEFAULT_BATCH_PCS;

export function toNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function roundWeight(value) {
  return Math.round(toNumber(value) * 1000) / 1000;
}

export function buildSummary(batches, session) {
  const batchTotalPcs = batches.reduce((sum, batch) => sum + toNumber(batch.pcs), 0);
  const requestedRejectedPcs = Math.max(Math.trunc(toNumber(session.rejectedPcs || 0)), 0);
  const rejectedPcs = Math.min(requestedRejectedPcs, batchTotalPcs);
  const totalPcs = Math.max(batchTotalPcs - rejectedPcs, 0);
  const batchTotalWeight = roundWeight(batches.reduce((sum, batch) => sum + roundWeight(batch.weight), 0));
  const requestedFinalDeduction = Math.max(roundWeight(session.finalDeductionWeight || 0), 0);
  const finalDeductionWeight = Math.min(requestedFinalDeduction, batchTotalWeight);
  const totalWeight = roundWeight(Math.max(batchTotalWeight - finalDeductionWeight, 0));
  const averageWeight = totalPcs > 0 ? roundWeight(totalWeight / totalPcs) : 0;
  const totalChickensVal = toNumber(session.totalChickens);
  const isStockTracked = totalChickensVal > 0;
  const remainingChickens = isStockTracked ? Math.max(totalChickensVal - batchTotalPcs, 0) : null;
  const totalAmount = roundWeight(totalWeight * toNumber(session.pricePerKg));

  return {
    batchTotalPcs,
    totalPcs,
    rejectedPcs,
    batchTotalWeight,
    finalDeductionWeight,
    totalWeight,
    averageWeight,
    remainingChickens,
    totalAmount,
    pricePerKg: toNumber(session.pricePerKg),
  };
}

export function getNextBatchId(batches) {
  return `B${String(batches.length + 1).padStart(3, "0")}`;
}

export function normalizeBatches(batches) {
  let runningWeight = 0;
  let runningPcs = 0;

  return batches.map((batch, index) => {
    runningWeight = roundWeight(runningWeight + roundWeight(batch.weight));
    runningPcs += toNumber(batch.pcs);

    return {
      ...batch,
      id: `B${String(index + 1).padStart(3, "0")}`,
      runningTotalWeight: runningWeight,
      runningTotalPcs: runningPcs,
    };
  });
}

export function isSameWeight(a, b) {
  return Math.abs(roundWeight(a) - roundWeight(b)) < 0.001;
}

export function getScaleWeight(batch) {
  return roundWeight(batch.weight);
}
