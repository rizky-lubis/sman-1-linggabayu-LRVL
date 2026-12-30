import { textId } from "./public-content";
import { services } from "./services";
import "server-only";
import * as webpush from "web-push";
import { modify, snapshot } from "./push-store";
import { publishedPosts, type Post } from "./news";
const announcements = (posts: Post[]) =>
  posts.filter((p) => p.category === "Pengumuman");
export async function publicKey() {
  const existing = (await snapshot()).keys;
  if (existing) return existing.publicKey;
  const seen = announcements(await publishedPosts()).map((p) => p.version);
  const data = await modify((s) => {
    s.keys ??= webpush.generateVAPIDKeys();
    s.seen ??= seen;
  });
  return data.keys!.publicKey;
}
export function validSubscription(sub: webpush.PushSubscription) {
  if (
    !sub ||
    typeof sub.endpoint !== "string" ||
    sub.endpoint.length > 2048 ||
    !URL.canParse(sub.endpoint)
  )
    return false;
  const u = new URL(sub.endpoint);
  const allowed =
    [
      "fcm.googleapis.com",
      "updates.push.services.mozilla.com",
      "web.push.apple.com",
    ].includes(u.hostname) ||
    u.hostname.endsWith(".notify.windows.com") ||
    u.hostname.endsWith(".push.apple.com");
  return (
    allowed &&
    u.protocol === "https:" &&
    !u.port &&
    !u.username &&
    !u.password &&
    u.pathname.length > 1 &&
    typeof sub.keys?.p256dh === "string" &&
    /^[a-zA-Z0-9_-]{87}$/.test(sub.keys.p256dh) &&
    typeof sub.keys.auth === "string" &&
    /^[a-zA-Z0-9_-]{22}$/.test(sub.keys.auth)
  );
}
export async function subscribe(
  sub: webpush.PushSubscription,
  en: boolean,
  remove: boolean,
) {
  await modify((s) => {
    const rows = (s.subscriptions ??= []);
    const i = rows.findIndex((r) => r.endpoint === sub.endpoint);
    if (i >= 0 && rows[i].keys.auth !== sub.keys.auth)
      throw Error("Subscription mismatch");
    if (i >= 0) rows.splice(i, 1);
    if (!remove) {
      if (rows.length >= 2500 || !s.keys)
        throw Error("Registration unavailable");
      rows.push({
        endpoint: sub.endpoint,
        keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
        en,
      });
    }
  });
}
export async function dispatch(posts?: Post[]) {
  const state = await snapshot();
  if (!state.keys || !state.subscriptions?.length) return;
  const current = announcements(posts ?? (await publishedPosts()));
  if (!current.some((p) => !state.seen?.includes(p.version))) return;
  const lease = Date.now() + 120000;
  let acquired = false;
  const data = await modify((s) => {
    acquired = false;
    if ((s.lockedUntil ?? 0) > Date.now()) return;
    acquired = true;
    s.lockedUntil = lease;
  });
  if (!acquired) return;
  const expired = new Set<string>(),
    done: string[] = [];
  try {
    const translations = data.subscriptions?.some((sub) => sub.en)
      ? (await services()).translations
      : undefined;
    for (const item of current.filter((p) => !data.seen?.includes(p.version))) {
      const rows = data.subscriptions ?? [];
      let retry = false;
      for (let i = 0; i < rows.length; i += 16) {
        await Promise.all(
          rows.slice(i, i + 16).map(async (sub) => {
            if (!validSubscription(sub) || expired.has(sub.endpoint)) return;
            try {
              await webpush.sendNotification(
                sub,
                JSON.stringify({
                  title: sub.en ? "School announcement" : "Pengumuman sekolah",
                  body: sub.en
                    ? translations?.[textId(item.title)] || item.title
                    : item.title,
                  tag: item.version,
                  path: "/berita/" + encodeURIComponent(item.slug),
                }),
                {
                  vapidDetails: {
                    ...data.keys!,
                    subject: "https://sman-1-linggabayu-nx.vercel.app/kontak",
                  },
                  TTL: 86400,
                  timeout: 5000,
                },
              );
            } catch (err) {
              if (
                [404, 410].includes(
                  (err as { statusCode?: number }).statusCode ?? 0,
                )
              )
                expired.add(sub.endpoint);
              else retry = true;
            }
          }),
        );
      }
      if (!retry) done.push(item.version);
    }
  } finally {
    await modify((s) => {
      if (s.lockedUntil !== lease) return;
      s.lockedUntil = 0;
      s.seen = Array.from(new Set([...(s.seen ?? []), ...done]));
      s.subscriptions = s.subscriptions?.filter(
        (r) => !expired.has(r.endpoint),
      );
    });
  }
}
export async function notify(posts?: Post[]) {
  try {
    await dispatch(posts);
  } catch {
    console.warn("Notification delivery deferred");
  }
}
