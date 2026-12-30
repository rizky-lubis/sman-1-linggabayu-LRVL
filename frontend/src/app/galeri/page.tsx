import { T } from "@/components/Language";
import SchoolPage from "@/components/SchoolPage";
import Link from "next/link";
import { media } from "@/data/public-content";
import Gallery from "@/components/Gallery";
export const metadata = { title: "Galeri kegiatan" };
export default async function GalleryPage() {
  const { photos } = await media();
  return (
    <SchoolPage title="Galeri kegiatan">
      <div className="photoAlbum">
        {photos.length ? (
          <Gallery photos={photos} />
        ) : (
          <div className="emptyGallery">
            <p>
              <T text={"Belum ada foto kegiatan yang diterbitkan."} />
            </p>
            <Link href="/berita">
              <T text={"Baca kabar sekolah →"} />
            </Link>
          </div>
        )}
      </div>
    </SchoolPage>
  );
}
