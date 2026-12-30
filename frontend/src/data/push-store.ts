import "server-only";
import type { PushSubscription } from "web-push";
export type State = {
  keys?: { publicKey: string; privateKey: string };
  subscriptions?: Array<PushSubscription & { en: boolean }>;
  seen?: string[];
  lockedUntil?: number;
};
import { request } from "./api";
async function load() {
  const res = await request("webpush");
  if (!res.ok) throw Error("Push storage unavailable");
  return (await res.json()) as { version: string; state: State };
}
export async function snapshot() {
  return (await load()).state;
}
export async function modify(fn: (state: State) => void) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const { version, state } = await load();
    fn(state);
    const data = new FormData();
    data.set("version", version);
    data.set("state", JSON.stringify(state));
    const res = await request("webpush", data);
    if (res.ok) return state;
    if (res.status !== 409) break;
  }
  throw Error("Push storage busy");
}
