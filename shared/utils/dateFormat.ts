export function formatProviderTimestamp(raw: unknown): string {
  const str = String(raw || "").trim();
  if (!str) return "";

  if (/^\d{4}-\d{2}-\d{2}T/.test(str)) {
    const parsedDate = new Date(str);
    if (!Number.isNaN(parsedDate.getTime())) {
      const dStr = parsedDate.toLocaleDateString("uk-UA", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Europe/Kyiv",
      });
      const tStr = parsedDate.toLocaleTimeString("uk-UA", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Europe/Kyiv",
      });
      return `${dStr} ${tStr}`;
    }
  }

  return str;
}

export function formatProviderUpdateStamp(
  updatedAt?: string | null,
  dateLabel?: string | null,
  referenceDate: Date = new Date(),
): string {
  const raw = (updatedAt || "").trim();
  if (!raw) return "";

  const fullMatch = raw.match(/\b\d{2}\.\d{2}\.\d{4}\s+\d{1,2}:\d{2}\b/);
  if (fullMatch) return fullMatch[0];

  const timeMatch = raw.match(/\b\d{1,2}:\d{2}\b/);
  const timeStr = timeMatch ? timeMatch[0] : raw;

  const year = referenceDate.toLocaleDateString("uk-UA", {
    year: "numeric",
    timeZone: "Europe/Kyiv",
  });

  const label = (dateLabel || "").trim();
  const fullDateMatch = label.match(/\b\d{2}\.\d{2}\.\d{4}\b/);
  const shortDateMatch = label.match(/\b\d{2}\.\d{2}\b/);

  const dateStr = fullDateMatch
    ? fullDateMatch[0]
    : shortDateMatch
      ? `${shortDateMatch[0]}.${year}`
      : "";

  return dateStr ? `${dateStr} ${timeStr}` : timeStr;
}

export function getTodayShortKyiv(referenceDate: Date = new Date()): string {
  return referenceDate.toLocaleDateString("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "Europe/Kyiv",
  });
}

export function isScheduleDateOutdated(
  dateLabel?: string | null,
  referenceDate: Date = new Date(),
): boolean {
  const label = (dateLabel || "").trim();
  if (!label) return false;

  const shortMatch = label.match(/\b(\d{2}\.\d{2})(?:\.\d{4})?\b/);
  if (!shortMatch) return false;

  return shortMatch[1] !== getTodayShortKyiv(referenceDate);
}
