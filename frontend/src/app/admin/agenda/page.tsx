import { T } from "@/components/Language";
import Link from "next/link";
import { redirect } from "next/navigation";
import { allowed } from "@/data/access";
import { events } from "@/data/office";
import { eventAction } from "../operations";
import { Feedback, Identity, Remove } from "../Tools";
export const metadata = { title: "Kelola agenda" };
export default async function Agenda({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; status?: string }>;
}) {
  if (!(await allowed())) redirect("/admin");
  const { edit, status } = await searchParams,
    list = await events(),
    item = list.find((a) => a.id === edit);
  return (
    <section className="paper manage work">
      <small>
        <T text={"Kegiatan sekolah"} />
      </small>
      <h1>
        <T text={"Kelola agenda"} />
      </h1>
      <Feedback status={status} />
      <Link href="/agenda">
        <T text={"Lihat kalender publik ↗"} />
      </Link>
      <form action={eventAction} key={item?.version || "new"}>
        <h2>
          <T text={item ? "Edit kegiatan" : "Tambah kegiatan"} />
        </h2>
        <Identity item={item} />
        <label>
          <T text={"Nama kegiatan"} />
          <input
            name="title"
            required
            maxLength={140}
            defaultValue={item?.title}
          />
        </label>
        <div className="officePair">
          <label>
            <T text={"Tanggal"} />
            <input
              type="date"
              name="date"
              required
              min="2000-01-01"
              max="2099-12-31"
              defaultValue={item?.date}
            />
          </label>
          <label>
            <T text={"Jam mulai (WIB, opsional)"} />
            <input type="time" name="time" defaultValue={item?.time} />
          </label>
        </div>
        <label>
          <T text={"Tempat"} />
          <input name="place" maxLength={140} defaultValue={item?.place} />
        </label>
        <label>
          <T text={"Keterangan"} />
          <textarea
            name="note"
            rows={3}
            maxLength={1500}
            defaultValue={item?.note}
          />
        </label>
        <button>
          <T text={"Simpan dan terbitkan"} />
        </button>{" "}
        {item && (
          <Link href="/admin/agenda">
            <T text={"Batal"} />
          </Link>
        )}
      </form>
      <h2>
        <T text={"Daftar agenda ("} />
        {list.length})
      </h2>
      {list.map((a) => (
        <div className="officeItem" key={a.version}>
          <div>
            <small>
              {a.date} {a.time}
            </small>
            <br />
            <strong>{a.title}</strong>
          </div>
          <Link href={"/admin/agenda?edit=" + a.id}>Edit</Link>
          <Remove item={a} action={eventAction} label={a.title} />
        </div>
      ))}
    </section>
  );
}
