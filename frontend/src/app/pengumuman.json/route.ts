import { publishedPosts } from "@/data/public-content";
export const dynamic = "force-dynamic";
export async function GET() {
  const items = (await publishedPosts())
    .filter((p) => p.category === "Pengumuman")
    .slice(0, 3)
    .map(({ title, slug, version }) => ({ title, slug, version }));
  return Response.json(items, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
