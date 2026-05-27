import { useEffect, useState } from "react";
import { DEFAULT_SCALE_ENDPOINT, readSmartScale } from "../utils/smartScale";
import { formatKg } from "../utils/formatters";
import { Icon } from "./Icons";

export function SmartScalePanel({ enabled, endpoint, autoRead, onWeightRead, t }) {
  const [lastWeight, setLastWeight] = useState(null);
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const scaleUrl = endpoint || DEFAULT_SCALE_ENDPOINT;

  async function readWeight({ quiet = false } = {}) {
    if (!enabled) return;

    if (!quiet) {
      setStatus("reading");
      setMessage(t("scaleReading"));
    }

    try {
      const result = await readSmartScale(scaleUrl);
      setLastWeight(result.weight);
      setStatus("connected");
      setMessage(t("scaleReadSuccess"));
      onWeightRead(String(result.weight));
    } catch {
      setStatus("error");
      setMessage(t("scaleReadFailed"));
    }
  }

  useEffect(() => {
    if (!enabled || !autoRead) return undefined;

    readWeight({ quiet: true });
    const timer = window.setInterval(() => readWeight({ quiet: true }), 2200);
    return () => window.clearInterval(timer);
  }, [enabled, autoRead, scaleUrl]);

  if (!enabled) return null;

  const tone =
    status === "connected"
      ? "border-green-200 bg-green-50 text-green-800 dark:border-green-900/70 dark:bg-green-950/40 dark:text-green-100"
      : status === "error"
        ? "border-red-200 bg-red-50 text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-100"
        : "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900/70 dark:bg-blue-950/40 dark:text-blue-100";

  return (
    <section className={`rounded-lg border p-3 ${tone}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase opacity-75">{t("smartScale")}</p>
          <p className="mt-1 text-base font-black">
            {lastWeight ? formatKg(lastWeight, t("kg")) : t("scaleWaiting")}
          </p>
          <p className="mt-1 break-all text-xs font-bold opacity-75">{message || scaleUrl}</p>
        </div>

        <button type="button" className="secondary-button min-h-12 bg-white/80 dark:bg-slate-900/80" onClick={() => readWeight()} disabled={status === "reading"}>
          <Icon name="scale" />
          {status === "reading" ? t("scaleReading") : t("readScale")}
        </button>
      </div>
    </section>
  );
}
