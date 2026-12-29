"use client";
import { useState } from "react";
type Day = { views: number; unique: number; day: string };
export default function Chart({ days }: { days: Day[] }) {
  const [metric, set] = useState<"views" | "unique">("views"),
    [span, range] = useState(7),
    [index, select] = useState(days.length - 1);
  const visible = days.slice(-span);
  const total = (rows: Day[]) => rows.reduce((v, d) => v + d.views, 0);
  const sum = total(visible),
    previous = total(days.slice(-2 * span, -span));
  const max = Math.max(1, ...visible.map((d) => d[metric]));
  const peak = visible.reduce((a, b) => (a[metric] >= b[metric] ? a : b));
  const csv = [
    "Tanggal,Tampilan,Pengunjung unik",
    ...visible.map((d) => [d.day, d.views, d.unique].join(",")),
  ].join("\r\n");
  return (
    <section className="statsBoard">
      <div className="statsTop">
        <h2>Kunjungan situs</h2>
        <select
          aria-label="Periode"
          value={span}
          onChange={(e) => {
            range(Number(e.target.value));
            select(days.length - 1);
          }}
        >
          {[7, 14, 30].map((v) => (
            <option key={v} value={v}>
              {v} hari
            </option>
          ))}
        </select>
        <a
          download={"kunjungan-" + span + ".csv"}
          href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
        >
          Unduh CSV ↓
        </a>
      </div>
      <div className="statsMetrics">
        <div>
          <strong>{sum}</strong>Tampilan
        </div>
        <div>
          <strong>
            {(sum / span).toLocaleString("id-ID", { maximumFractionDigits: 1 })}
          </strong>
          Rata-rata per hari
        </div>
        <div>
          <strong>{days.at(-1)?.unique}</strong>Pengunjung hari ini
        </div>
      </div>
      {span <= 14 && (
        <p>
          {previous
            ? (((sum - previous) * 100) / previous).toLocaleString("id-ID", {
                maximumFractionDigits: 1,
                signDisplay: "always",
              }) +
              "% dibanding " +
              span +
              " hari sebelumnya."
            : "Belum ada pembanding untuk periode sebelumnya."}
        </p>
      )}
      <select
        aria-label="Statistik kunjungan"
        value={metric}
        onChange={(e) => set(e.target.value as typeof metric)}
      >
        <option value="views">Tampilan halaman</option>
        <option value="unique">Pengunjung unik</option>
      </select>
      <div className="trendScroll">
        <div
          className="chartBars"
          style={{
            gridTemplateColumns: "repeat(" + span + ",minmax(40px,1fr))",
          }}
        >
          {visible.map((d, i) => {
            const id = days.length - span + i;
            return (
              <button
                type="button"
                key={d.day}
                aria-label={d.day + " · " + d[metric]}
                onClick={() => select(id)}
                onFocus={() => select(id)}
                aria-pressed={index === id}
                onMouseEnter={() => select(id)}
              >
                <b>{d[metric]}</b>
                <i style={{ height: Math.max(2, (d[metric] / max) * 76) }} />
                {d.day.slice(8)}
              </button>
            );
          })}
        </div>
      </div>
      <div aria-live="polite">
        {days[index].day} · {days[index].views} tampilan · {days[index].unique}{" "}
        pengunjung
      </div>
      {peak[metric] > 0 && (
        <p>
          Puncak periode ini · {peak.day} ({peak[metric]}{" "}
          {metric === "views" ? "tampilan" : "pengunjung"})
        </p>
      )}
      <details>
        <summary>Cara menghitung dan rincian harian</summary>
        <p>
          Satu pengunjung dihitung per browser per hari (WIB). Hari tanpa
          catatan dihitung nol. Statistik dapat dipengaruhi pengaturan privasi
          pengunjung.
        </p>
        {visible.map((d) => (
          <div key={d.day}>
            {d.day} · {d.views} tampilan · {d.unique} pengunjung
          </div>
        ))}
      </details>
    </section>
  );
}
