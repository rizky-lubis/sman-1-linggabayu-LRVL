import { facilities, media } from "@/data/media";
import SchoolPage from "@/components/SchoolPage";
import Tour from "./Tour";
import { photoUrl, defaults } from "@/data/photos";
import { profile } from "@/data/profile";
export default async function Page() {
  const [m, f, s] = await Promise.all([media(), facilities(), profile()]);
  return (
    <SchoolPage title="Tur sekolah">
      <Tour
        stops={[
          {
            name: s.name,
            description: s.description,
            src: m.hero ? photoUrl(m.hero) : defaults.hero,
          },
          ...f.map((p) => ({
            name: p.name,
            description: p.description,
            src: photoUrl(p.image),
          })),
          ...m.photos
            .slice(0, 3)
            .map((p) => ({
              name: p.title,
              description: p.category,
              src: photoUrl(p.id),
            })),
        ]}
      />
    </SchoolPage>
  );
}
