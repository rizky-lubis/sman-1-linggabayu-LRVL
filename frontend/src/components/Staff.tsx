import { cookies } from "next/headers";
import { T } from "@/components/Language";
import Image from "next/image";
import Link from "next/link";
import { staffList, type Member } from "@/data/media";
import { photoUrl } from "@/data/photos";

export type Query = {
  q?: string;
  jenis?: string;
  edit?: string;
  status?: string;
};
export async function filterStaff(params: Query, localize = false) {
  const all = localize
    ? await (await import("@/data/public-content")).staffList()
    : await staffList();
  const q = String(params.q ?? "")
    .trim()
    .slice(0, 100);
  const group =
    params.jenis === "Guru" || params.jenis === "Tenaga Kependidikan"
      ? params.jenis
      : "";
  const results = all.filter(
    (m) =>
      (!group || m.group === group) &&
      [m.name, m.position, m.subject]
        .join(" ")
        .toLocaleLowerCase("id")
        .includes(q.toLocaleLowerCase("id")),
  );
  return { all, results, q, group };
}
export async function Search({
  q,
  group,
  admin = false,
}: {
  q: string;
  group: string;
  admin?: boolean;
}) {
  const en = (await cookies()).get("school-lang")?.value === "en";
  const path = admin ? "/admin/guru" : "/guru#daftar";
  return (
    <form className="actions staffSearch" key={q + group} action={path}>
      <input
        type="search"
        name="q"
        aria-label={
          en
            ? "Search by name, role or subject"
            : "Cari nama, jabatan atau mata pelajaran"
        }
        placeholder={en ? "Name, role or subject" : "Nama, jabatan, atau mapel"}
        defaultValue={q}
        maxLength={100}
      />
      <select
        name="jenis"
        aria-label={en ? "Staff group" : "Jenis pegawai"}
        defaultValue={group}
      >
        <option value="">
          <T text={"Semua"} />
        </option>
        <option value="Guru">
          <T text={"Guru"} />
        </option>
        <option value="Tenaga Kependidikan">
          <T text={"Tenaga Kependidikan"} />
        </option>
      </select>
      <button>
        <T text={"Cari"} />
      </button>
      {(q || group) && (
        <Link href={path}>
          <T text={"Atur ulang"} />
        </Link>
      )}
    </form>
  );
}
export function Portrait({ member: m }: { member: Member }) {
  return (
    <div className="staffPortrait">
      {m.image ? (
        <Image
          alt={"Foto " + m.name}
          src={photoUrl(m.image)}
          unoptimized
          fill
        />
      ) : (
        <span aria-hidden>
          {m.name
            .split(",")[0]
            .split(/\s+/)
            .slice(0, 2)
            .map((w) => w[0])
            .join("")
            .toUpperCase()}
        </span>
      )}
    </div>
  );
}
