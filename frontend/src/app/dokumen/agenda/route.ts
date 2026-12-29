import { calendarEntries } from "../../agenda/dates";
import { period } from "../../agenda/export";
import { events } from "@/data/office";
export const dynamic = "force-dynamic";
const escape = (s: string) =>
  s.replace(/([\\,;])/g, "\\$1").replace(/\r\n?|\n/g, "\\n");
function fold(line: string) {
  let result = "",
    length = 0;
  for (const ch of line) {
    const size = Buffer.byteLength(ch);
    if (length + size > 75) {
      result += "\r\n ";
      length = 1;
    }
    result += ch;
    length += size;
  }
  return result;
}
export async function GET() {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Lingga Bayu//Agenda//ID",
  ];
  const stamp =
    new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  for (const item of calendarEntries(await events())) {
    const [start, end] = period(item),
      format = item.time ? ":" : ";VALUE=DATE:";
    lines.push(
      "BEGIN:VEVENT",
      "UID:" + escape(item.id) + "@linggabayu",
      "DTSTAMP:" + stamp,
      "DTSTART" + format + start,
      "DTEND" + format + end,
      "SUMMARY:" + escape(item.title),
      "LOCATION:" + escape(item.place || ""),
      "DESCRIPTION:" + escape(item.note || ""),
      "END:VEVENT",
    );
  }
  return new Response([...lines, "END:VCALENDAR", ""].map(fold).join("\r\n"), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": "attachment; filename=agenda.ics",
    },
  });
}
