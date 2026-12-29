"use client";
import { useEffect, useState } from "react";
import { useEnglish } from "./Language";
type Alert = { slug: string; title: string; version: string };
const flag = "lb-alerts",
  seen = "lb-notified";
export default function Notifications({
  refresh,
}: {
  refresh: (items: Alert[]) => void;
}) {
  const en = useEnglish();
  const [mode, set] = useState("idle");
  useEffect(() => {
    function sync() {
      try {
        set(
          !("Notification" in window) ||
            !("serviceWorker" in navigator) ||
            !window.isSecureContext
            ? "unsupported"
            : Notification.permission === "denied"
              ? "blocked"
              : Notification.permission === "granted" &&
                  localStorage.getItem(flag) === "on"
                ? "on"
                : "off",
        );
      } catch {
        set("unsupported");
      }
    }
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (mode !== "on") return;
    let stopped = false;
    const check = async () => {
      try {
        const response = await fetch("/pengumuman.json", { cache: "no-store" });
        if (!response.ok || stopped) return;
        const items: Alert[] = await response.json();
        if (stopped || localStorage.getItem(flag) !== "on") return;
        refresh(items);
        const previous: string[] = JSON.parse(
          localStorage.getItem(seen) || "[]",
        );
        const latest = items.find((a) => !previous.includes(a.version));
        if (!latest) return;
        const reg = await navigator.serviceWorker.ready;
        if (stopped || localStorage.getItem(flag) !== "on") return;
        await reg.showNotification(
          en ? "School announcement" : "Pengumuman sekolah",
          {
            body: latest.title,
            tag: latest.version,
            data: { path: "/berita/" + encodeURIComponent(latest.slug) },
          },
        );
        localStorage.setItem(seen, JSON.stringify(items.map((a) => a.version)));
      } catch {
        /* Retry on the next poll. */
      }
    };
    void navigator.serviceWorker
      .register("/alerts-sw.js")
      .then(check)
      .catch(() => {
        if (!stopped) set("error");
      });
    const timer = setInterval(check, 60000);
    window.addEventListener("focus", check);
    return () => {
      stopped = true;
      clearInterval(timer);
      window.removeEventListener("focus", check);
    };
  }, [mode, en, refresh]);
  if (mode === "idle") return null;
  const toggle = async () => {
    try {
      if (mode === "on") {
        localStorage.removeItem(flag);
        set("off");
        return;
      }
      if ((await Notification.requestPermission()) !== "granted") {
        set(Notification.permission === "denied" ? "blocked" : "off");
        return;
      }
      await navigator.serviceWorker.register("/alerts-sw.js");
      const res = await fetch("/pengumuman.json", { cache: "no-store" });
      if (!res.ok) throw Error();
      const items: Alert[] = await res.json();
      localStorage.setItem(seen, JSON.stringify(items.map((a) => a.version)));
      localStorage.setItem(flag, "on");
      set("on");
    } catch {
      set("error");
    }
  };
  return (
    <div className="notifyChoice">
      {mode === "unsupported" ? (
        en ? (
          "This browser does not support notifications."
        ) : (
          "Browser ini tidak mendukung notifikasi."
        )
      ) : mode === "blocked" ? (
        en ? (
          "Allow notifications in browser settings."
        ) : (
          "Izinkan notifikasi di pengaturan browser."
        )
      ) : (
        <>
          <button type="button" aria-pressed={mode === "on"} onClick={toggle}>
            {mode === "on"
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
                ? "Unable to enable. Try again."
                : "Gagal mengaktifkan. Coba kembali."
              : en
                ? "Checks for announcements every minute while the site is open."
                : "Memeriksa pengumuman setiap menit selama situs terbuka."}
          </p>
        </>
      )}
    </div>
  );
}
