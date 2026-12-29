import Chart from "./Chart";
import { series } from "@/data/traffic";
export default async function Traffic() {
  const days = await series(),
    last = days[6];
  return (
    <section className="traffic">
      <div>
        <small>Statistik · 7 hari</small>
        <h2>Kunjungan situs</h2>
        <strong>{last.unique}</strong> pengunjung hari ini
        <br />
        <strong>{days.reduce((sum, d) => sum + d.views, 0)}</strong> tampilan
        dalam 7 hari
      </div>
      <Chart days={days} />
      <details>
        <summary>Cara menghitung dan rincian harian</summary>
        <p>
          Satu pengunjung dihitung per browser per hari (WIB). Grafik
          menunjukkan tampilan halaman publik. Browser yang memblokir statistik
          tidak dihitung.
        </p>
        {days.map((d) => (
          <div key={d.day}>
            {d.day} · {d.unique} pengunjung · {d.views} tampilan
          </div>
        ))}
      </details>
    </section>
  );
}
