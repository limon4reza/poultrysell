export function sanitizeDecimalInput(value) {
  const cleaned = String(value).replace(/[^\d.]/g, "");
  const [first = "", ...rest] = cleaned.split(".");
  return rest.length > 0 ? `${first}.${rest.join("")}` : first;
}

export function sanitizeIntegerInput(value) {
  return String(value).replace(/\D/g, "");
}
