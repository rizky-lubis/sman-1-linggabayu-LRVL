import { T } from "@/components/Language";
import styles from "../../profil/profile.module.css";
import "@/components/information.css";
import ShareArticle from "@/components/ShareArticle";
import Image from "next/image";
import { media } from "@/data/public-content";
import { photoUrl } from "@/data/photos";
import { notFound } from "next/navigation";
import Link from "next/link";
import { publishedPosts, dateLabel } from "@/data/public-content";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
async function get({ params }: Props) {
  const { slug } = await params;
  return (await publishedPosts()).find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const post = await get(props);
  const description = post.body.replace(/\s+/g, " ").slice(0, 155);
  return {
    title: post.title,
    description,
    openGraph: { type: "article", title: post.title, description },
  };
}
export default async function Detail(props: Props) {
  const post = await get(props);
  const related = (await publishedPosts())
    .filter((p) => p.slug !== post.slug)
    .sort(
      (a, b) =>
        Number(b.category === post.category) -
        Number(a.category === post.category),
    )
    .slice(0, 3);
  const photo = post.photoId
    ? (await media()).photos.find((p) => p.id === post.photoId)
    : undefined;
  return (
    <article className={"wrap " + styles.page}>
      <Link href="/berita">
        <T text={"← Berita dan pengumuman"} />
      </Link>
      <div className="articleHero">
        <small className="newsKicker">
          <T text={post.category} /> · {dateLabel(post.date)} ·{" "}
          {Math.max(1, Math.ceil(post.body.trim().split(/\s+/).length / 210))}{" "}
          min
        </small>
        <h1>{post.title}</h1>
      </div>
      {photo && (
        <figure className="newsPhoto">
          <Image
            unoptimized
            loading="eager"
            width={960}
            height={540}
            src={photoUrl(photo.id)}
            alt={photo.title}
          />
          <figcaption>{photo.title}</figcaption>
        </figure>
      )}
      <div className="articleBody">
        <p style={{ whiteSpace: "pre-wrap" }}>{post.body}</p>
        {post.source && (
          <p>
            <a href={post.source}>
              {post.source.startsWith("https://www.facebook.com/")
                ? "Dokumentasi OSIS di Facebook"
                : "Sumber Pemerintah Provinsi Sumatera Utara"}{" "}
              ↗
            </a>
          </p>
        )}
        <ShareArticle title={post.title} />
        <Link href="/berita">
          <T text={"← Semua tulisan"} />
        </Link>
      </div>
      {related.length > 0 && (
        <aside className="docList">
          <h2>
            <T text={"Baca juga"} />
          </h2>
          {related.map((p) => (
            <Link key={p.slug} href={"/berita/" + p.slug}>
              {p.title} →
            </Link>
          ))}
        </aside>
      )}
    </article>
  );
}
