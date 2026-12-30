import { T } from "@/components/Language";
import { publicSite } from "@/data/api";
import { defaults, photoUrl } from "@/data/photos";
import SignIn from "./SignIn";
import Crest from "@/components/Crest";
import Notice from "@/app/admin/Notice";
import Traffic from "./Traffic";
import { session } from "@/data/access";
import { events } from "@/data/office";
import ArticlePreview from "@/components/ArticlePreview";
import { media } from "@/data/media";
import Link from "next/link";
import { allPosts } from "@/data/news";
import { logout, save } from "./actions";

export const metadata = {
  title: "Pengelola",
  robots: { index: false, follow: false },
};
const messages: Record<string, string> = {
  gagal: "Sesi berakhir atau akses tidak tersedia. Silakan masuk kembali.",
  kuncigagal: "Kunci pengelola tidak sesuai. Periksa kunci dan coba lagi.",
  akungagal: "Nama pengguna atau kata sandi tidak sesuai.",
  masuk:
    "Sesi belum tersimpan. Izinkan cookie situs ini dan masuk kembali melalui localhost atau HTTPS.",
  scheduled: "Jadwal terbit tersimpan (WIB).",
  terbit: "Tulisan sudah terbit.",
  deleted: "Tulisan sudah dihapus. Foto tetap tersedia di galeri.",
  draf: "Draf tersimpan dan tidak tampil di situs.",
  invalid: "Periksa kembali judul, kategori, dan isi.",
  konflik: "Tulisan sudah berubah. Buka versi terbaru sebelum menyunting.",
  disk: "Gagal menyimpan. Periksa izin dan ruang penyimpanan server.",
};

