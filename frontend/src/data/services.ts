import "server-only";
import { randomUUID } from "node:crypto";
import { session } from "./access";
export type Application = {
  id: string;
  name: string;
  origin: string;
  contact: string;
  time: string;
  reviewed: boolean;
};
type DocumentLink = { id: string; title: string; url: string };
type Entry = { time: string; actor: string; area: string; detail: string };
export type Portal = {
  open?: boolean;
  docs?: DocumentLink[];
  students?: Application[];
  log?: Entry[];
};
function apply(p: Portal, form: FormData, actor: string) {
  const f = (key: string) => String(form.get(key) ?? "").trim();
  const action = f("op"),
    id = f("id");
  const docs = (p.docs ??= []),
    students = (p.students ??= []);
  let detail = "";
  switch (action) {
    case "open":
    case "close":
      p.open = action === "open";
      detail = p.open ? "Pendaftaran dibuka" : "Pendaftaran ditutup";
      break;
    case "document": {
      const title = f("title"),
        url = f("url");
      if (
        !title ||
        title.length > 120 ||
        url.length > 1000 ||
        !URL.canParse(url) ||
        new URL(url).protocol !== "https:" ||
        docs.length >= 100
      )
        return "invalid";
      p.docs = [{ id: randomUUID(), title, url }, ...docs];
      detail = "Dokumen ditambahkan · " + title;
      break;
    }
    case "remove":
      if (!docs.some((d) => d.id === id)) return "invalid";
      detail = "Dokumen dihapus · " + docs.find((d) => d.id === id)?.title;
      p.docs = docs.filter((d) => d.id !== id);
      break;
    case "review":
    case "erase":
      if (!students.some((d) => d.id === id)) return "invalid";
      if (action === "erase") {
        if (f("confirm") !== "yes") return "invalid";
        p.students = students.filter((d) => d.id !== id);
        detail = "Data pendaftar dihapus";
      } else {
        p.students = students.map((d) =>
          d.id === id ? { ...d, reviewed: true } : d,
        );
        detail = "Pendaftaran diperiksa";
      }
      break;
    default:
      return "invalid";
  }
  record(p, actor, "Layanan", detail);
  return "saved";
}
function record(p: Portal, actor: string, area: string, detail: string) {
  p.log = [
    {
      actor,
      time: new Date().toISOString(),
      area,
      detail: detail.slice(0, 180),
    },
    ...(p.log ?? []),
  ].slice(0, 300);
}
export async function audit(area: string, status: string, data: FormData) {
  if (
    ![
      "added",
      "saved",
      "edited",
      "deleted",
      "reset",
      "restored",
      "terbit",
      "draf",
      "scheduled",
    ].includes(status)
  )
    return;
  try {
    const user = await session();
    if (!user) return;
    const label = ["title", "section", "kind", "name", "username", "slug", "id"]
      .map((k) => data.get(k))
      .find((x) => typeof x === "string" && x);
    const verbs: Record<string, string> = {
      saved: "Disimpan",
      added: "Ditambahkan",
      edited: "Diperbarui",
      deleted: "Dihapus",
      reset: "Diatur ulang",
      restored: "Dipulihkan",
      scheduled: "Dijadwalkan",
    };
    await update((p) => {
      record(
        p,
        user.name,
        area,
        (verbs[status] || status) + (label ? " · " + label : ""),
      );
      return "saved";
    });
  } catch {
    console.error("Riwayat tidak tersimpan");
  }
}
export async function changeService(form: FormData) {
  const user = await session();
  if (!user || user.role === "editor" || form.get("op") === "apply")
    return "invalid";
  return update((p) => apply(p, form, user.name));
}
export async function register(form: FormData) {
  const res = await request("apply", form);
  if (!res.ok) return "invalid";
  return (await res.json()).status as string;
}
import { request } from "./api";
async function load() {
  const res = await request("services", undefined, true);
  if (!res.ok) throw Error("Layanan tidak tersedia");
  return (await res.json()) as { state: Portal; version: string };
}
async function update(fn: (p: Portal) => string) {
  for (let i = 0; i < 4; i++) {
    const { state, version } = await load();
    const before = JSON.stringify(state),
      result = fn(state);
    if (before === JSON.stringify(state)) return result;
    const body = new FormData();
    body.set("version", version);
    body.set("state", JSON.stringify(state));
    const res = await request("services", body, true);
    if (res.ok) return result;
    if (res.status !== 409) break;
  }
  throw Error("Layanan sibuk");
}
export async function services() {
  const { open, docs } = (await load()).state;
  return { open, docs };
}
export async function adminServices() {
  const user = await session();
  if (!user || user.role === "editor") throw Error("Akses ditolak");
  return (await load()).state;
}
