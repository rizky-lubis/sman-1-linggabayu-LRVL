"use client";
import { useState } from "react";
export default function Chart({
  days,
}: {
  days: { views: number; unique: number; day: string }[];
}) {
  const [metric, set] = useState<"views" | "unique">("views"),
    [index, select] = useState(days.length - 1);
  const max = Math.max(1, ...days.map((d) => d[metric]));
  return (
    <div>
      <select
        aria-label="Statistik kunjungan"
        value={metric}
        onChange={(e) => set(e.target.value as typeof metric)}
      >
        <option value="views">Tampilan halaman</option>
        <option value="unique">Pengunjung unik</option>
      </select>
      <div className="chartBars">
        {days.map((d, i) => (
          <button
            type="button"
            key={d.day}
            onClick={() => select(i)}
            onFocus={() => select(i)}
            aria-pressed={index === i}
            onMouseEnter={() => select(i)}
          >
            <b>{d[metric]}</b>
            <i style={{ height: Math.max(2, (d[metric] / max) * 76) }} />
            {d.day.slice(8)}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {days[index].day} · {days[index].views} tampilan · {days[index].unique}{" "}
        pengunjung
      </div>
    </div>
  );
}
