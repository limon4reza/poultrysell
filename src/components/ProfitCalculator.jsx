import { sanitizeDecimalInput, sanitizeIntegerInput } from "../utils/inputSanitizers";
import { calculateProfit, DEFAULT_PROFIT_INPUTS } from "../utils/profit";
import { formatKg, formatMoney } from "../utils/formatters";
import { Icon } from "./Icons";

function Metric({ label, value, tone = "slate" }) {
  const toneClasses = {
    green: "bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-100",
    red: "bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-100",
    blue: "bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-100",
    slate: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100",
  };

  return (
    <div className={`rounded-lg p-3 ${toneClasses[tone] || toneClasses.slate}`}>
      <p className="text-xs font-black uppercase opacity-75">{label}</p>
      <p className="mt-1 text-lg font-black">{value}</p>
    </div>
  );
}

function CostInput({ label, value, onChange, inputMode = "decimal" }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <input
        className="field-input mt-2 h-12 text-base"
        type="text"
        inputMode={inputMode}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export function ProfitCalculator({ summary, profitInputs, onProfitChange, t }) {
  const inputs = { ...DEFAULT_PROFIT_INPUTS, ...profitInputs };
  const result = calculateProfit(summary, inputs);
  const currency = t("currency");
  const profitTone = result.profit >= 0 ? "green" : "red";

  function updateField(field, value, type = "decimal") {
    const cleanValue = type === "integer" ? sanitizeIntegerInput(value) : sanitizeDecimalInput(value);
    onProfitChange((current) => ({
      ...DEFAULT_PROFIT_INPUTS,
      ...current,
      [field]: cleanValue,
    }));
  }

  function useSaleData() {
    onProfitChange((current) => ({
      ...DEFAULT_PROFIT_INPUTS,
      ...current,
      sellPrice: String(summary.pricePerKg || ""),
      totalWeight: String(summary.totalWeight || ""),
      chickPcs: String(summary.totalPcs || summary.batchTotalPcs || ""),
    }));
  }

  function clearInputs() {
    onProfitChange(DEFAULT_PROFIT_INPUTS);
  }

  return (
    <section className="surface p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase text-farm-leaf dark:text-green-300">{t("profitCalculator")}</p>
          <h2 className="mt-1 text-xl font-black text-slate-950 dark:text-white">{t("profitLoss")}</h2>
          <p className="mt-2 text-sm font-semibold text-slate-500 dark:text-slate-400">{t("profitHelp")}</p>
        </div>
        <div className="rounded-lg bg-slate-100 p-3 dark:bg-slate-800">
          <p className="text-xs font-black uppercase text-slate-500 dark:text-slate-400">{t("totalWeightUsed")}</p>
          <p className="mt-1 text-xl font-black text-slate-950 dark:text-white">{formatKg(result.totalWeight, t("kg"))}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <CostInput label={t("totalWeightInput")} value={inputs.totalWeight} onChange={(value) => updateField("totalWeight", value)} />
        <CostInput label={t("sellPriceInput")} value={inputs.sellPrice} onChange={(value) => updateField("sellPrice", value)} />
        <CostInput label={t("companyPriceInput")} value={inputs.companyPrice} onChange={(value) => updateField("companyPrice", value)} />
        <CostInput label={t("chickBuyPrice")} value={inputs.chickBuyPrice} onChange={(value) => updateField("chickBuyPrice", value)} />
        <CostInput
          label={t("chickPcs")}
          value={inputs.chickPcs}
          inputMode="numeric"
          onChange={(value) => updateField("chickPcs", value, "integer")}
        />
        <CostInput label={t("feedBagPrice")} value={inputs.feedBagPrice} onChange={(value) => updateField("feedBagPrice", value)} />
        <CostInput label={t("feedBagPcs")} value={inputs.feedBagPcs} onChange={(value) => updateField("feedBagPcs", value)} />
        <CostInput label={t("medicineCost")} value={inputs.medicineCost} onChange={(value) => updateField("medicineCost", value)} />
        <CostInput
          label={t("electricityOtherCost")}
          value={inputs.electricityOtherCost}
          onChange={(value) => updateField("electricityOtherCost", value)}
        />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label={t("adjustedSellPrice")} value={formatMoney(result.adjustedSellPrice, currency)} tone="blue" />
        <Metric label={t("grossIncome")} value={formatMoney(result.grossIncome, currency)} tone="green" />
        <Metric label={t("totalCost")} value={formatMoney(result.totalCost, currency)} />
        <Metric label={t("profitLoss")} value={formatMoney(result.profit, currency)} tone={profitTone} />
      </div>

      <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs font-semibold text-slate-600 dark:bg-slate-950 dark:text-slate-300">
        {t("profitFormula")}
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <button type="button" className="secondary-button" onClick={useSaleData}>
          <Icon name="check" />
          {t("useSaleData")}
        </button>
        <button type="button" className="secondary-button" onClick={clearInputs}>
          <Icon name="rotate" />
          {t("clearCosts")}
        </button>
      </div>
    </section>
  );
}
