import { T } from "@/components/Language";
import Link from "next/link";
import styles from "@/app/profil/profile.module.css";
import "./school-page.css";
import "./information.css";
export default function SchoolPage({
  title,
  back = "/",
  news,
  children,
}: {
  title: string;
  back?: string;
  news?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={"wrap schoolPage " + styles.page}>
      <div className={styles.intro}>
        <div className="schoolTrail">
          <Link href={back}>
            ←{" "}
            <T
              text={
                back === "/"
                  ? "Beranda"
                  : back === "/berita"
                    ? "Berita dan pengumuman"
                    : "Profil sekolah"
              }
            />
          </Link>
          {news && (
            <Link href={"/berita?jenis=" + news}>
              <T text={"Berita " + news.toLocaleLowerCase("id")} /> →
            </Link>
          )}
        </div>
        <h1>
          <T text={title} />
        </h1>
      </div>
      {children}
    </section>
  );
}
