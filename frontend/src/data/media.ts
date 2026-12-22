import "server-only";
import type { Photo } from "./photos";
import { request, publicSite, manage } from "./api";
export type Media = {
  staff?: Member[];
  facilities?: Facility[];
  clubs?: Club[];
  achievements?: Achievement[];
  portrait?: string;
  about?: string;
  logo?: string;
  hero?: string;
  photos: Photo[];
};
export type Member = {
  id: string;
  version: string;
  group: "Guru" | "Tenaga Kependidikan";
  name: string;
  position: string;
  subject: string;
  image?: string;
};

type Facility = {
  id: string;
  version: string;
  name: string;
  description: string;
  image: string;
};

type Club = Facility & { advisor: string; schedule: string };
export type Achievement = Pick<Facility, "id" | "version" | "image"> & {
  student: string;
  competition: string;
  rank: string;
  level: string;
  date: string;
};
export async function media() {
  return (await publicSite()).media;
}
export async function readPhoto(name: string) {
  if (!/^[a-f0-9-]{36}(-sm)?\.webp$/.test(name)) return null;
  const res = await request("media/" + name);
  return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
}
export async function staffList() {
  return ((await media()).staff ?? []).sort((a, b) =>
    a.name.localeCompare(b.name, "id", { sensitivity: "base" }),
  );
}
export async function facilities() {
  return ((await media()).facilities ?? []).sort((a, b) =>
    a.name.localeCompare(b.name, "id", { numeric: true, sensitivity: "base" }),
  );
}
export async function clubs() {
  return ((await media()).clubs ?? []).sort((a, b) =>
    a.name.localeCompare(b.name, "id", { numeric: true, sensitivity: "base" }),
  );
}
export async function achievements() {
  return ((await media()).achievements ?? []).sort(
    (a, b) =>
      b.date.localeCompare(a.date) || a.student.localeCompare(b.student, "id"),
  );
}
export const changeMedia = (data: FormData) => manage("media", data);
export const changeClub = (data: FormData) => manage("clubs", data);
export const changeFacility = (data: FormData) => manage("facilities", data);
export const changeAchievement = (data: FormData) =>
  manage("achievements", data);
export const changeStaff = (data: FormData) => manage("staff", data);
