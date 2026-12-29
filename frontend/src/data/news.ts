import "server-only";
import { publicSite, dashboard, manage } from "./api";
export type Post = {
  slug: string;
  title: string;
  body: string;
  category: "Berita" | "Pengumuman" | "Prestasi" | "Ekstrakurikuler";
  date: string;
  published: boolean;
  publishAt?: string;
  source?: string;
  photoId?: string;
  version: string;
};

export async function publishedPosts() {
  return (await publicSite()).posts
    .filter(
      (p) =>
        p.published && (!p.publishAt || Date.parse(p.publishAt) <= Date.now()),
    )
    .sort((a, b) =>
      (b.publishAt ?? b.date).localeCompare(a.publishAt ?? a.date),
    );
}

export function dateLabel(date: string) {
  return new Date(date + "T00:00:00Z").toLocaleDateString("id-ID", {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  });
}

export async function allPosts() {
  return (await dashboard())?.posts ?? [];
}
export const savePost = (d: FormData) => manage("posts", d);
