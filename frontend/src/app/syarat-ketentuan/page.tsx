import { T } from "@/components/Language";
import Link from "next/link";

export const metadata = { title: "Ketentuan penggunaan" };
export default function Page() {
  return (
    <section className="paper">
      <h1>
        <T text={"Ketentuan penggunaan"} />
      </h1>
      <p>
        <T
          text={
            "Periksa tanggal pengumuman dan tahun ajaran sebelum menggunakan informasi di situs ini. Untuk pendaftaran murid, ikuti petunjuk pada"
          }
        />{" "}
        <Link href="/ppdb">
          <T text={"portal SPMB provinsi"} />
        </Link>
        .
      </p>
      <p>
        <T
          text={
            "Jangan mengirimkan dokumen pribadi siswa melalui formulir email. Silakan"
          }
        />{" "}
        <Link href="/kontak">
          <T text={"laporkan informasi yang perlu dikoreksi"} />
        </Link>
        .
      </p>
    </section>
  );
}
