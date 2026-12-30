import { T } from "@/components/Language";
import Link from "next/link";
import { events, today } from "@/data/public-content";
import Calendar from "./Calendar";
import styles from "../profil/profile.module.css";
import "./agenda.css";
export const metadata = { title: "Agenda sekolah" };
export default async function Page() {
  return (
    <section className={"wrap " + styles.page}>
      <div className={styles.intro}>
        <Link href="/">
          <T text={"← Beranda"} />
        </Link>
        <h1>
          <T text={"Agenda sekolah"} />
        </h1>
      </div>
      <a className="calendarDownload" href="/dokumen/agenda" download>
        <T text="Kalender pendidikan (.ics)" /> ↓
      </a>
      <Calendar items={await events()} today={today()} />
    </section>
  );
}
