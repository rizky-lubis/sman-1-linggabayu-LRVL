import { T } from "@/components/Language";
import { Theme } from "./Experience";
import Crest from "./Crest";
import Link from "next/link";
import { profile } from "@/data/public-content";
export default async function Footer({ logo }: { logo: string }) {
  const s = await profile();
  return (
    <footer>
      <div className="wrap foot">
        <div>
          <div className="footerBrand">
            <Crest src={logo} />
            <div>
              <strong>{s.name}</strong>
              <p>
                <T text={s.motto} />
              </p>
            </div>
          </div>
          <p>{s.address}</p>
        </div>
        <div>
          <strong>
            <T text={"Navigasi"} />
          </strong>
          <Link href="/profil">
            <T text={"Profil sekolah"} />
          </Link>
          <Link href="/prestasi">
            <T text={"Prestasi siswa"} />
          </Link>
          <Link href="/ekstrakurikuler">
            <T text={"Ekstrakurikuler"} />
          </Link>
          <Link href="/fasilitas">
            <T text={"Fasilitas sekolah"} />
          </Link>
          <Link href="/guru">
            <T text={"Guru dan tenaga kependidikan"} />
          </Link>
          <Link href="/berita">
            <T text={"Berita"} />
          </Link>
          <Link href="/agenda">
            <T text={"Agenda sekolah"} />
          </Link>
          <Link href="/galeri">
            <T text={"Galeri"} />
          </Link>
          <Link href="/ppdb">SPMB</Link>
        </div>
        <div>
          <strong>
            <T text={"Layanan"} />
          </strong>
          <Link href="/tur">
            <T text={"Tur sekolah"} />
          </Link>
          <Link href="/dokumen">
            <T text={"Pusat unduhan"} />
          </Link>
          <Link href="/pendaftaran">
            <T text={"Prapendaftaran"} />
          </Link>
          <strong>
            <T text={"Kontak"} />
          </strong>
          <a href={"mailto:" + s.email}>{s.email}</a>
          <Link href="/kontak">
            <T text={"Petunjuk arah"} />
          </Link>
          <Theme />
        </div>
      </div>
      <div className="wrap legal">
        <span>
          © {new Date().getFullYear()} {s.name}
        </span>
        <Link href="/kebijakan-privasi">
          <T text={"Privasi"} />
        </Link>
        <Link href="/syarat-ketentuan">
          <T text={"Ketentuan"} />
        </Link>
        <Link href="/admin" prefetch={false}>
          <T text={"Pengelola"} />
        </Link>
      </div>
    </footer>
  );
}
