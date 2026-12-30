import { T } from "@/components/Language";
import Link from "next/link";
import { facilities } from "@/data/public-content";
import SchoolPage from "@/components/SchoolPage";
import SchoolCollection from "@/components/SchoolCollection";
export const metadata = { title: "Fasilitas sekolah" };
export default async function Facilities() {
  const list = await facilities();
  return (
    <SchoolPage title="Fasilitas sekolah" back="/profil">
      {list.length ? (
        <SchoolCollection items={list} />
      ) : (
        <div className="emptyGallery">
          <p>
            <T text={"Informasi fasilitas sekolah belum diterbitkan."} />
          </p>
          <Link href="/kontak">
            <T text={"Hubungi sekolah →"} />
          </Link>
        </div>
      )}
    </SchoolPage>
  );
}
