import Link from "next/link";
import Counter from "@/components/Counter";
import { Motion } from "@/components/Experience";
import "./globals.css";
import "./enhancements.css";
import "./office.css";
import "./identity.css";
import "./campus.css";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { profile } from "@/data/profile";
import { media } from "@/data/media";
import { photoUrl, defaults } from "@/data/photos";
export const dynamic = "force-dynamic";
async function logoUrl() {
  const logo = (await media()).logo;
  return logo ? photoUrl(logo) : defaults.logo;
}
export async function generateMetadata() {
  const s = await profile();
  return {
    title: {
      default: s.name + " | " + s.region,
      template: "%s | " + s.name,
    },
    description:
      "Profil, pengumuman, berita, dan informasi penerimaan murid baru " +
      s.name +
      ", " +
      s.region +
      ".",
    icons: { icon: await logoUrl() },
  };
}
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const logo = await logoUrl(),
    school = await profile();
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{const theme=localStorage.getItem("school-theme");if(theme==="light"||theme==="dark")document.documentElement.dataset.theme=theme}catch{}',
          }}
        />
      </head>
      <body>
        <a className="skip" href="#isi">
          Lewati navigasi
        </a>

        <div className="schoolStrip">
          <div className="wrap">
            <span>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.6" />
              </svg>
              {school.village}, {school.region}
            </span>
            <Link href="/agenda">Kalender sekolah</Link>
            <Link href="/berita?jenis=Pengumuman">Pengumuman</Link>
            <Link href="/kontak">Hubungi kami ↗</Link>
          </div>
        </div>
        <Navbar logo={logo} name={school.name} region={school.region} />
        <Counter />
        <Motion />
        <main id="isi">{children}</main>
        <Footer logo={logo} />
      </body>
    </html>
  );
}
