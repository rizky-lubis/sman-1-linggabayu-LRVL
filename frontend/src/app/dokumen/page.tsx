import { T } from "@/components/Language";
import SchoolPage from "@/components/SchoolPage";
import { services } from "@/data/services";
import Link from "next/link";
export default async function Documents() {
  const { docs = [] } = await services();
  return (
    <SchoolPage title="Pusat unduhan">
      <div className="docList">
        {docs.map((d) => (
          <a key={d.id} href={d.url} rel="noreferrer">
            {d.title} ↗
          </a>
        ))}
        <a download href="/dokumen/agenda">
          <T text={"Kalender pendidikan (.ics) ↓"} />
        </a>
        <Link href="/ppdb">
          <T text={"Panduan penerimaan murid →"} />
        </Link>
      </div>
    </SchoolPage>
  );
}
