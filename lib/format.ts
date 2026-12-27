export function formatDateFR(
  dateStr?: string | null,
  month: "short" | "long" = "long"
): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month,
    year: "numeric",
  });
}
