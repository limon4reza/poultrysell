import { useMemo, useState } from "react";
import { BROILER_PERFORMANCE_STANDARD, getBroilerStandard } from "../data/broilerPerformanceStandard";
import { sanitizeDecimalInput, sanitizeIntegerInput } from "../utils/inputSanitizers";
import { formatDateTime } from "../utils/formatters";
import { Icon } from "./Icons";

const FEED_BAG_KG = 50;

function formatGram(value) {
  return `${Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })} g`;
}

function formatKg(value) {
  return `${Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} kg`;
}

function clampDay(value) {
  return Math.min(Math.max(Number(value) || 0, 0), 42);
}

function predictWeight(day, baseDay, baseWeight) {
  const baseStandard = getBroilerStandard(baseDay) || getBroilerStandard(28);
  const targetStandard = getBroilerStandard(day) || baseStandard;
  const gap = Number(baseWeight || 0) - baseStandard.bodyWeight;
  return Math.max(Math.round(targetStandard.bodyWeight + gap), 0);
}

function getFeedNeedKg(fromDay, toDay, birdCount) {
  const fromStandard = getBroilerStandard(fromDay) || getBroilerStandard(0);
  const toStandard = getBroilerStandard(toDay) || fromStandard;
  const feedPerBirdGram = Math.max((toStandard.feedIntake || 0) - (fromStandard.feedIntake || 0), 0);
  return (feedPerBirdGram * Math.max(Number(birdCount) || 0, 0)) / 1000;
}

function interpolateStandardBy(field, value) {
  const target = Number(value);
  if (!Number.isFinite(target) || target <= 0) return null;

  const rows = [...BROILER_PERFORMANCE_STANDARD]
    .filter((row) => Number.isFinite(Number(row[field])))
    .sort((a, b) => Number(a[field]) - Number(b[field]));

  if (!rows.length) return null;
  if (target <= Number(rows[0][field])) return rows[0];
  if (target >= Number(rows.at(-1)[field])) return rows.at(-1);

  const upperIndex = rows.findIndex((row) => Number(row[field]) >= target);
  const lower = rows[Math.max(upperIndex - 1, 0)];
  const upper = rows[upperIndex];
  const span = Number(upper[field]) - Number(lower[field]);
  const ratio = span === 0 ? 0 : (target - Number(lower[field])) / span;

  return {
    day: Number(lower.day) + (Number(upper.day) - Number(lower.day)) * ratio,
    bodyWeight: Number(lower.bodyWeight) + (Number(upper.bodyWeight) - Number(lower.bodyWeight)) * ratio,
    feedIntake: Number(lower.feedIntake) + (Number(upper.feedIntake) - Number(lower.feedIntake)) * ratio,
    fcr: Number(lower.fcr) + (Number(upper.fcr) - Number(lower.fcr)) * ratio,
    adg: Number(lower.adg) + (Number(upper.adg) - Number(lower.adg)) * ratio,
    cumulativeDepletion:
      Number(lower.cumulativeDepletion) + (Number(upper.cumulativeDepletion) - Number(lower.cumulativeDepletion)) * ratio,
  };
}

function formatDayValue(value) {
  return Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 1 });
}

function getStatus(diffPercent) {
  if (diffPercent >= 5) return { key: "weightAbove", tone: "blue" };
  if (diffPercent >= -3) return { key: "weightOnTrack", tone: "green" };
  if (diffPercent >= -7) return { key: "weightSlightLow", tone: "amber" };
  return { key: "weightBehind", tone: "red" };
}

function getFeedStatus(actualFeedPerBird, standardFeed) {
  if (!actualFeedPerBird || !standardFeed) return { key: "notSet", tone: "slate" };
  if (actualFeedPerBird < standardFeed * 0.93) return { key: "feedLow", tone: "blue" };
  if (actualFeedPerBird <= standardFeed * 1.05) return { key: "feedGood", tone: "green" };
  if (actualFeedPerBird <= standardFeed * 1.12) return { key: "feedHigh", tone: "amber" };
  return { key: "feedVeryHigh", tone: "red" };
}

