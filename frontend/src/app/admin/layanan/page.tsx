import { sources } from "@/data/public-content";
import Translations from "./Translations";
import { T } from "@/components/Language";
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
  const {
    students = [],
    open,
    panorama,
    translations = {},
    docs = [],
    log = [],
  } = await adminServices();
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
      <Link href="/admin">
        <T text={"← Dasbor"} />
      </Link>
      <h1>
        <T text={"Layanan sekolah"} />
      </h1>
      {status && (
        <p role="status">
          <T
            text={
              status === "ratio"
                ? "Pilih panorama dengan perbandingan lebar dan tinggi 2:1."
                : status === "saved"
                  ? "Perubahan tersimpan."
                  : "Perubahan gagal. Periksa kolom dan coba lagi."
            }
          />
        </p>
      )}
      <div className="serviceNav">
        <a href="#daftar">
          <T text={"Pendaftaran"} />
        </a>
        <a href="#docs">
          <T text={"Dokumen"} />
        </a>
        <a href="#english">English</a>
        <a href="#assets">Media</a>
        <a href="#log">
          <T text={"Riwayat"} />
        </a>
      </div>
      <section id="daftar">
        <h2>
          <T text={"Prapendaftaran ·"} /> {students.length}
        </h2>
        <p>
          <T text={"Formulir"} /> <T text={open ? "dibuka" : "ditutup"} />
          <T
            text={
              ". Hanya pemilik dan admin yang dapat membaca data ini. Hapus data setelah proses selesai."
            }
          />
        </p>
        <form action={change}>
          <button name="op" value={open ? "close" : "open"}>
            <T text={open ? "Tutup" : "Buka"} /> <T text={"pendaftaran"} />
          </button>
        </form>
        {students.map((s) => (
          <details key={s.id}>
            <summary>
              {s.name} ·{" "}
              <T
                text={
                  s.progress === "done"
                    ? "Selesai"
                    : s.progress === "follow"
                      ? "Perlu kontak"
                      : s.reviewed
                        ? "Diperiksa"
                        : "Baru"
                }
              />
            </summary>
            <p>
              {s.origin} · {s.contact}
              <br />
              {date(s.time)}
            </p>
            <form action={change}>
              <input name="id" type="hidden" value={s.id} />
              {s.progress !== "follow" && (
                <button name="op" value="follow">
                  <T text={"Minta hubungi sekolah"} />
                </button>
              )}
              {s.progress !== "done" && (
                <button name="op" value="done">
                  <T text={"Tandai selesai"} />
                </button>
              )}
              {(!s.reviewed || s.progress !== "review") && (
                <button name="op" value="review">
                  <T text={"Tandai diperiksa"} />
                </button>
              )}
              <label>
                <input type="checkbox" name="confirm" value="yes" />{" "}
                <T text={"Konfirmasi penghapusan"} />
              </label>
              <button className="secondary" name="op" value="erase">
                <T text={"Hapus data"} />
              </button>
            </form>
          </details>
        ))}
      </section>
      <section id="docs">
        <h2>
          <T text={"Pusat unduhan"} />
        </h2>
        <form action={change}>
          <label>
            <T text={"Judul dokumen"} />
            <input required name="title" maxLength={120} />
          </label>
          <label>
            <T text={"Tautan unduhan publik (HTTPS)"} />
            <input
              type="url"
              required
              name="url"
              maxLength={1000}
              placeholder="https://…"
            />
          </label>
          <button name="op" value="document">
            <T text={"Terbitkan dokumen"} />
          </button>
        </form>
        {docs.map((d) => (
          <form key={d.id} action={change}>
            <a href={d.url}>{d.title} ↗</a>
            <input name="id" type="hidden" value={d.id} />
            <button name="op" className="secondary" value="remove">
              <T text={"Hapus tautan"} />
            </button>
          </form>
        ))}
      </section>
      <Translations
        rows={await sources()}
        values={translations}
        action={change}
      />
      <section id="assets">
        <h2>
          <T text={"Tur panorama 360°"} />
        </h2>
        <p>
          <T
            text={
              "Unggah foto panorama equirectangular 2:1 di galeri, lalu pilih di sini. Periksa tampilan di halaman tur."
            }
          />
        </p>
        <form action={change}>
          <label>
            <T text={"Foto panorama"} />
            <select name="panorama" defaultValue={panorama || ""}>
              <option value="">
                <T text={"Nonaktif"} />
              </option>
              {m.photos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </label>
          <button name="op" value="panorama">
            <T text={"Simpan panorama"} />
          </button>
        </form>
        <h2>
          <T text={"Pustaka media"} />
        </h2>
        <Library items={assets} />
      </section>
      <section id="log">
        <h2>
          <T text={"Riwayat perubahan"} />
        </h2>
        <p>
          <T
            text={
              "Menampilkan hingga 300 perubahan terbaru sejak fitur diaktifkan."
            }
          />
        </p>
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
