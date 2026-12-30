"use client";
import { useState } from "react";
import { useEnglish } from "@/components/Language";
type Row = { id: string; source: string; defaultText: string };
export default function Translations({
  rows,
  values,
  action,
}: {
  rows: Row[];
  values: Record<string, string>;
  action: (form: FormData) => Promise<void>;
}) {
  const en = useEnglish(),
    [id, choose] = useState(rows[0]?.id);
  const row = rows.find((r) => r.id === id);
  if (!row) return null;
  return (
    <section id="english">
      <h2>{en ? "English content" : "Konten bahasa Inggris"}</h2>
      <p>
        {en
          ? "Choose a published text. Changes to the Indonesian original require a new translation."
          : "Pilih teks yang sudah terbit. Jika teks asli berubah, isi kembali terjemahannya."}
      </p>
      <form action={action}>
        <select
          aria-label={en ? "Source" : "Sumber"}
          name="id"
          value={id}
          onChange={(e) => choose(e.target.value)}
        >
          {rows.map((r) => (
            <option value={r.id} key={r.id}>
              {values[r.id] || r.defaultText ? "✓ " : "○ "}
              {r.source.slice(0, 90)}
            </option>
          ))}
        </select>
        <p lang="id" style={{ whiteSpace: "pre-line" }}>
          {row.source}
        </p>
        <label>
          English
          <textarea
            lang="en"
            key={id + values[id]}
            name="translation"
            rows={7}
            maxLength={20000}
            defaultValue={values[id] || row.defaultText}
          />
        </label>
        <button name="op" value="translate">
          {en ? "Save translation" : "Simpan terjemahan"}
        </button>
      </form>
    </section>
  );
}
