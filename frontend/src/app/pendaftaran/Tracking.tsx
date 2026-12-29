"use client";
import { useActionState } from "react";
import { useEnglish } from "@/components/Language";
import { lookup } from "./lookup";
export default function Tracking({ receipt }: { receipt?: string }) {
  const en = useEnglish();
  const [status, submit, pending] = useActionState(lookup, "");
  const labels: Record<string, string> = en
    ? {
        new: "Received",
        review: "Reviewed by school",
        follow: "Please contact the school",
        done: "School follow-up complete",
        missing: "Code not found. Check the code or contact the school.",
        error: "Try again later.",
      }
    : {
        new: "Formulir diterima",
        review: "Sudah diperiksa sekolah",
        follow: "Silakan hubungi sekolah",
        done: "Tindak lanjut selesai",
        missing: "Kode tidak ditemukan. Periksa kode atau hubungi sekolah.",
        error: "Coba lagi nanti.",
      };
  return (
    <section className="trackBox" aria-labelledby="trackHeading">
      <h2 id="trackHeading">
        {en ? "Track pre-registration" : "Lacak prapendaftaran"}
      </h2>
      {receipt && (
        <p>
          {en
            ? "Save this private reference code."
            : "Simpan kode pribadi ini."}
          <br />
          <code>{receipt}</code>
        </p>
      )}
      <form action={submit}>
        <label>
          {en ? "Reference code" : "Kode pelacakan"}
          <input
            autoComplete="off"
            spellCheck={false}
            name="code"
            defaultValue={receipt}
            required
            maxLength={40}
            placeholder="LB-…"
          />
        </label>
        <button disabled={pending}>
          {pending ? "…" : en ? "Check status" : "Cek status"}
        </button>
      </form>
      <p role="status">{labels[status]}</p>
      <small>
        {en
          ? "This status only covers school follow-up. For selection results, visit the provincial portal."
          : "Status hanya mencakup tindak lanjut sekolah. Hasil seleksi tersedia di portal provinsi."}
      </small>
    </section>
  );
}
