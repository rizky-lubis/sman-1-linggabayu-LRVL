"use client";
import { useEffect, useState } from "react";
import { useEnglish } from "./Language";
async function update(sub: PushSubscription, en: boolean, remove = false) {
  const res = await fetch("/api/alerts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sub: sub.toJSON(), en, remove }),
  });
  if (!res.ok) throw Error();
}
export default function Notifications() {
  const en = useEnglish();
  const [mode, set] = useState("idle"),
    [busy, working] = useState(false);
  useEffect(() => {
    let active = true;
    async function init() {
      if (
        !window.isSecureContext ||
        !("Notification" in window) ||
        !("serviceWorker" in navigator) ||
        !("PushManager" in window)
      )
        return "unsupported";
      if (Notification.permission === "denied") return "blocked";
      const reg = await navigator.serviceWorker.getRegistration("/");
      const sub = await reg?.pushManager.getSubscription();
      if (!sub) return "off";
      if (localStorage.getItem("lb-push") === "on") {
        if (localStorage.getItem("lb-push-locale") !== String(en)) {
          await update(sub, en);
          localStorage.setItem("lb-push-locale", String(en));
        }
        return "on";
      }
      return "off";
    }
    init()
      .then((s) => {
        if (active) set(s);
      })
      .catch(() => {
        if (active) set("error");
      });
    return () => {
      active = false;
    };
  }, [en]);
  async function toggle() {
    working(true);
    try {
      if (mode === "on") {
        const reg = await navigator.serviceWorker.getRegistration("/");
        const sub = await reg?.pushManager.getSubscription();
        if (sub) {
          try {
            await update(sub, en, true);
          } finally {
            await sub.unsubscribe();
          }
        }
        localStorage.removeItem("lb-push");
        set("off");
        return;
      }
      if ((await Notification.requestPermission()) !== "granted") {
        set(Notification.permission === "denied" ? "blocked" : "off");
        return;
      }
      await navigator.serviceWorker.register("/alerts-sw.js");
      const reg = await navigator.serviceWorker.ready;
      const res = await fetch("/api/alerts");
      if (!res.ok) throw Error();
      const { key } = await res.json();
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: key,
        }));
      await update(sub, en);
      localStorage.setItem("lb-push", "on");
      localStorage.setItem("lb-push-locale", String(en));
      set("on");
    } catch {
      set("error");
    } finally {
      working(false);
    }
  }
  if (mode === "idle") return null;
  return (
    <div className="notifyChoice">
      {mode === "blocked" ? (
        en ? (
          "Allow notifications in browser settings."
        ) : (
          "Izinkan notifikasi di pengaturan browser."
        )
      ) : mode === "unsupported" ? (
        en ? (
          "Push notifications are unavailable on this browser."
        ) : (
          "Browser ini belum mendukung notifikasi push."
        )
      ) : (
        <>
          <button
            type="button"
            disabled={busy}
            onClick={toggle}
            aria-pressed={mode === "on"}
          >
            {busy
              ? "…"
              : mode === "on"
                ? en
                  ? "Turn off notifications"
                  : "Matikan notifikasi"
                : en
                  ? "Enable browser notifications"
                  : "Aktifkan notifikasi browser"}
          </button>
          <p role="status">
            {mode === "error"
              ? en
                ? "Could not update. Please try again."
                : "Gagal memperbarui. Silakan coba lagi."
              : en
                ? "Get announcements even with this tab closed, on supported devices."
                : "Terima pengumuman meski tab ditutup, pada perangkat yang mendukung."}
          </p>
        </>
      )}
    </div>
  );
}
