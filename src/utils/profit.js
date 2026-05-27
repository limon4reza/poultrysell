import { roundWeight, toNumber } from "./calculations";

export const DEFAULT_PROFIT_INPUTS = {
  totalWeight: "",
  sellPrice: "",
  companyPrice: "",
  chickBuyPrice: "",
  chickPcs: "",
  feedBagPrice: "",
  feedBagPcs: "",
  medicineCost: "",
  electricityOtherCost: "",
};

function positiveNumber(value) {
  return Math.max(toNumber(value), 0);
}

export function calculateProfit(summary, inputs = DEFAULT_PROFIT_INPUTS) {
  const hasManualWeight = inputs.totalWeight !== undefined && inputs.totalWeight !== null && inputs.totalWeight !== "";
  const totalWeight = positiveNumber(hasManualWeight ? inputs.totalWeight : summary?.totalWeight);
  const sellPrice = positiveNumber(inputs.sellPrice);
  const companyPrice = positiveNumber(inputs.companyPrice);
  const adjustedSellPrice = roundWeight(sellPrice - (sellPrice - companyPrice) / 2);
  const grossIncome = roundWeight(totalWeight * adjustedSellPrice);
  const chickPcs = Math.trunc(positiveNumber(inputs.chickPcs));
  const chickCost = roundWeight(positiveNumber(inputs.chickBuyPrice) * chickPcs);
  const feedCost = roundWeight(positiveNumber(inputs.feedBagPrice) * positiveNumber(inputs.feedBagPcs));
  const medicineCost = roundWeight(positiveNumber(inputs.medicineCost));
  const electricityOtherCost = roundWeight(positiveNumber(inputs.electricityOtherCost));
  const totalCost = roundWeight(chickCost + feedCost + medicineCost + electricityOtherCost);
  const profit = roundWeight(grossIncome - totalCost);

  return {
    totalWeight,
    adjustedSellPrice,
    grossIncome,
    chickCost,
    feedCost,
    medicineCost,
    electricityOtherCost,
    totalCost,
    profit,
  };
}
