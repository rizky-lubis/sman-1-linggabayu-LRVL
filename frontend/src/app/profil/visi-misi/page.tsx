import { T } from "@/components/Language";
import CampusPhoto from "@/components/CampusPhoto";
import Link from "next/link";
import { profile } from "@/data/public-content";
import styles from "../profile.module.css";

export const metadata = { title: "Visi dan misi" };

export default async function Page() {
  const school = await profile();
  const missions = school.misi
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  return (
    <article className={"wrap " + styles.page}>
      <div className={styles.intro}>
        <Link href="/profil">
          <T text={"← Profil sekolah"} />
        </Link>
        <h1>
          <T text={"Visi dan misi"} />
        </h1>
      </div>
      <section className={styles.vision} aria-labelledby="vision">
        <div className={styles.statement}>
          <h2 id="vision">
            <T text={"Visi sekolah"} />
          </h2>
          <p>{school.visi}</p>
        </div>
        <CampusPhoto section="vision" />
      </section>
      <section className={styles.missions} aria-labelledby="missions">
        <h2 id="missions">
          <T text={"Misi sekolah"} />
        </h2>
        <ol role="list">
          {missions.map((mission, index) => (
            <li key={index}>
              <span aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p>{mission}</p>
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}
