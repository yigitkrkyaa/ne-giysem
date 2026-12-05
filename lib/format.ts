export const formatTemp = (n: number) => `${Math.round(n)}°`;

function utcDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

export function weekdayName(date: string): string {
  return utcDate(date).toLocaleDateString("tr-TR", { weekday: "long", timeZone: "UTC" });
}

export function shortDate(date: string): string {
  return utcDate(date).toLocaleDateString("tr-TR", { day: "numeric", month: "short", timeZone: "UTC" });
}

export function dayLabel(index: number, date: string): string {
  if (index === 0) return "Bugün";
  if (index === 1) return "Yarın";
  return weekdayName(date);
}

export function outfitTitle(index: number, date: string): string {
  if (index === 0) return "Bugünkü kombin";
  if (index === 1) return "Yarınki kombin";
  return `${weekdayName(date)} kombini`;
}

export const timeOf = (iso: string) => iso.slice(11, 16);
