import { cookies } from "next/headers";
import { T } from "@/components/Language";
import NewsFeed from "./NewsFeed";
import SchoolPage from "@/components/SchoolPage";
import { publishedPosts } from "@/data/public-content";
import Link from "next/link";
export const metadata = { title: "Berita dan pengumuman" };
export default async function News({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; jenis?: string }>;
}) {
  const en = (await cookies()).get("school-lang")?.value === "en";
  const params = await searchParams;
  const q = String(params.q ?? "")
    .trim()
    .slice(0, 100);
  const jenis = [
    "Berita",
    "Pengumuman",
    "Prestasi",
    "Ekstrakurikuler",
  ].includes(String(params.jenis))
    ? String(params.jenis)
    : "";
  const posts = (await publishedPosts()).filter(
    (p) =>
      (!jenis || p.category === jenis) &&
      (p.title + " " + p.body).toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <SchoolPage title="Berita dan pengumuman">
      <form action="/berita" className="actions staffSearch" key={q + jenis}>
        <input
          aria-label={en ? "Search term" : "Kata kunci"}
          maxLength={100}
          name="q"
          type="search"
          placeholder={en ? "Search news…" : "Cari informasi…"}
          defaultValue={q}
        />
        <select
          name="jenis"
          aria-label={en ? "Category" : "Kategori"}
          defaultValue={jenis}
        >
          <option value="">
            <T text={"Semua kategori"} />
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
          <option value="Berita">
            <T text={"Berita"} />
          </option>
        </select>
        <button>
          <T text={"Cari"} />
        </button>
        {(jenis || q) && (
          <Link href="/berita">
            <T text={"Atur ulang"} />
          </Link>
        )}
      </form>
      {posts.length ? (
        <NewsFeed posts={posts} />
      ) : (
        <div className="emptyGallery">
          {q || jenis
            ? "Tidak ada tulisan yang cocok. Coba kata kunci atau kategori lain."
            : "Belum ada tulisan untuk ditampilkan."}
        </div>
      )}
    </SchoolPage>
  );
}