function ResultCard({ label, value, tone = "slate" }) {
  const toneClasses = {
    green: "bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-100",
    amber: "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-100",
    red: "bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-100",
    blue: "bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-100",
    slate: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100",
  };

  return (
    <div className={`min-w-0 rounded-lg p-2.5 sm:p-3 ${toneClasses[tone] || toneClasses.slate}`}>
      <p className="break-words text-[11px] font-black uppercase leading-tight opacity-75 sm:text-xs">{label}</p>
      <p className="mt-1 break-words text-base font-black leading-snug sm:text-lg">{value}</p>
    </div>
  );
}

function MobileInput({ label, value, onChange, inputMode = "text", placeholder, className = "" }) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="block text-[12px] font-bold leading-tight text-slate-600 dark:text-slate-300">{label}</span>
      <input
        className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base font-black text-slate-950 outline-none transition placeholder:text-sm placeholder:font-semibold focus:border-farm-leaf focus:ring-4 focus:ring-green-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:ring-green-900/40"
        type="text"
        inputMode={inputMode}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </label>
  );
}

function MobileCompareRow({ title, standardLabel, standardValue, actualLabel, actualValue, diffValue, statusValue, tone = "slate" }) {
  const toneClasses = {
    green: "border-green-200 bg-green-50 text-green-800 dark:border-green-900/60 dark:bg-green-950/40 dark:text-green-100",
    amber: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100",
    red: "border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-100",
    blue: "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-100",
    slate: "border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100",
  };

  return (
    <div className={`rounded-lg border p-2.5 ${toneClasses[tone] || toneClasses.slate}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-black uppercase leading-tight opacity-75">{title}</p>
        <p className="rounded-md bg-white/70 px-2 py-1 text-[11px] font-black leading-none dark:bg-slate-950/40">{statusValue}</p>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-bold opacity-70">{standardLabel}</p>
          <p className="truncate text-sm font-black">{standardValue}</p>
        </div>
        <div className="min-w-0">
          <p className="truncate text-[11px] font-bold opacity-70">{actualLabel}</p>
          <p className="truncate text-sm font-black">{actualValue}</p>
        </div>
        <div className="min-w-0">
          <p className="truncate text-[11px] font-bold opacity-70">{diffValue.label}</p>
          <p className="truncate text-sm font-black">{diffValue.value}</p>
        </div>
      </div>
    </div>
  );
}

function MobileInfoChip({ label, value }) {
  return (
    <div className="min-w-0 rounded-lg bg-slate-100 p-2 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
      <p className="truncate text-[11px] font-bold opacity-70">{label}</p>
      <p className="truncate text-sm font-black">{value}</p>
    </div>
  );
}

export function DailyWeightTracker({ records, totalChickens, onRecordsChange, onNotice, t }) {
  const lastRecord = Array.isArray(records) ? records[0] : null;
  const [dayInput, setDayInput] = useState(String(Math.min((lastRecord?.day ?? 27) + 1, 42)));
  const [weightInput, setWeightInput] = useState("");
  const [samplePcsInput, setSamplePcsInput] = useState("10");
  const [feedUsedBagInput, setFeedUsedBagInput] = useState("");
  const [targetWeightInput, setTargetWeightInput] = useState("2000");
  const [forecastDayInput, setForecastDayInput] = useState("35");
  const [birdCountInput, setBirdCountInput] = useState(String(totalChickens || 500));
  const day = Number(dayInput);
  const actualWeight = Number(weightInput);
  const samplePcs = Number(samplePcsInput);
  const standard = getBroilerStandard(day) || getBroilerStandard(28);
  const diff = actualWeight > 0 ? Math.round(actualWeight - standard.bodyWeight) : 0;
  const diffPercent = actualWeight > 0 ? (diff / standard.bodyWeight) * 100 : 0;
  const status = getStatus(diffPercent);
  const sortedRecords = useMemo(
    () => [...(Array.isArray(records) ? records : [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [records]
  );
  const baseDay = actualWeight > 0 ? clampDay(day) : clampDay(lastRecord?.day ?? day);
  const baseWeight = actualWeight > 0 ? actualWeight : Number(lastRecord?.actualWeight || getBroilerStandard(baseDay)?.bodyWeight || standard.bodyWeight);
  const targetWeight = Math.max(Number(targetWeightInput) || 0, 0);
  const forecastDay = Math.max(clampDay(forecastDayInput), baseDay);
  const birdCount = Math.max(Number(birdCountInput) || 0, 0);
  const feedUsedBags = Math.max(Number(feedUsedBagInput) || 0, 0);
  const feedUsedKg = feedUsedBags * FEED_BAG_KG;
  const actualFeedPerBird = birdCount > 0 && feedUsedKg > 0 ? Math.round((feedUsedKg * 1000) / birdCount) : 0;
  const bodyWeightStandard = actualWeight > 0 ? interpolateStandardBy("bodyWeight", actualWeight) || standard : standard;
  const feedBasedStandard = actualFeedPerBird > 0 ? interpolateStandardBy("feedIntake", actualFeedPerBird) : null;
  const standardFeedForWeight = bodyWeightStandard?.feedIntake || standard.feedIntake;
  const feedDiff = actualFeedPerBird > 0 ? Math.round(actualFeedPerBird - standardFeedForWeight) : 0;
  const feedDiffPercent = actualFeedPerBird > 0 && standardFeedForWeight > 0 ? (feedDiff / standardFeedForWeight) * 100 : 0;
  const feedStatus = getFeedStatus(actualFeedPerBird, standardFeedForWeight);
  const actualFcr = actualWeight > 0 && actualFeedPerBird > 0 ? actualFeedPerBird / actualWeight : 0;
  const recommendedRow =
    BROILER_PERFORMANCE_STANDARD.find((row) => row.day >= baseDay && predictWeight(row.day, baseDay, baseWeight) >= targetWeight) ||
    BROILER_PERFORMANCE_STANDARD.at(-1);
  const recommendedDay = recommendedRow.day;
  const recommendedWeight = predictWeight(recommendedDay, baseDay, baseWeight);
  const predictedForecastWeight = predictWeight(forecastDay, baseDay, baseWeight);
  const feedNeedKg = getFeedNeedKg(baseDay, forecastDay, birdCount);
  const feedNeedBags = feedNeedKg / FEED_BAG_KG;
  const recommendationTone = recommendedWeight >= targetWeight ? "green" : "amber";
  const predictionRows = BROILER_PERFORMANCE_STANDARD.filter((row) => row.day >= baseDay && row.day <= Math.min(baseDay + 7, 42));
  const canSave = day >= 0 && day <= 42 && actualWeight > 0 && samplePcs > 0;

  function saveRecord() {
    if (day < 0 || day > 42) {
      onNotice("error", t("dayRangeError"));
      return;
    }

    if (!actualWeight || actualWeight <= 0) {
      onNotice("error", t("validWeightRequired"));
      return;
    }

    const nextRecord = {
      id: `W${Date.now()}`,
      createdAt: new Date().toISOString(),
      day,
      actualWeight,
      samplePcs,
      birdCount,
      feedUsedBags,
      feedUsedKg,
      actualFeedPerBird,
      feedDifference: feedDiff,
      feedDifferencePercent: Math.round(feedDiffPercent * 10) / 10,
      feedStatusKey: feedStatus.key,
      actualFcr: Math.round(actualFcr * 1000) / 1000,
      standardFeedIntake: Math.round(standardFeedForWeight),
      standardFeedDay: Math.round((bodyWeightStandard?.day || day) * 10) / 10,
      feedBasedWeight: feedBasedStandard ? Math.round(feedBasedStandard.bodyWeight) : 0,
      feedBasedDay: feedBasedStandard ? Math.round(feedBasedStandard.day * 10) / 10 : 0,
      standardFcr: bodyWeightStandard?.fcr || standard.fcr,
      standardWeight: standard.bodyWeight,
      difference: diff,
      differencePercent: Math.round(diffPercent * 10) / 10,
      statusKey: status.key,
    };

    onRecordsChange((current) => [nextRecord, ...(Array.isArray(current) ? current : [])]);
    setWeightInput("");
    setFeedUsedBagInput("");
    setDayInput(String(Math.min(day + 1, 42)));
    onNotice("success", t("weightRecordSaved"));
  }

  function removeLastRecord() {
    if (!sortedRecords.length) return;
    const newestId = sortedRecords[0].id;
    onRecordsChange((current) => (Array.isArray(current) ? current.filter((record) => record.id !== newestId) : []));
    onNotice("info", t("weightRecordRemoved"));
  }

  return (
    <section className="surface p-2.5 sm:p-5">
      <div className="sm:hidden">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-black uppercase leading-tight text-farm-leaf dark:text-green-300">{t("broilerStandard")}</p>
            <h2 className="mt-0.5 text-base font-black leading-tight text-slate-950 dark:text-white">{t("dailyWeightTracker")}</h2>
          </div>
          <div className="rounded-lg bg-slate-100 px-2.5 py-2 text-right dark:bg-slate-800">
            <p className="text-[11px] font-black text-slate-500 dark:text-slate-400">{t("ageDay")}</p>
            <p className="text-lg font-black leading-none text-slate-950 dark:text-white">{day || 0}</p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <MobileInput
            label={t("ageDay")}
            inputMode="numeric"
            value={dayInput}
            onChange={(event) => setDayInput(sanitizeIntegerInput(event.target.value))}
          />
          <MobileInput
            label={t("actualAvgWeight")}
            inputMode="decimal"
            value={weightInput}
            onChange={(event) => setWeightInput(sanitizeDecimalInput(event.target.value))}
            placeholder="1450"
          />
          <MobileInput
            label={t("samplePcs")}
            inputMode="numeric"
            value={samplePcsInput}
            onChange={(event) => setSamplePcsInput(sanitizeIntegerInput(event.target.value))}
          />
          <MobileInput
            label={t("liveBirds")}
            inputMode="numeric"
            value={birdCountInput}
            onChange={(event) => setBirdCountInput(sanitizeIntegerInput(event.target.value))}
          />
          <MobileInput
            className="col-span-2"
            label={t("feedUsedTillToday")}
            inputMode="decimal"
            value={feedUsedBagInput}
            onChange={(event) => setFeedUsedBagInput(sanitizeDecimalInput(event.target.value))}
            placeholder="25"
          />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <button type="button" className="primary-button min-h-12 px-3 text-sm" onClick={saveRecord} disabled={!canSave}>
            <Icon name="plus" />
            {t("saveWeight")}
          </button>
          <button type="button" className="secondary-button min-h-12 px-3 text-sm" onClick={removeLastRecord} disabled={sortedRecords.length === 0}>
            <Icon name="undo" />
            {t("removeLastWeight")}
          </button>
        </div>

        <div className="mt-3 space-y-2">
          <MobileCompareRow
            title={t("actualWeight")}
            standardLabel={t("standardWeight")}
            standardValue={formatGram(standard.bodyWeight)}
            actualLabel={t("actualWeight")}
            actualValue={actualWeight > 0 ? formatGram(actualWeight) : "-"}
            diffValue={{
              label: t("difference"),
              value: actualWeight > 0 ? `${diff >= 0 ? "+" : ""}${formatGram(diff)}` : "-",
            }}
            statusValue={actualWeight > 0 ? t(status.key) : t("notSet")}
            tone={status.tone}
          />
          <MobileCompareRow
            title={t("actualFeedPerBird")}
            standardLabel={t("standardFeedByWeight")}
            standardValue={`${formatGram(standardFeedForWeight)} / ${t("day")} ${formatDayValue(bodyWeightStandard?.day || day)}`}
            actualLabel={t("actualFeedPerBird")}
            actualValue={actualFeedPerBird > 0 ? formatGram(actualFeedPerBird) : "-"}
            diffValue={{
              label: t("feedDifference"),
              value: actualFeedPerBird > 0 ? `${feedDiff >= 0 ? "+" : ""}${formatGram(feedDiff)}` : "-",
            }}
            statusValue={actualFeedPerBird > 0 ? t(feedStatus.key) : t("notSet")}
            tone={feedStatus.tone}
          />
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2">
          <MobileInfoChip label={t("targetFcr")} value={standard.fcr || "-"} />
          <MobileInfoChip label={t("actualFcr")} value={actualFcr > 0 ? actualFcr.toFixed(3) : "-"} />
          <MobileInfoChip label={t("targetAdg")} value={formatGram(standard.adg)} />
          <MobileInfoChip
            label={t("feedBasedWeight")}
            value={feedBasedStandard ? `${formatGram(feedBasedStandard.bodyWeight)} / ${t("day")} ${formatDayValue(feedBasedStandard.day)}` : "-"}
          />
        </div>

        <details className="mt-3 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
          <summary className="cursor-pointer px-3 py-3 text-sm font-black text-slate-950 dark:text-white">{t("sellPlanning")}</summary>
          <div className="border-t border-slate-100 p-3 dark:border-slate-800">
            <div className="grid grid-cols-2 gap-2.5">
              <MobileInput
                label={t("targetSellWeight")}
                inputMode="numeric"
                value={targetWeightInput}
                onChange={(event) => setTargetWeightInput(sanitizeIntegerInput(event.target.value))}
              />
              <MobileInput
                label={t("forecastUntilDay")}
                inputMode="numeric"
                value={forecastDayInput}
                onChange={(event) => setForecastDayInput(sanitizeIntegerInput(event.target.value))}
              />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <ResultCard label={t("predictedWeight")} value={`${t("day")} ${forecastDay}: ${formatGram(predictedForecastWeight)}`} tone="blue" />
              <ResultCard label={t("feedRequirement")} value={formatKg(feedNeedKg)} tone="amber" />
              <ResultCard label={t("feedBagsNeeded")} value={feedNeedBags.toFixed(1)} tone="slate" />
              <ResultCard label={t("recommendedSellDate")} value={`${t("day")} ${recommendedDay}`} tone={recommendationTone} />
            </div>
          </div>
        </details>

        <details className="mt-3 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
          <summary className="cursor-pointer px-3 py-3 text-sm font-black text-slate-950 dark:text-white">{t("dailyWeightHistory")}</summary>
          {sortedRecords.length === 0 ? (
            <div className="border-t border-slate-100 px-3 py-5 text-center text-sm font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
              {t("noWeightRecords")}
            </div>
          ) : (
            <div className="border-t border-slate-100 dark:border-slate-800">
              {sortedRecords.slice(0, 10).map((record) => (
                <div key={record.id} className="grid grid-cols-3 gap-2 border-b border-slate-100 px-3 py-2 text-xs font-bold text-slate-700 last:border-b-0 dark:border-slate-800 dark:text-slate-200">
                  <span>{t("day")} {record.day}</span>
                  <span>{formatGram(record.actualWeight)}</span>
                  <span className="text-right">{record.difference >= 0 ? "+" : ""}{formatGram(record.difference)}</span>
                </div>
              ))}
            </div>
          )}
        </details>
      </div>

      <div className="hidden sm:block">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase text-farm-leaf dark:text-green-300 sm:text-sm">{t("broilerStandard")}</p>
          <h2 className="mt-0.5 text-base font-black text-slate-950 dark:text-white sm:mt-1 sm:text-xl">{t("dailyWeightTracker")}</h2>
          <p className="mt-2 hidden text-sm font-semibold text-slate-500 dark:text-slate-400 sm:block">{t("dailyWeightHelp")}</p>
        </div>
        <div className="hidden rounded-lg bg-slate-100 p-3 dark:bg-slate-800 sm:block">
          <p className="text-xs font-black uppercase text-slate-500 dark:text-slate-400">{t("ageDay")}</p>
          <p className="mt-1 text-xl font-black text-slate-950 dark:text-white">{day || 0}</p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-3 lg:grid-cols-5">
        <label className="block">
          <span className="field-label">{t("ageDay")}</span>
          <input
            className="field-input mt-1.5 h-12 px-3 text-base sm:mt-2 sm:h-14 sm:px-4 sm:text-lg"
            type="text"
            inputMode="numeric"
            value={dayInput}
            onChange={(event) => setDayInput(sanitizeIntegerInput(event.target.value))}
          />
        </label>
        <label className="block">
          <span className="field-label">{t("actualAvgWeight")}</span>
          <input
            className="field-input mt-1.5 h-12 px-3 text-base placeholder:text-sm sm:mt-2 sm:h-14 sm:px-4 sm:text-lg"
            type="text"
            inputMode="decimal"
            value={weightInput}
            onChange={(event) => setWeightInput(sanitizeDecimalInput(event.target.value))}
            placeholder="1450"
          />
        </label>
        <label className="block">
          <span className="field-label">{t("samplePcs")}</span>
          <input
            className="field-input mt-1.5 h-12 px-3 text-base sm:mt-2 sm:h-14 sm:px-4 sm:text-lg"
            type="text"
            inputMode="numeric"
            value={samplePcsInput}
            onChange={(event) => setSamplePcsInput(sanitizeIntegerInput(event.target.value))}
          />
        </label>
        <label className="block">
          <span className="field-label">{t("feedUsedTillToday")}</span>
          <input
            className="field-input mt-1.5 h-12 px-3 text-base placeholder:text-sm sm:mt-2 sm:h-14 sm:px-4 sm:text-lg"
            type="text"
            inputMode="decimal"
            value={feedUsedBagInput}
            onChange={(event) => setFeedUsedBagInput(sanitizeDecimalInput(event.target.value))}
            placeholder="25"
          />
        </label>
        <label className="block">
          <span className="field-label">{t("liveBirds")}</span>
          <input
            className="field-input mt-1.5 h-12 px-3 text-base sm:mt-2 sm:h-14 sm:px-4 sm:text-lg"
            type="text"
            inputMode="numeric"
            value={birdCountInput}
            onChange={(event) => setBirdCountInput(sanitizeIntegerInput(event.target.value))}
          />
        </label>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-3">
        <button type="button" className="primary-button min-h-12 px-3 text-sm sm:min-h-14 sm:px-5 sm:text-base" onClick={saveRecord} disabled={!canSave}>
          <Icon name="plus" />
          {t("saveWeight")}
        </button>
        <button type="button" className="secondary-button min-h-12 px-3 text-sm sm:min-h-14 sm:px-5 sm:text-base" onClick={removeLastRecord} disabled={sortedRecords.length === 0}>
          <Icon name="undo" />
          {t("removeLastWeight")}
        </button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-3 lg:grid-cols-4">
        <ResultCard label={t("standardWeight")} value={formatGram(standard.bodyWeight)} tone="blue" />
        <ResultCard label={t("actualWeight")} value={actualWeight > 0 ? formatGram(actualWeight) : "-"} tone="slate" />
        <ResultCard label={t("difference")} value={actualWeight > 0 ? `${diff >= 0 ? "+" : ""}${formatGram(diff)}` : "-"} tone={status.tone} />
        <ResultCard label={t("weightStatus")} value={actualWeight > 0 ? t(status.key) : t("notSet")} tone={status.tone} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        <ResultCard
          label={t("standardFeedByWeight")}
          value={`${formatGram(standardFeedForWeight)} (${t("day")} ${formatDayValue(bodyWeightStandard?.day || day)})`}
          tone="blue"
        />
        <ResultCard label={t("actualFeedPerBird")} value={actualFeedPerBird > 0 ? formatGram(actualFeedPerBird) : "-"} tone="slate" />
        <ResultCard
          label={t("feedDifference")}
          value={actualFeedPerBird > 0 ? `${feedDiff >= 0 ? "+" : ""}${formatGram(feedDiff)} (${Math.round(feedDiffPercent * 10) / 10}%)` : "-"}
          tone={feedStatus.tone}
        />
        <ResultCard label={t("feedStatus")} value={actualFeedPerBird > 0 ? t(feedStatus.key) : t("notSet")} tone={feedStatus.tone} />
        <ResultCard
          label={t("feedBasedWeight")}
          value={feedBasedStandard ? `${formatGram(feedBasedStandard.bodyWeight)} (${t("day")} ${formatDayValue(feedBasedStandard.day)})` : "-"}
          tone="blue"
        />
        <ResultCard label={t("feedUsedTotal")} value={`${feedUsedBags.toFixed(1)} ${t("bag")}`} tone="slate" />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2.5 text-xs font-bold text-slate-700 dark:bg-slate-950 dark:text-slate-200 sm:p-3 sm:text-sm">
        <p>{t("targetAdg")}: {formatGram(standard.adg)}</p>
        <p>{t("targetFcr")}: {standard.fcr || "-"}</p>
        <p>{t("targetFeed")}: {formatGram(standard.feedIntake)}</p>
        <p>{t("actualFcr")}: {actualFcr > 0 ? actualFcr.toFixed(3) : "-"}</p>
        <p>{t("depletionStd")}: {standard.cumulativeDepletion || 0}%</p>
      </div>

      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900 sm:mt-5 sm:p-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-bold uppercase text-farm-sky dark:text-blue-300">{t("growthForecast")}</p>
          <h3 className="text-lg font-black text-slate-950 dark:text-white">{t("sellPlanning")}</h3>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <label className="block">
            <span className="field-label">{t("targetSellWeight")}</span>
            <input
              className="field-input mt-2 h-12 text-base"
              type="text"
              inputMode="numeric"
              value={targetWeightInput}
              onChange={(event) => setTargetWeightInput(sanitizeIntegerInput(event.target.value))}
            />
          </label>
          <label className="block">
            <span className="field-label">{t("forecastUntilDay")}</span>
            <input
              className="field-input mt-2 h-12 text-base"
              type="text"
              inputMode="numeric"
              value={forecastDayInput}
              onChange={(event) => setForecastDayInput(sanitizeIntegerInput(event.target.value))}
            />
          </label>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          <ResultCard label={t("predictedWeight")} value={`${t("day")} ${forecastDay}: ${formatGram(predictedForecastWeight)}`} tone="blue" />
          <ResultCard label={t("feedRequirement")} value={formatKg(feedNeedKg)} tone="amber" />
          <ResultCard label={t("feedBagsNeeded")} value={feedNeedBags.toFixed(1)} tone="slate" />
          <ResultCard label={t("recommendedSellDate")} value={`${t("day")} ${recommendedDay}`} tone={recommendationTone} />
        </div>

        <p className={`mt-3 rounded-lg p-2.5 text-sm font-black sm:p-3 ${recommendationTone === "green" ? "bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-100" : "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-100"}`}>
          {recommendedWeight >= targetWeight
            ? t("sellRecommendationReady", { day: recommendedDay, weight: formatGram(recommendedWeight) })
            : t("sellRecommendationNotReady", { weight: formatGram(recommendedWeight) })}
        </p>

        <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
          <div className="border-b border-slate-200 bg-slate-100 px-3 py-2 dark:border-slate-700 dark:bg-slate-800">
            <p className="font-black text-slate-950 dark:text-white">{t("automaticWeightPrediction")}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left dark:divide-slate-800">
              <thead className="bg-white text-xs font-black uppercase text-slate-500 dark:bg-slate-900 dark:text-slate-300">
                <tr>
                  <th className="px-3 py-2">{t("ageDay")}</th>
                  <th className="px-3 py-2">{t("predictedWeight")}</th>
                  <th className="px-3 py-2">{t("standardWeight")}</th>
                  <th className="px-3 py-2">{t("targetFeed")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {predictionRows.map((row) => (
                  <tr key={row.day} className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    <td className="whitespace-nowrap px-3 py-3">{row.day}</td>
                    <td className="whitespace-nowrap px-3 py-3">{formatGram(predictWeight(row.day, baseDay, baseWeight))}</td>
                    <td className="whitespace-nowrap px-3 py-3">{formatGram(row.bodyWeight)}</td>
                    <td className="whitespace-nowrap px-3 py-3">{formatGram(row.feedIntake)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
        <div className="border-b border-slate-200 bg-slate-100 px-3 py-2 dark:border-slate-700 dark:bg-slate-800">
          <p className="font-black text-slate-950 dark:text-white">{t("dailyWeightHistory")}</p>
        </div>
        {sortedRecords.length === 0 ? (
          <div className="px-3 py-6 text-center text-sm font-semibold text-slate-500 dark:text-slate-400">
            {t("noWeightRecords")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left dark:divide-slate-800">
              <thead className="bg-white text-xs font-black uppercase text-slate-500 dark:bg-slate-900 dark:text-slate-300">
                <tr>
                  <th className="px-3 py-2">{t("ageDay")}</th>
                  <th className="px-3 py-2">{t("actualWeight")}</th>
                  <th className="px-3 py-2">{t("standardWeight")}</th>
                  <th className="px-3 py-2">{t("difference")}</th>
                  <th className="px-3 py-2">{t("actualFeedPerBird")}</th>
                  <th className="px-3 py-2">{t("feedDifference")}</th>
                  <th className="px-3 py-2">{t("time")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sortedRecords.slice(0, 10).map((record) => (
                  <tr key={record.id} className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    <td className="whitespace-nowrap px-3 py-3">{record.day}</td>
                    <td className="whitespace-nowrap px-3 py-3">{formatGram(record.actualWeight)}</td>
                    <td className="whitespace-nowrap px-3 py-3">{formatGram(record.standardWeight)}</td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {record.difference >= 0 ? "+" : ""}{formatGram(record.difference)} ({record.differencePercent}%)
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">{record.actualFeedPerBird ? formatGram(record.actualFeedPerBird) : "-"}</td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {record.actualFeedPerBird ? `${record.feedDifference >= 0 ? "+" : ""}${formatGram(record.feedDifference)} (${record.feedDifferencePercent}%)` : "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">{formatDateTime(record.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      </div>
    </section>
  );
}
