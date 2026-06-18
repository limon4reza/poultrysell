import { useRef } from "react";
import { getScaleWeight, isSameWeight, roundWeight, toNumber } from "../utils/calculations";
import { formatKg } from "../utils/formatters";
import { sanitizeDecimalInput, sanitizeIntegerInput } from "../utils/inputSanitizers";
import { Icon } from "./Icons";

export function BatchEntry({
  weightInput,
  pcsInput,
  onWeightInput,
  onPcsInput,
  onSubmit,
  onResetScale,
  onRemoveLast,
  cooldown,
  batches,
  remainingChickens,
  defaultBatchPcs,
  maxBatchPcs,
  t,
}) {
  const weightInputRef = useRef(null);

  const handleSubmitInternal = (event) => {
    onSubmit(event);
    // Focus the weight input immediately so the virtual keyboard stays open on mobile
    if (weightInputRef.current) {
      weightInputRef.current.focus();
    }
  };

  const handleResetScaleInternal = () => {
    onResetScale();
    if (weightInputRef.current) {
      weightInputRef.current.focus();
    }
  };

  const handleRemoveLastInternal = () => {
    onRemoveLast();
    if (weightInputRef.current) {
      weightInputRef.current.focus();
    }
  };

  const kg = t("kg");
  const parsedWeight = roundWeight(weightInput);
  const pcs = Math.trunc(toNumber(pcsInput));
  const previousBatch = batches.at(-1);
  const duplicateWeight = Boolean(
    weightInput && previousBatch && isSameWeight(parsedWeight, getScaleWeight(previousBatch))
  );
  const validPcs = pcs >= 1 && pcs <= maxBatchPcs;
  const hasEnoughStock = validPcs && (remainingChickens === null || remainingChickens >= pcs);
  const canSubmit = Number(weightInput) > 0 && validPcs && cooldown === 0 && hasEnoughStock;
  const isCustomPcs = validPcs && pcs !== defaultBatchPcs;

  return (
    <section className="surface p-3 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase text-farm-leaf dark:text-green-300 sm:text-sm">{t("batchEntry")}</p>
          <h2 className="text-lg font-black text-slate-950 dark:text-white sm:text-xl">{t("currentScaleWeight")}</h2>
        </div>
        <div className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:gap-2 sm:px-3 sm:py-2 sm:text-sm">
          <Icon name="scale" className="h-4 w-4" />
          {t("defaultPcsBadge", { pcs: defaultBatchPcs })}
        </div>
      </div>

      <form className="mt-3 grid gap-3 lg:grid-cols-[1fr_auto]" onSubmit={handleSubmitInternal}>
        <div className="grid gap-3">
          <div className="grid grid-cols-[minmax(0,1fr)_5.5rem] gap-3 md:grid-cols-[minmax(0,1fr)_8rem]">
            <div>
              <label htmlFor="batchWeight" className="field-label">
                {t("scaleWeight")}
              </label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  id="batchWeight"
                  ref={weightInputRef}
                  type="text"
                  inputMode="decimal"
                  value={weightInput}
                  onChange={(event) => onWeightInput(sanitizeDecimalInput(event.target.value))}
                  className={`field-input h-14 text-2xl placeholder:text-sm placeholder:font-semibold sm:text-2xl sm:placeholder:text-base ${duplicateWeight ? "border-amber-400 bg-amber-50 focus:border-amber-500 focus:ring-amber-100 dark:bg-amber-950/30 dark:focus:ring-amber-950" : ""}`}
                  placeholder={t("exampleWeight")}
                  autoComplete="off"
                />
                <span className="grid h-14 shrink-0 place-items-center rounded-md bg-slate-100 px-2 text-base font-black text-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:px-3 sm:text-lg">
                  {kg}
                </span>
              </div>
            </div>

            <label className="block">
              <span className="field-label">{t("pcsLabel")}</span>
              <input
                type="text"
                inputMode="numeric"
                value={pcsInput}
                onChange={(event) => onPcsInput(sanitizeIntegerInput(event.target.value))}
                className={`field-input mt-2 h-14 text-center text-2xl ${!validPcs ? "border-red-400 focus:border-red-500 focus:ring-red-100 dark:focus:ring-red-950" : ""}`}
              />
            </label>
          </div>

          <div className="min-h-7">
            {!validPcs ? (
              <p className="flex items-center gap-2 rounded-lg bg-red-50 p-2 text-xs font-bold text-red-700 dark:bg-red-950/40 dark:text-red-200 sm:text-sm">
                <Icon name="alert" className="h-4 w-4" />
                {t("invalidPcs", { max: maxBatchPcs })}
              </p>
            ) : duplicateWeight ? (
              <p className="flex items-center gap-2 rounded-lg bg-amber-50 p-2 text-xs font-black text-amber-800 dark:bg-amber-950/40 dark:text-amber-100 sm:text-sm">
                <Icon name="alert" className="h-4 w-4" />
                {t("sameWeightWarning")}
              </p>
            ) : !hasEnoughStock ? (
              <p className="flex items-center gap-2 rounded-lg bg-red-50 p-2 text-xs font-bold text-red-700 dark:bg-red-950/40 dark:text-red-200 sm:text-sm">
                <Icon name="alert" className="h-4 w-4" />
                {t("onlyRemain", { remaining: remainingChickens })}
              </p>
            ) : (
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 sm:text-sm">
                {t("nextSaveAdds", {
                  weight: formatKg(Math.max(parsedWeight, 0), kg),
                  pcs: pcs || 0,
                  suffix: isCustomPcs ? t("customPcsSuffix") : ".",
                })}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-3 lg:w-80 lg:grid-cols-1">
          <button type="submit" className="primary-button min-h-12 text-base sm:min-h-14" disabled={!canSubmit}>
            <Icon name="plus" />
            {cooldown > 0 ? t("waitSeconds", { seconds: cooldown }) : t("addBatch")}
          </button>
          <button type="button" className="secondary-button min-h-12 sm:min-h-14" onClick={handleResetScaleInternal}>
            <Icon name="rotate" />
            {t("resetScale")}
          </button>
          <button type="button" className="danger-button min-h-12 sm:min-h-14" onClick={handleRemoveLastInternal} disabled={batches.length === 0}>
            <Icon name="undo" />
            {t("removeLast")}
          </button>
        </div>
      </form>
    </section>
  );
}
