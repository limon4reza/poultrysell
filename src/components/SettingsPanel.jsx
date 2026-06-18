import { MOCK_BATCHES, MOCK_SESSION } from "../data/mockData";
import { DEFAULT_BATCH_PCS, MAX_BATCH_PCS } from "../utils/calculations";
import { sanitizeDecimalInput, sanitizeIntegerInput } from "../utils/inputSanitizers";
import { DEFAULT_SCALE_ENDPOINT } from "../utils/smartScale";
import { Icon } from "./Icons";

export function SettingsPanel({ session, onSessionChange, syncSettings, onSyncSettingsChange, onLoadDemo, onClearSession, t }) {
  function updateField(field, value) {
    onSessionChange((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateSyncField(field, value) {
    onSyncSettingsChange((current) => ({
      ...(current || {}),
      [field]: value,
    }));
  }

  function updateDefaultBatchPcs(value) {
    const sanitized = sanitizeIntegerInput(value);
    updateField("defaultBatchPcs", sanitized ? String(Math.min(Number(sanitized), MAX_BATCH_PCS)) : "");
  }

  return (
    <section className="surface p-4 sm:p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase text-farm-sky dark:text-blue-300">{t("saleSetup")}</p>
          <h2 className="text-xl font-black text-slate-950 dark:text-white">{t("priceStockBuyer")}</h2>
        </div>
        <span className="inline-flex items-center gap-2 rounded-md bg-green-50 px-3 py-2 text-sm font-bold text-farm-leaf dark:bg-green-950/40 dark:text-green-200">
          <Icon name="signal" className="h-4 w-4" />
          {t("offlineSaved")}
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="field-label">{t("flockOrShed")}</span>
          <input
            className="field-input mt-2"
            value={session.flockName}
            onChange={(event) => updateField("flockName", event.target.value)}
            placeholder={t("flockPlaceholder")}
          />
        </label>

        <label className="block">
          <span className="field-label">{t("buyerInformation")}</span>
          <input
            className="field-input mt-2"
            value={session.buyerName}
            onChange={(event) => updateField("buyerName", event.target.value)}
            placeholder={t("buyerPlaceholder")}
          />
        </label>

        <label className="block">
          <span className="field-label">{t("defaultPcsPerWeight")}</span>
          <input
            className="field-input mt-2"
            type="text"
            inputMode="numeric"
            value={session.defaultBatchPcs ?? DEFAULT_BATCH_PCS}
            onChange={(event) => updateDefaultBatchPcs(event.target.value)}
          />
        </label>

        <label className="block">
          <span className="field-label">{t("currentPricePerKg")}</span>
          <input
            className="field-input mt-2"
            type="text"
            inputMode="decimal"
            value={session.pricePerKg ?? ""}
            onChange={(event) => updateField("pricePerKg", sanitizeDecimalInput(event.target.value))}
          />
        </label>

        <label className="block">
          <span className="field-label">{t("rejectedPoultryWeight")}</span>
          <input
            className="field-input mt-2"
            type="text"
            inputMode="decimal"
            value={session.finalDeductionWeight ?? ""}
            onChange={(event) => updateField("finalDeductionWeight", sanitizeDecimalInput(event.target.value))}
          />
        </label>

        <label className="block">
          <span className="field-label">{t("rejectedPoultryPcs")}</span>
          <input
            className="field-input mt-2"
            type="text"
            inputMode="numeric"
            value={session.rejectedPcs ?? 0}
            onChange={(event) => updateField("rejectedPcs", Number(sanitizeIntegerInput(event.target.value)))}
          />
        </label>
      </div>

      <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 dark:border-slate-800 sm:grid-cols-2">
        <label className="inline-flex min-h-12 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
          <input
            type="checkbox"
            checked={Boolean(session.smartScaleMode)}
            onChange={(event) => updateField("smartScaleMode", event.target.checked)}
            className="h-5 w-5 accent-farm-leaf"
          />
          {t("smartScaleMode")}
        </label>

        <label className="inline-flex min-h-12 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
          <input
            type="checkbox"
            checked={Boolean(session.autoScaleRead)}
            onChange={(event) => updateField("autoScaleRead", event.target.checked)}
            className="h-5 w-5 accent-farm-leaf"
          />
          {t("autoScaleRead")}
        </label>

        <label className="block sm:col-span-2">
          <span className="field-label">{t("scaleEndpoint")}</span>
          <input
            className="field-input mt-2 text-sm"
            value={session.scaleEndpoint || DEFAULT_SCALE_ENDPOINT}
            onChange={(event) => updateField("scaleEndpoint", event.target.value)}
          />
        </label>
      </div>

      <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 dark:border-slate-800">
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
          <Icon name="cloud" className="h-4 w-4 text-farm-leaf" />
          {t("firebaseCloudSync")}
        </div>

        <label className="inline-flex min-h-12 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
          <input
            type="checkbox"
            checked={Boolean(syncSettings.autoSync)}
            onChange={(event) => updateSyncField("autoSync", event.target.checked)}
            className="h-5 w-5 accent-farm-leaf"
          />
          {t("autoOnlineSync")}
        </label>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            className="secondary-button"
            onClick={() => onLoadDemo(MOCK_SESSION, MOCK_BATCHES)}
          >
            <Icon name="check" />
            {t("loadDemo")}
          </button>
          <button type="button" className="danger-button" onClick={onClearSession}>
            <Icon name="rotate" />
            {t("newSale")}
          </button>
        </div>
      </div>
    </section>
  );
}
