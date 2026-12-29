import { adminServices, changeService } from "@/data/services";
import { allowed } from "@/data/access";
import { redirect } from "next/navigation";
import { media } from "@/data/media";
import { photoUrl } from "@/data/photos";
import Library from "./Library";
import Link from "next/link";
export const metadata = { title: "Layanan sekolah", robots: { index: false } };
async function change(form: FormData) {
  "use server";
  let status;
  try {
    status = await changeService(form);
  } catch {
    status = "error";
  }
  redirect("/admin/layanan?status=" + status);
}
function date(s: string) {
  return (
    new Date(s).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }) + " WIB"
  );
}
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  if (!(await allowed("admin"))) redirect("/admin");
  const { students = [], open, docs = [], log = [] } = await adminServices();
  const { status } = await searchParams;
  const m = await media();
  const assets = [
    ...(["hero", "logo", "portrait", "about"] as const).map((k, i) => ({
      title: ["Beranda", "Logo", "Kepala sekolah", "Profil"][i],
      image: m[k],
      href: i < 2 ? "media" : "profil",
    })),
    ...m.photos.map((p) => ({
      title: p.title,
      image: p.id,
      href: "media?edit=" + p.id + "#foto",
    })),
    ...[...(m.staff ?? [])].map((p) => ({
      title: p.name,
      image: p.image,
      href: "guru",
    })),
    ...(m.facilities ?? []).map((p) => ({
      title: p.name,
      image: p.image,
      href: "fasilitas",
    })),
    ...(m.clubs ?? []).map((p) => ({
      title: p.name,
      image: p.image,
      href: "ekstrakurikuler",
    })),
    ...(m.achievements ?? []).map((p) => ({
      title: p.competition,
      image: p.image,
      href: "prestasi",
    })),
  ].flatMap((p) =>
    p.image
      ? [{ title: p.title, src: photoUrl(p.image), href: "/admin/" + p.href }]
      : [],
  );
  return (
    <section className="paper serviceAdmin">
      <Link href="/admin">← Dasbor</Link>
      <h1>Layanan sekolah</h1>
      {status && (
        <p role="status">
          {status === "saved"
            ? "Perubahan tersimpan."
            : "Perubahan gagal. Periksa kolom dan coba lagi."}
        </p>
      )}
      <div className="serviceNav">
        <a href="#daftar">Pendaftaran</a>
        <a href="#docs">Dokumen</a>
        <a href="#assets">Media</a>
        <a href="#log">Riwayat</a>
      </div>
      <section id="daftar">
        <h2>Prapendaftaran · {students.length}</h2>
        <p>
          Formulir {open ? "dibuka" : "ditutup"}. Hanya pemilik dan admin yang
          dapat membaca data ini. Hapus data setelah proses selesai.
        </p>
        <form action={change}>
          <button name="op" value={open ? "close" : "open"}>
            {open ? "Tutup" : "Buka"} pendaftaran
          </button>
        </form>
        {students.map((s) => (
          <details key={s.id}>
            <summary>
              {s.name} · {s.reviewed ? "Diperiksa" : "Baru"}
            </summary>
            <p>
              {s.origin} · {s.contact}
              <br />
              {date(s.time)}
            </p>
            <form action={change}>
              <input name="id" type="hidden" value={s.id} />
              {!s.reviewed && (
                <button name="op" value="review">
                  Tandai diperiksa
                </button>
              )}
              <label>
                <input type="checkbox" name="confirm" value="yes" /> Konfirmasi
                penghapusan
              </label>
              <button className="secondary" name="op" value="erase">
                Hapus data
              </button>
            </form>
          </details>
        ))}
      </section>
      <section id="docs">
        <h2>Pusat unduhan</h2>
        <form action={change}>
          <label>
            Judul dokumen
            <input required name="title" maxLength={120} />
          </label>
          <label>
            Tautan unduhan publik (HTTPS)
            <input
              type="url"
              required
              name="url"
              maxLength={1000}
              placeholder="https://…"
            />
          </label>
          <button name="op" value="document">
            Terbitkan dokumen
          </button>
        </form>
        {docs.map((d) => (
          <form key={d.id} action={change}>
            <a href={d.url}>{d.title} ↗</a>
            <input name="id" type="hidden" value={d.id} />
            <button name="op" className="secondary" value="remove">
              Hapus tautan
            </button>
          </form>
        ))}
      </section>
      <section id="assets">
        <h2>Pustaka media</h2>
        <Library items={assets} />
      </section>
      <section id="log">
        <h2>Riwayat perubahan</h2>
        <p>Menampilkan hingga 300 perubahan terbaru sejak fitur diaktifkan.</p>
        {log.map((l, i) => (
          <div key={i}>
            <strong>
              {l.area} · {l.detail}
            </strong>
            <br />
            {l.actor} · {date(l.time)}
          </div>
        ))}
      </section>
    </section>
  );
}
