import "server-only";
import { publicSite, manage } from "./api";
export function today() {
  return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
}
export type EventItem = {
  id: string;
  version: string;
  title: string;
  date: string;
  time: string;
  place: string;
  note: string;
};
export async function events() {
  return (await publicSite()).agenda.sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time),
  );
}
export const changeEvent = (d: FormData) => manage("agenda", d);
