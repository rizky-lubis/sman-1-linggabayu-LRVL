import { T } from "@/components/Language";
import Notice from "@/app/admin/Notice";
import { dateLabel } from "@/data/news";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authorized } from "../actions";
import { Picker, Submit } from "../media/Picker";
import { achievements } from "@/data/media";
import { photoUrl } from "@/data/photos";
import { updateAchievement } from "./actions";

export const metadata = {
  title: "Kelola prestasi",
  robots: { index: false, follow: false },
};
const messages: Record<string, string> = {
  added: "Prestasi siswa sudah diterbitkan.",
  edited: "Perubahan sudah disimpan.",
  deleted: "Prestasi siswa dan fotonya sudah dihapus.",
  conflict: "Data telah berubah. Periksa kembali daftar prestasi.",
  confirm: "Konfirmasi penghapusan terlebih dahulu.",
  invalid: "Lengkapi data siswa dan lomba dengan tanggal yang valid.",
  image: "Pilih satu foto JPG, PNG atau WebP statis hingga 50 megapiksel.",
  size: "Ukuran foto melebihi 8 MB.",
  disk: "Gagal menyimpan. Periksa ruang dan izin penyimpanan server.",
};
export default async function ManageAchievements({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; status?: string }>;
}) {
  if (!(await authorized())) redirect("/admin");
  const { edit, status } = await searchParams;
  const list = await achievements();
  const selected = list.find((item) => item.id === edit);
  return (
    <section className="paper manage">
      <Link href="/admin">
        <T text={"← Pengelola sekolah"} />
      </Link>
      <h1>
        <T text={"Prestasi siswa"} />
      </h1>
      <div className="actions">
        <Link href="/prestasi" target="_blank">
          <T text={"Lihat halaman publik ↗"} />
        </Link>
        <a
          href="https://www.facebook.com/profile.php?id=100079764558308"
          target="_blank"
          rel="noopener"
        >
          <T text={"Cek pengumuman OSIS ↗"} />
        </a>
        <Link href="#daftar">
          <T text={"Daftar prestasi ("} />
          {list.length}) ↓
        </Link>
      </div>
      {status && Object.hasOwn(messages, status) && (
        <Notice key={status} status={status}>
          <T text={messages[status]} />
        </Notice>
      )}
      {edit && !selected ? (
        <p>
          <T text={"Prestasi tidak ditemukan."} />{" "}
          <Link href="/admin/prestasi">
            <T text={"Kembali"} />
          </Link>
        </p>
      ) : (
        <>
          <h2>
            <T text={selected ? "Edit prestasi" : "Tambah prestasi"} />
          </h2>
          <form
            action={updateAchievement}
            key={selected?.version ?? "new"}
            className="facilityForm"
          >
            <input type="hidden" name="action" value="save" />
            <input type="hidden" name="id" value={selected?.id ?? ""} />
            <input
              type="hidden"
              name="version"
              value={selected?.version ?? ""}
            />

            {(
              [
                ["student", "Nama siswa atau tim", 200],
                ["competition", "Nama perlombaan", 240],
                ["rank", "Peringkat", 80],
                ["level", "Tingkat perlombaan", 100],
              ] as const
            ).map(([key, label, max]) => (
              <label key={key}>
                <T text={label} />
                <input
                  name={key}
                  required
                  maxLength={max}
                  defaultValue={selected?.[key]}
                  list={key === "level" ? "levels" : undefined}
                />
              </label>
            ))}
            <datalist id="levels">
              {[
                "Sekolah",
                "Kecamatan",
                "Kabupaten",
                "Provinsi",
                "Nasional",
                "Internasional",
              ].map((l) => (
                <option key={l} value={l} />
              ))}
            </datalist>
            <label>
              <T text={"Tanggal perlombaan"} />
              <input
                type="date"
                required
                name="date"
                defaultValue={selected?.date}
              />
            </label>
            <Picker
              kind="photo"
              current={selected ? photoUrl(selected.image, true) : undefined}
            />
            <p>
              <T
                text={
                  "Gunakan foto prestasi yang diizinkan untuk publikasi dalam format JPG, PNG atau WebP hingga 8 MB."
                }
              />{" "}
              <T
                text={
                  selected
                    ? "Biarkan pilihan berkas kosong untuk mempertahankan foto lama."
                    : "Data akan langsung tampil di situs."
                }
              />
            </p>
            <div className="actions">
              <Submit
                text={selected ? "Simpan perubahan" : "Tambah dan terbitkan"}
              />
              {selected && (
                <Link href="/admin/prestasi">
                  <T text={"Batal"} />
                </Link>
              )}
            </div>
          </form>
        </>
      )}
      <h2 id="daftar">
        <T text={"Daftar prestasi"} />
      </h2>
      {!list.length && (
        <p>
          <T text={"Belum ada prestasi yang ditambahkan."} />
        </p>
      )}
      {list.map((item) => (
        <section className="photoEntry facilityEntry" key={item.version}>
          <Image
            unoptimized
            width={144}
            height={104}
            src={photoUrl(item.image, true)}
            alt={item.student}
          />
          <div>
            <h3>{item.student}</h3>
            <strong>
              {item.rank} · {item.competition}
            </strong>
            <p>
              {item.level} · {dateLabel(item.date)}
            </p>
            <Link href={"/admin/prestasi?edit=" + item.id}>Edit</Link>
            <details>
              <summary>
                <T text={"Hapus"} />
              </summary>
              <form action={updateAchievement}>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="version" value={item.version} />
                <input type="hidden" name="action" value="delete" />
                <label className="check">
                  <input type="checkbox" required name="confirm" value="yes" />
                  <T text={"Hapus permanen"} /> {item.student}{" "}
                  <T text={"beserta fotonya"} />
                </label>
                <Submit text="Ya, hapus prestasi" />
              </form>
            </details>
          </div>
        </section>
      ))}
    </section>
  );
}
