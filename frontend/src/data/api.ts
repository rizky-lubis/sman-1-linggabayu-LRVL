import { updateTag } from "next/cache";
import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import type { Media } from "./media";
import type { Post } from "./news";
import type { Profile } from "./profile";
import type { EventItem } from "./office";
import type { Account, Role } from "./access";

type Site = {
  profile: Partial<Profile>;
  media: Media;
  posts: Post[];
  agenda: EventItem[];
  hasAccounts: boolean;
  services: Pick<
    import("./services").Portal,
    "open" | "docs" | "panorama" | "translations"
  >;
};
type Dashboard = {
  user: { name: string; role: Role };
  posts: Post[];
  accounts?: Account[];
  backups?: string[];
  traffic: Record<string, { views: number; unique: number }>;
};
const cookie = "linggabayu_api_session";
export async function request(path: string, data?: FormData, auth = false) {
  const url = process.env.SCHOOL_API_URL,
    secret = process.env.SCHOOL_BRIDGE;
  if (!url || !secret) throw Error("Konfigurasi API Laravel belum lengkap");
  const headers: Record<string, string> = {
    "X-Bridge": secret,
    Accept: "application/json",
  };
  if (auth)
    headers.Authorization =
      "Bearer " + ((await cookies()).get(cookie)?.value || "");
  const body = data ? new FormData() : undefined;
  data?.forEach((v, k) => {
    if (!k.startsWith("$ACTION") && (typeof v === "string" || v.size))
      body?.set(k, v);
  });
  return fetch(url + "/" + path, {
    headers,
    method: data ? "POST" : "GET",
    body,
    ...(!auth && !data && path === "school"
      ? { next: { revalidate: 5, tags: ["public-school"] } }
      : { cache: "no-store" as const }),
    redirect: "error",
    signal: AbortSignal.timeout(60000),
  });
}
export const publicSite = cache(async (): Promise<Site> => {
  const res = await request("school");
  if (!res.ok) throw Error("API sekolah " + res.status);
  return res.json();
});
export const dashboard = cache(async (): Promise<Dashboard | null> => {
  if (!(await cookies()).has(cookie)) return null;
  const res = await request("dashboard", undefined, true);
  if (res.status === 401) return null;
  if (!res.ok) throw Error("API admin " + res.status);
  return res.json();
});
export async function manage(
  resource: string,
  data: FormData,
): Promise<string> {
  const res = await request("manage/" + resource, data, true);
  if (!res.ok) throw Error("API admin " + res.status);
  updateTag("public-school");
  return (await res.json()).status;
}
async function setSession(token: string) {
  (await cookies()).set(cookie, token, {
    httpOnly: true,
    path: "/admin",
    secure:
      process.env.NODE_ENV === "production" && process.env.SCHOOL_LOCAL !== "1",
    sameSite: "lax",
    maxAge: token ? 3600 : 0,
  });
}
export async function authenticate(data: FormData) {
  const res = await request("login", data);
  if (!res.ok) return false;
  await setSession((await res.json()).token);
  return true;
}
export async function endSession() {
  try {
    await request("logout", new FormData(), true);
  } finally {
    await setSession("");
  }
}
