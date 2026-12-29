import { T } from "@/components/Language";
import Link from "next/link";
export default function NotFound() {
  return (
    <section className="paper">
      <small>404</small>
      <h1>
        <T text={"Halaman tidak ditemukan"} />
      </h1>
      <p>
        <T
          text={
            "Alamat halaman mungkin sudah berubah. Gunakan pencarian untuk menemukan informasi yang Anda perlukan."
          }
        />
      </p>
      <div className="actions">
        <Link className="button" href="/cari">
          <T text={"Cari informasi"} />
        </Link>
        <Link href="/">
          <T text={"Kembali ke beranda →"} />
        </Link>
      </div>
    </section>
  );
}
