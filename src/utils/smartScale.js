import { roundWeight } from "./calculations";

export const DEFAULT_SCALE_ENDPOINT = "http://192.168.4.1/weight";

function findWeightValue(data) {
  if (typeof data === "number") return data;
  if (typeof data === "string") {
    const match = data.match(/-?\d+(\.\d+)?/);
    return match ? Number(match[0]) : Number.NaN;
  }

  if (!data || typeof data !== "object") return Number.NaN;

  const keys = ["weight", "kg", "value", "stableWeight", "netWeight"];
  for (const key of keys) {
    if (data[key] !== undefined) return Number(data[key]);
  }

  return Number.NaN;
}

export async function readSmartScale(endpoint) {
  const url = String(endpoint || DEFAULT_SCALE_ENDPOINT).trim();
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 3500);

  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const text = await response.text();
    let payload = text;

    try {
      payload = JSON.parse(text);
    } catch {
      // Plain text weights such as "18.750" are supported.
    }

    const weight = roundWeight(findWeightValue(payload));

    if (!Number.isFinite(weight) || weight <= 0) {
      throw new Error("Invalid weight");
    }

    return { ok: true, weight, endpoint: url, raw: payload };
  } finally {
    window.clearTimeout(timeout);
  }
}
