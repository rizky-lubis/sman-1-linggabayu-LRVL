import { after } from "next/server";
import { notify } from "@/data/push";
import { T } from "@/components/Language";
import { LanguageProvider } from "@/components/Language";
import { cookies } from "next/headers";
import { publishedPosts } from "@/data/public-content";
import SchoolTools, { LanguageShortcut } from "@/components/SchoolTools";

import Link from "next/link";
import Counter from "@/components/Counter";
import { Motion } from "@/components/Experience";
import "./globals.css";
import "./enhancements.css";
import "./office.css";
import "./identity.css";
import "./campus.css";
import "./services.css";
import "./refinement.css";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { profile } from "@/data/public-content";
import { media } from "@/data/public-content";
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
  const en = (await cookies()).get("school-lang")?.value === "en";
  const posts = await publishedPosts();
  after(async () => {
    if (
      posts.some(
        (p) =>
          p.category === "Pengumuman" &&
          p.publishAt &&
          Date.now() - Date.parse(p.publishAt) < 86400000,
      )
    )
      await notify();
  });
  const alerts = posts
    .filter((p) => p.category === "Pengumuman")
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)
    .map(({ slug, title, version }) => ({ slug, title, version }));
  const logo = await logoUrl(),
    school = await profile();
  return (
    <html lang={en ? "en" : "id"} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{for(let i=0;i<3;i++)if(localStorage.getItem("access"+i)==="true")document.documentElement.classList.add("access"+i);const theme=localStorage.getItem("school-theme");if(theme==="light"||theme==="dark")document.documentElement.dataset.theme=theme}catch{}',
          }}
        />
      </head>
      <body>
        <LanguageProvider en={en}>
          <a className="skip" href="#isi">
            <T text={"Lewati navigasi"} />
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
              <Link href="/agenda">
                <T text={"Kalender sekolah"} />
              </Link>
              <Link href="/berita?jenis=Pengumuman">
                <T text={"Pengumuman"} />
              </Link>
              <Link href="/kontak">
                <T text={"Hubungi kami ↗"} />
              </Link>
              <LanguageShortcut />
            </div>
          </div>
          <Navbar
            tools={<SchoolTools alerts={alerts} />}
            logo={logo}
            name={school.name}
            region={school.region}
          />
          <Counter />
          <Motion />
          <main id="isi">{children}</main>
          <Footer logo={logo} />
        </LanguageProvider>
      </body>
    </html>
  );
}
