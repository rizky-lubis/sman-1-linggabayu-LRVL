import { publishedPosts } from "@/data/news";
export const dynamic = "force-dynamic";
export async function GET() {
  const items = (await publishedPosts())
    .filter((p) => p.category === "Pengumuman")
    .slice(0, 3)
    .map(({ title, slug, version }) => ({ title, slug, version }));
  return Response.json(items, {
    headers: { "Cache-Control": "public, max-age=0, s-maxage=30" },
  });
}
