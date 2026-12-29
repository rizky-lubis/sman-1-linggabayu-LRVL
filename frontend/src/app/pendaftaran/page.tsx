import { T } from "@/components/Language";
import { services, register } from "@/data/services";
import SchoolPage from "@/components/SchoolPage";
import Link from "next/link";
import { redirect } from "next/navigation";
import { portal } from "@/data/ppdb";
async function submit(form: FormData) {
  "use server";
  let result;
  try {
    result = await register(form);
  } catch {
    result = "error";
  }
  redirect("/pendaftaran?status=" + result);
}
export default async function Registration({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { open } = await services(),
    { status } = await searchParams;
  return (
    <SchoolPage title="Prapendaftaran murid">
      <section className="admitBox">
        <small>
          <T text={"SPMB · Layanan sekolah"} />
        </small>
        <p>
          <T
            text={
              "Formulir ini membantu sekolah menghubungi calon murid. Untuk mengikuti seleksi resmi, lengkapi pendaftaran melalui"
            }
          />{" "}
          <a href={portal}>
            <T text={"portal SPMB Sumut"} /> ↗
          </a>
          .
        </p>
        {!open ? (
          <h2>
            <T text={"Prapendaftaran belum dibuka"} />
          </h2>
        ) : status === "received" ? (
          <p role="status">
            <T
              text={
                "Formulir diterima. Simpan nomor kontak sekolah untuk tindak lanjut."
              }
            />{" "}
            <Link href="/kontak">
              <T text={"Hubungi sekolah"} /> →
            </Link>
          </p>
        ) : (
          <form action={submit}>
            {status && (
              <p role="alert">
                <T
                  text={
                    "Formulir gagal dikirim. Periksa data atau hubungi sekolah."
                  }
                />
              </p>
            )}
            <label>
              <T text={"Nama lengkap calon murid"} />
              <input name="name" maxLength={100} required />
            </label>
            <label>
              <T text={"Asal sekolah"} />
              <input name="origin" maxLength={120} required />
            </label>
            <label>
              <T text={"Nomor telepon orang tua atau wali"} />
              <input
                name="contact"
                type="tel"
                pattern="[+]?[0-9]{9,16}"
                placeholder="08…"
                required
              />
            </label>
            <input type="hidden" name="website" />
            <label>
              <input type="checkbox" name="consent" value="yes" required />{" "}
              <T
                text={
                  "Saya orang tua atau wali dan menyetujui penggunaan data ini oleh pengelola sekolah untuk prapendaftaran dan tindak lanjut."
                }
              />
            </label>
            <p>
              <T text={"Untuk koreksi atau penghapusan data,"} />{" "}
              <Link href="/kontak">
                <T text={"hubungi sekolah"} />
              </Link>
              .
            </p>
            <button>
              <T text={"Kirim prapendaftaran"} />
            </button>
          </form>
        )}
        <Link href="/ppdb">
          <T text={"← Panduan SPMB"} />
        </Link>
      </section>
    </SchoolPage>
  );
}
