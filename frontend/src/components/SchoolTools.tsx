"use client";
import { useEffect, useRef, useState } from "react";
import { T, useEnglish } from "./Language";
import Notifications from "./Notifications";
import Link from "next/link";
type Alert = { slug: string; title: string; version: string };
export default function SchoolTools({ alerts: initial }: { alerts: Alert[] }) {
  const [alerts, refresh] = useState(initial);
  const dialog = useRef<HTMLDialogElement>(null),
    en = useEnglish();
  const [unread, setUnread] = useState(false);
  const key = alerts.map((a) => a.version).join(":");
  useEffect(() => {
    const check = () => {
      try {
        setUnread(!!key && localStorage.getItem("seen-alert") !== key);
      } catch {}
    };
    check();
    window.addEventListener("storage", check);
    return () => window.removeEventListener("storage", check);
  }, [key]);
  function close() {
    dialog.current?.close();
  }
  return (
    <>
      <button
        className="bell"
        aria-label={
          en ? "Announcements and settings" : "Pengumuman dan pengaturan"
        }
        title={
          en
            ? "Announcements, language & accessibility"
            : "Pengumuman, bahasa & aksesibilitas"
        }
        onClick={() => {
          dialog.current?.showModal();
          void fetch("/pengumuman.json", { cache: "no-store" })
            .then(async (r) => {
              if (r.ok) refresh(await r.json());
            })
            .catch(() => {});
        }}
        data-new={unread}
      >
        <svg
          width="21"
          height="21"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M5 11a7 7 0 0 1 14 0c0 4 2 5 2 6H3c0-1 2-2 2-6ZM10 20a2 2 0 0 0 4 0M12 2v2" />
        </svg>
      </button>
      <dialog
        id="schoolTools"
        className="schoolTools"
        aria-label={
          en ? "Announcements and settings" : "Pengumuman dan pengaturan"
        }
        ref={dialog}
      >
        <button className="secondary" onClick={close}>
          <T text="Tutup" /> ×
        </button>
        <h2>
          <T text="Pengumuman terbaru" />
        </h2>
        {alerts.length === 0 && (
          <p>
            <T text="Tidak ada pengumuman." />
          </p>
        )}
        {alerts.map((a) => (
          <Link key={a.slug} href={"/berita/" + a.slug} onClick={close}>
            {a.title} →
          </Link>
        ))}
        {unread && (
          <button
            className="secondary"
            onClick={() => {
              try {
                localStorage.setItem("seen-alert", key);
              } catch {}
              setUnread(false);
            }}
          >
            <T text="Tandai sudah dibaca" />
          </button>
        )}
        <Link href="/berita?jenis=Pengumuman" onClick={close}>
          <T text="Lihat semua pengumuman" /> →
        </Link>
        <Notifications />
        <h2>
          <T text="Bahasa dan aksesibilitas" />
        </h2>
        <select
          aria-label="Bahasa / Language"
          value={en ? "en" : "id"}
          onChange={(e) => {
            document.cookie =
              "school-lang=" +
              e.target.value +
              "; Path=/; Max-Age=31536000; SameSite=Lax";
            location.reload();
          }}
        >
          <option value="id">Bahasa Indonesia</option>
          <option value="en">English</option>
        </select>
        {en && (
          <p>
            Where an English translation is unavailable, the original text is
            shown.
          </p>
        )}
        {["Teks besar", "Kontras tinggi", "Kurangi gerakan"].map((label, i) => (
          <label key={label}>
            <input
              type="checkbox"
              ref={(el) => {
                if (el)
                  el.checked = document.documentElement.classList.contains(
                    "access" + i,
                  );
              }}
              onChange={(e) => {
                document.documentElement.classList.toggle(
                  "access" + i,
                  e.target.checked,
                );
                try {
                  localStorage.setItem("access" + i, String(e.target.checked));
                } catch {}
              }}
            />
            <T text={label} />
          </label>
        ))}
      </dialog>
    </>
  );
}

export function LanguageShortcut() {
  const en = useEnglish();
  return (
    <button
      type="button"
      className="languageShortcut"
      onClick={() => {
        document.cookie =
          "school-lang=" +
          (en ? "id" : "en") +
          "; Path=/; Max-Age=31536000; SameSite=Lax";
        location.reload();
      }}
    >
      {en ? "Bahasa Indonesia" : "English"}
    </button>
  );
}