export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; status?: string; akses?: string }>;
}) {
  const { edit, status, akses } = await searchParams;
  const user = await session(),
    logged = !!user;
  const data = await media();
  const hasAccounts = !logged && (await publicSite()).hasAccounts;
  const account = hasAccounts && akses === "akun";
  const photos = data?.photos ?? [];
  const posts = logged ? await allPosts() : [];
  const now = new Date().toISOString();
  const scheduled = (p: (typeof posts)[number]) =>
    !!p.publishAt && p.publishAt > now;
  const published = posts.filter((p) => p.published && !scheduled(p)).length;
  const metrics = [
    ["Tulisan terbit", published, "#posts"],
    ["Draf & terjadwal", posts.length - published, "#posts"],
    ["Agenda", logged ? (await events()).length : 0, "/admin/agenda"],
    ["Foto galeri", photos.length, "/admin/media"],
    ["Guru & tendik", data?.staff?.length ?? 0, "/admin/guru"],
    ["Fasilitas", data?.facilities?.length ?? 0, "/admin/fasilitas"],
    ["Ekstrakurikuler", data?.clubs?.length ?? 0, "/admin/ekstrakurikuler"],
    ["Prestasi", data?.achievements?.length ?? 0, "/admin/prestasi"],
  ] as const;
  const post = posts.find((p) => p.slug === edit);
  return (
    <section className={logged ? "paper dashboard" : "paper signIn"}>
      {!logged && (
        <Crest src={data.logo ? photoUrl(data.logo) : defaults.logo} />
      )}
      {user && (
        <small>
          <T text={user.name} /> ·{" "}
          <T text={user.role === "owner" ? "Akses penuh" : user.role} />
        </small>
      )}
      <h1>
        <T text={logged ? "Dasbor sekolah" : "Pengelola sekolah"} />
      </h1>
      {status &&
        !(logged && status === "masuk") &&
        Object.hasOwn(messages, status) && (
          <Notice key={status} status={status}>
            <T text={messages[status]} />
          </Notice>
        )}
      {!logged ? (
        <SignIn
          key={String(account) + status}
          hasAccounts={hasAccounts}
          account={account}
        />
      ) : (
        <>
          <div className="adminTop">
            <Link href={post ? "/admin#editor" : "#editor"} className="button">
              <T text={"+ Tulis berita"} />
            </Link>
            <form action={logout}>
              <button className="secondary">
                <T text={"Keluar"} />
              </button>
            </form>
          </div>
          <Traffic />
          {user?.role !== "editor" && (
            <Link className="serviceLink" href="/admin/layanan">
              <T text={"Pendaftaran, dokumen, media & riwayat →"} />
            </Link>
          )}
          <div className="metrics">
            {metrics
              .slice(0, user?.role === "editor" ? 3 : metrics.length)
              .map(([label, value, href]) => (
                <Link key={label} href={href}>
                  <b>{value}</b>
                  <T text={label} />
                </Link>
              ))}
          </div>
          <div className="heading" id="editor">
            <h2>
              <T text={post ? "Sunting tulisan" : "Tulisan baru"} />
            </h2>
            <Link href="#posts">
              <T text={"Semua tulisan ("} />
              {posts.length}) ↓
            </Link>
          </div>
          <form key={post?.version || "new"} action={save}>
            <input type="hidden" name="slug" value={post?.slug || ""} />
            <input type="hidden" name="version" value={post?.version || ""} />
            <label>
              <T text={"Judul"} />
              <input
                name="title"
                required
                maxLength={150}
                defaultValue={post?.title}
              />
            </label>
            <label>
              <T text={"Kategori"} />
              <select name="category" defaultValue={post?.category}>
                <option value="Berita">
                  <T text={"Berita"} />
                </option>
                <option value="Pengumuman">
                  <T text={"Pengumuman"} />
                </option>
                <option value="Prestasi">
                  <T text={"Prestasi"} />
                </option>
                <option value="Ekstrakurikuler">
                  <T text={"Ekstrakurikuler"} />
                </option>
              </select>
            </label>
            <label>
              <T text={"Foto berita dari galeri"} />
              <select
                name="photoId"
                defaultValue={
                  photos.some((p) => p.id === post?.photoId)
                    ? post?.photoId
                    : ""
                }
              >
                <option value="">
                  <T text={"Tanpa foto"} />
                </option>
                {photos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <T text={"Isi tulisan"} />
              <textarea
                name="body"
                required
                rows={9}
                maxLength={15000}
                defaultValue={post?.body}
              />
            </label>
            <p>
              <T
                text={
                  "Hindari data pribadi murid. Menyimpan sebagai draf akan menarik tulisan dari situs."
                }
              />
            </p>
            <label>
              <T
                text={"Waktu terbit (WIB) · kosongkan untuk langsung terbit"}
              />
              <input
                type="datetime-local"
                name="publishAt"
                defaultValue={
                  post?.publishAt
                    ? new Date(Date.parse(post.publishAt) + 25200000)
                        .toISOString()
                        .slice(0, 16)
                    : ""
                }
              />
            </label>
            <div className="actions">
              <ArticlePreview />
              <button name="action" value="draft" className="secondary">
                <T text={"Simpan draf"} />
              </button>
              <button name="action" value="publish">
                <T text={"Terbitkan"} />
              </button>
              {post && (
                <Link href="/admin">
                  <T text={"Batal"} />
                </Link>
              )}
            </div>
          </form>
          {post && user && user.role !== "editor" && (
            <details key={post.version}>
              <summary>
                <T text={"Hapus tulisan"} />
              </summary>
              <form action={save}>
                <input type="hidden" name="slug" value={post.slug} />
                <input type="hidden" name="version" value={post.version} />
                <input type="hidden" name="action" value="delete" />
                <label className="check">
                  <input name="confirm" type="checkbox" value="yes" required />
                  Hapus permanen tulisan “{post.title}” dari situs dan dasbor
                </label>
                <button type="submit">
                  <T text={"Ya, hapus tulisan"} />
                </button>
              </form>
            </details>
          )}
          <h2 id="posts">
            <T text={"Semua tulisan"} />
          </h2>
          <div className="postLibrary">
            {posts.map((p) => (
              <div key={p.slug}>
                <span data-published={p.published}>
                  <T
                    text={
                      scheduled(p)
                        ? "Terjadwal · " +
                          new Date(p.publishAt!).toLocaleString("id-ID", {
                            timeZone: "Asia/Jakarta",
                          }) +
                          " WIB"
                        : p.published
                          ? "Terbit"
                          : "Draf"
                    }
                  />
                </span>
                <Link href={"/admin?edit=" + p.slug + "#editor"}>
                  {p.title}
                </Link>
                {p.published && !scheduled(p) && (
                  <Link
                    href={"/berita/" + p.slug}
                    target="_blank"
                    aria-label={"Lihat " + p.title}
                  >
                    <T text={"Lihat ↗"} />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
