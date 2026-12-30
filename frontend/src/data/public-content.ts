import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { profile as originalProfile } from "./profile";
import { publishedPosts as originalPosts } from "./news";
import {
  media as originalMedia,
  facilities as originalFacilities,
  clubs as originalClubs,
  achievements as originalAchievements,
  staffList as originalStaff,
} from "./media";
import { events as originalEvents } from "./office";
import { services } from "./services";
import defaults from "./content-en.json";
export { dateLabel, type Post } from "./news";
export { today } from "./office";
export type { Member, Achievement } from "./media";
export function textId(text: string) {
  return createHash("sha256")
    .update(text.replace(/\r\n/g, "\n").trim())
    .digest("hex");
}
const builtIn: Record<string, string> = defaults;
const translator = cache(async () => {
  if ((await cookies()).get("school-lang")?.value !== "en")
    return (s: string) => s;
  const { translations = {} } = await services();
  return (s: string) => {
    const id = textId(s);
    return translations[id] || builtIn[id] || s;
  };
});
const fields = new Set([
  "description",
  "welcome",
  "history",
  "visi",
  "misi",
  "motto",
  "title",
  "body",
  "advisor",
  "schedule",
  "position",
  "subject",
  "competition",
  "rank",
  "level",
  "place",
  "note",
  "akreditasi",
  "naungan",
]);
function visit<T extends object>(
  row: T,
  t: (s: string) => string,
  includeName = false,
): T {
  return Object.fromEntries(
    Object.entries(row).map(([k, v]) => [
      k,
      typeof v === "string" &&
      v &&
      (fields.has(k) || (includeName && k === "name"))
        ? t(v)
        : v,
    ]),
  ) as T;
}
export async function profile() {
  return visit(await originalProfile(), await translator());
}
export async function media() {
  const m = await originalMedia(),
    t = await translator();
  return { ...m, photos: m.photos.map((p) => visit(p, t)) };
}
function translated<T extends object>(
  load: () => Promise<T[]>,
  includeName = false,
) {
  return async () => {
    const [rows, t] = await Promise.all([load(), translator()]);
    return rows.map((r) => visit(r, t, includeName));
  };
}
export const publishedPosts = translated(originalPosts);
export const events = translated(originalEvents);
export const facilities = translated(originalFacilities, true);
export const clubs = translated(originalClubs, true);
export const achievements = translated(originalAchievements);
export const staffList = translated(originalStaff);
export async function sources() {
  const values = new Map<string, string>();
  const add = (v: string) => {
    values.set(textId(v), v);
    return v;
  };
  visit(await originalProfile(), add);
  for (const row of [
    ...(await originalEvents()),
    ...(await originalPosts()),
    ...(await originalMedia()).photos,
    ...(await originalStaff()),
    ...(await originalAchievements()),
  ])
    visit(row, add);
  for (const row of [
    ...(await originalFacilities()),
    ...(await originalClubs()),
  ])
    visit(row, add, true);
  return [...values].map(([id, source]) => ({
    id,
    source,
    defaultText: builtIn[id] || "",
  }));
}
