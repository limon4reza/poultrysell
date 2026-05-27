export function formatKg(value, unit = "kg") {
  return `${Number(value || 0).toFixed(2)} ${unit}`;
}

export function formatAverage(value, unit = "kg") {
  return `${Number(value || 0).toFixed(3)} ${unit}`;
}

export function formatMoney(value, currency = "BDT") {
  return `${currency} ${Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatTime(value) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(value));
}

export function formatDateTime(value) {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}
