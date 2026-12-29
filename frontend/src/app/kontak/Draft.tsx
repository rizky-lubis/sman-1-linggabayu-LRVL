"use client";
import { T } from "@/components/Language";

export default function Draft({ email }: { email: string }) {
  return (
    <form
      method="post"
      action={"mailto:" + email}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        window.location.href =
          "mailto:" +
          email +
          "?subject=" +
          encodeURIComponent(String(data.get("subject"))) +
          "&body=" +
          encodeURIComponent(String(data.get("body")));
      }}
    >
      <label>
        <T text={"Subjek"} />
        <input
          required
          maxLength={80}
          name="subject"
          placeholder="Topik pesan"
        />
      </label>
      <label>
        <T text={"Pesan"} />
        <textarea
          required
          name="body"
          placeholder="Tulis pesan untuk sekolah"
          rows={5}
          maxLength={600}
        />
      </label>
      <p>
        <T
          text={
            "Hindari mencantumkan NIK, nomor kartu keluarga, atau data pribadi siswa. Tekan Kirim di aplikasi email untuk menyelesaikan pengiriman. Jika aplikasi tidak terbuka, salin pesan dan alamat email sekolah."
          }
        />
      </p>
      <button>
        <T text={"Buka aplikasi email ↗"} />
      </button>
    </form>
  );
}
