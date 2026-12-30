import { T } from "@/components/Language";
import Link from "next/link";
import Image from "next/image";
import { profile } from "@/data/public-content";
import { media } from "@/data/public-content";
import { photoUrl } from "@/data/photos";
import styles from "../profile.module.css";
export const metadata = { title: "Sambutan kepala sekolah" };
export default async function Page() {
  const school = await profile(),
    { portrait } = await media();
  const paragraphs = school.welcome
    .trim()
    .split(/\r?\n\s*\r?\n/)
    .filter(Boolean);
  return (
    <article className={"wrap " + styles.page}>
      <div className={styles.intro}>
        <Link href="/profil">
          <T text={"← Profil sekolah"} />
        </Link>
        <h1>
          <T text={"Sambutan kepala sekolah"} />
        </h1>
      </div>
      <section className={styles.vision} aria-label="Kepala sekolah">
        <div className={styles.statement}>
          <h2>
            <T text={"Kepala sekolah"} />
          </h2>
          <p>{school.principal}</p>
          <div className={styles.schoolName}>{school.name}</div>
        </div>
        {portrait && (
          <figure className={styles.portrait}>
            <Image
              src={photoUrl(portrait)}
              alt="Dokumentasi kepala sekolah"
              width={960}
              height={540}
              unoptimized
              loading="eager"
            />
          </figure>
        )}
      </section>
      <div className={styles.letter}>
        {paragraphs.map((text, i) => (
          <p key={i}>{text}</p>
        ))}
        {school.principal && (
          <div className={styles.signature}>
            <strong>{school.principal}</strong>
            <span>
              <T text={"Kepala"} /> {school.name}
            </span>
          </div>
        )}
        <div className={styles.links}>
          <Link href="/berita">
            <T text={"Kabar sekolah →"} />
          </Link>
          <Link href="/kontak">
            <T text={"Hubungi sekolah →"} />
          </Link>
        </div>
      </div>
    </article>
  );
}
