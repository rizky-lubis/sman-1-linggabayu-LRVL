import "server-only";
import { dashboard, request } from "./api";
import { today } from "./office";
export async function count(id: string) {
  const d = new FormData();
  d.set("id", id);
  const res = await request("visit", d);
  if (!res.ok) throw Error("API statistik");
}
export async function series() {
  const days = (await dashboard())?.traffic ?? {},
    date = today();
  return Array.from({ length: 30 }, (_, i) => {
    const day = new Date(Date.parse(date) - (29 - i) * 86400000)
      .toISOString()
      .slice(0, 10);
    return { day, ...(days[day] ?? { views: 0, unique: 0 }) };
  });
}
