import type { CalendarEntry } from "./dates";
function stamp(ms: number) {
  return new Date(ms).toISOString().replace(/[-:]/g, "").replace(".000Z", "Z");
}
export function period(item: CalendarEntry) {
  if (item.time) {
    const ms = Date.parse(item.date + "T" + item.time + ":00+07:00");
    return [stamp(ms), stamp(ms + 3600000)];
  }
  return [
    item.date.replaceAll("-", ""),
    stamp(Date.parse(item.end) + 86400000).slice(0, 8),
  ];
}
export function calendarUrl(item: CalendarEntry) {
  return (
    "https://calendar.google.com/calendar/render?" +
    new URLSearchParams({
      action: "TEMPLATE",
      text: item.title,
      dates: period(item).join("/"),
      location: item.place || "",
      details: item.note || "",
      ctz: "Asia/Jakarta",
    })
  );
}
