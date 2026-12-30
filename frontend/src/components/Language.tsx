"use client";
import adminEnglish from "./admin-en";
import { createContext, useContext } from "react";
const english: Record<string, string> = {
  "SPMB · Layanan sekolah": "Admissions · School services",
  "Formulir ini membantu sekolah menghubungi calon murid. Untuk mengikuti seleksi resmi, lengkapi pendaftaran melalui":
    "This form lets the school contact prospective students. To apply for official admission, complete registration on the",
  "portal SPMB Sumut": "North Sumatra admissions portal",
  "Formulir diterima. Simpan nomor kontak sekolah untuk tindak lanjut.":
    "We received your form. Keep the school’s contact details for follow-up.",
  "Hubungi sekolah": "Contact the school",
  "Formulir gagal dikirim. Periksa data atau hubungi sekolah.":
    "We could not send the form. Check your details or contact the school.",
  "Nama lengkap calon murid": "Student’s full name",
  "Asal sekolah": "Current school",
  "Nomor telepon orang tua atau wali": "Parent or guardian phone number",
  "Saya orang tua atau wali dan menyetujui penggunaan data ini oleh pengelola sekolah untuk prapendaftaran dan tindak lanjut.":
    "As the parent or guardian, I consent to the school using this information for pre-registration and follow-up.",
  "Untuk koreksi atau penghapusan data,":
    "To correct or delete your information,",
  "hubungi sekolah": "contact the school",
  "Kirim prapendaftaran": "Submit pre-registration",
  Beranda: "Home",
  Tentang: "About",
  Berita: "News",
  "Pojok Siswa": "Student life",
  Galeri: "Gallery",
  "Hubungi kami": "Contact us",
  "Profil sekolah": "School profile",
  "Guru dan tenaga kependidikan": "Teachers and staff",
  "Fasilitas sekolah": "Facilities",
  Sambutan: "Principal’s welcome",
  "Visi dan misi": "Vision and mission",
  Sejarah: "History",
  "Agenda sekolah": "School calendar",
  Pengumuman: "Announcements",
  "Prestasi siswa": "Student achievements",
  Ekstrakurikuler: "Clubs",
  "Pusat unduhan": "Downloads",
  "Tur sekolah": "Campus tour",
  Prapendaftaran: "Pre-registration",
  "Kalender sekolah": "Calendar",
  "Selamat datang di": "Welcome to",
  "Lihat berita": "View news",
  "Guru & staf": "Teachers",
  Fasilitas: "Facilities",
  Prestasi: "Awards",
  "Tentang sekolah": "About us",
  Mengenal: "Discover",
  "Sambutan kepala sekolah": "Principal’s welcome",
  "Visi dan misi sekolah": "Vision and mission",
  "Kabar sekolah": "School news",
  "Berita dan pengumuman": "News and announcements",
  "Lihat semua": "View all",
  "Baca selengkapnya": "Read more",
  "Lihat kalender": "View calendar",
  Pencapaian: "Achievements",
  "Semua prestasi": "All achievements",
  "Cerita siswa": "Student stories",
  "Pojok siswa": "Student life",
  "Momen bersama": "School life",
  "Galeri kegiatan": "Photo gallery",
  "Lihat semua foto": "View gallery",
  "Informasi SPMB": "Admissions",
  "Penerimaan murid baru": "Student admissions",
  "Panduan SPMB": "Admissions guide",
  Navigasi: "Navigation",
  Kontak: "Contact",
  "Petunjuk arah": "Directions",
  Privasi: "Privacy",
  Pengelola: "Staff login",
  Ketentuan: "Terms",
  Tema: "Theme",
  "Ikuti perangkat": "System",
  Terang: "Light",
  Gelap: "Dark",
  Tutup: "Close",
  "Temukan panduan, persyaratan, dan tautan pendaftaran SMA Negeri di Sumatera Utara.":
    "Find admission guidelines, requirements and registration links for public high schools in North Sumatra.",
  "Kalender kegiatan sekolah": "School calendar",
  "Sejarah sekolah": "School history",
  "Identitas sekolah": "School information",
  Semua: "All",
  Cari: "Search",
  "Semua tulisan": "All posts",
  "Misi sekolah": "Our mission",
  "Visi sekolah": "Our vision",
  "Lokasi sekolah": "School location",
  "Kepala sekolah": "Principal",
  "Belum ada foto kegiatan yang diterbitkan.":
    "No photos have been published yet.",
  "Prapendaftaran murid": "Student pre-registration",
  "Prapendaftaran di sekolah": "School pre-registration",
  "Prapendaftaran belum dibuka": "Pre-registration is closed",
  "Kalender pendidikan (.ics)": "School calendar (.ics)",
  "Panduan penerimaan murid": "Admissions guide",
  "Baca juga": "Related stories",
  "Lewati navigasi": "Skip to content",
  "NPSN sekolah": "School ID",
  Kembali: "Back",
  "Cari di situs": "Search site",
  Bagikan: "Share",
  "Salin tautan": "Copy link",
  "Buka portal SPMB Sumut": "Open admissions portal",
  "Agenda bulan ini": "This month",
  "Hari ini": "Today",
  "Lihat pengumuman": "View announcements",
  Sebelumnya: "Previous",
  Berikutnya: "Next",
  "Tur foto": "Photo tour",
  "Jelajahi sekolah": "Explore our school",
  "Mulai tur": "Start tour",
  "Buka fasilitas": "View facilities",
  "Pengumuman terbaru": "Latest announcements",
  "Lihat semua pengumuman": "All announcements",
  "Bahasa dan aksesibilitas": "Language and accessibility",
  "Teks besar": "Larger text",
  "Kontras tinggi": "High contrast",
  "Kurangi gerakan": "Reduce motion",
  "Tandai sudah dibaca": "Mark as read",
  "Tidak ada pengumuman.": "No announcements yet.",
  "Murid baru": "Admissions",
  Layanan: "Services",
  "Foto kegiatan": "School photos",
  "Guru dan staf": "Teachers and staff",
  "Jam layanan": "Opening hours",
  Alamat: "Address",
  Telepon: "Phone",
  "Semua kategori": "All categories",
  Lokasi: "Location",
  "Jadwal kegiatan": "Schedule",
  Pembina: "Advisor",
  "Berita sekolah": "School news",
  "Mata pelajaran": "Subject",
  Pencarian: "Search",
  "Cari berita": "Search news",
  Kegiatan: "Activities",
  Akademik: "Academic",
  Olahraga: "Sports",
  "Seni dan budaya": "Arts and culture",
  "Pengumuman sekolah": "School announcements",
  "Baca berita": "Read article",
  Jelajahi: "Explore",
  Terbaru: "Latest",
  "Kegiatan sekolah": "School activities",
  "Libur nasional": "National holiday",
  "Cuti bersama": "Collective leave",
  "Libur sekolah": "School holiday",
  Peringatan: "Observance",
  "Foto sebelumnya": "Previous photo",
  "Foto berikutnya": "Next photo",
  "Kembali ke beranda": "Back to home",
};
Object.assign(english, {
  "Halaman tidak ditemukan": "Page not found",
  "Alamat halaman mungkin sudah berubah. Gunakan pencarian untuk menemukan informasi yang Anda perlukan.":
    "The address may have changed. Use search to find the information you need.",
  "Cari informasi": "Search the site",
  "Minggu dan libur nasional": "Sundays and national holidays",
  "Sumber dan cakupan kalender": "Calendar sources and coverage",
  "Jadwal SMA mengikuti": "The high school schedule follows the",
  "kalender pendidikan Sumatera Utara 2026/2027":
    "North Sumatra academic calendar for 2026/2027",
  ". Rentang asesmen menunjukkan periode pelaksanaan. Jadwal tiap kelas mengikuti pengumuman sekolah.":
    ". Assessment dates indicate a time window. Check school announcements for the class schedule.",
  "Libur nasional dan cuti bersama mengacu pada SKB 3 Menteri":
    "National holidays and collective leave follow the joint ministerial decrees for",
  dan: "and",
  ". Hari peringatan tidak otomatis menjadi hari libur.":
    ". Observances are not necessarily days off.",
  "· WIB": "· WIB",
  "Hari libur nasional dan peringatan tersedia untuk 2026 dan 2027.":
    "National holidays and observances are available for 2026 and 2027.",
  "+ Google Calendar": "+ Google Calendar",
  "Lihat seluruh bulan": "View the full month",
  Agenda: "Calendar",
  "Belum ada tulisan untuk ditampilkan.": "No articles to display yet.",
  "Atur ulang": "Reset",
  "Tidak ada kegiatan yang cocok. Coba kata kunci lain.":
    "No activities match. Try another search.",
  "Daftar ekstrakurikuler belum diterbitkan.":
    "The list of clubs is not available yet.",
  "Hubungi sekolah": "Contact the school",
  "Informasi fasilitas sekolah belum diterbitkan.":
    "Information about facilities is not available yet.",
  "Baca kabar sekolah": "Read school news",
  "Direktori sekolah": "School directory",
  "Tidak ada data yang cocok. Coba kata kunci atau kategori lain.":
    "No results. Try another keyword or category.",
  "Daftar guru dan tenaga kependidikan belum diterbitkan.":
    "The staff directory is not available yet.",
  "Kebijakan privasi": "Privacy policy",
  "Pengunjung dapat membaca informasi tanpa akun. Kata kunci pencarian masuk ke alamat halaman dan dapat tercatat pada log server. Hindari memasukkan data pribadi.":
    "Visitors can browse without an account. Search terms appear in the URL and may be recorded in server logs. Avoid entering personal information.",
  "Formulir kontak membuka aplikasi email di perangkat Anda. Situs tidak menyimpan isi formulir. Jika Anda mengirim email, sekolah menerima alamat pengirim dan isi pesan melalui layanan email.":
    "The contact form opens your email app. The site does not store your message. If you send an email, the school receives your address and message through its email service.",
  "Untuk menghitung pengunjung dan tampilan halaman, situs menyimpan kode acak harian di browser. Server mencatat sidik kode hari berjalan dan ringkasan hingga 30 hari tanpa alamat IP atau riwayat halaman dalam statistik. Statistik menghormati pengaturan Do Not Track. Pilihan tema tersimpan di browser Anda.":
    "To count visitors and page views, the site stores a daily random code in your browser. The server keeps a fingerprint of the current day's code and up to 30 days of totals without IP addresses or browsing history in the statistics. Analytics respects Do Not Track. Your browser stores your theme preference.",
  "Pengelola menggunakan cookie sesi selama satu jam. Situs eksternal, termasuk Google Maps dan SPMB, memiliki kebijakan masing-masing.":
    "Administrators use a one-hour session cookie. External sites, including Google Maps and the admissions portal, have their own policies.",
  Subjek: "Subject",
  Pesan: "Message",
  "Hindari mencantumkan NIK, nomor kartu keluarga, atau data pribadi siswa. Tekan Kirim di aplikasi email untuk menyelesaikan pengiriman. Jika aplikasi tidak terbuka, salin pesan dan alamat email sekolah.":
    "Do not include national ID numbers, family card numbers or student personal data. Press Send in your email app. If it does not open, copy the message and school email address.",
  "Buka aplikasi email": "Open email app",
  "Buka Google Maps": "Open Google Maps",
  "Email sekolah": "School email",
  "Kegiatan di Facebook": "Activities on Facebook",
  "Kirim pesan": "Send a message",
  "SPMB Sumatera Utara": "North Sumatra admissions",
  "Jenjang SMA · NPSN": "Senior high school · NPSN",
  "Persiapan pendaftaran": "Preparing to apply",
  "Jadwal dan persyaratan": "Dates and requirements",
  "Informasi 2026/2027 tersedia sebagai arsip. Jadwal berikutnya belum dimuat di situs sekolah. Periksa tahun ajaran di portal provinsi.":
    "The 2026/2027 information is archived. The next schedule has not been posted. Check the academic year on the provincial portal.",
  "Berkas pendaftaran hanya diunggah melalui portal provinsi. Jika mengalami kendala,":
    "Only upload application documents through the provincial portal. If you need help,",
  "hubungi sekolah": "contact the school",
  "Semua tahun": "All years",
  "Semua tingkat": "All levels",
  "Tidak ada prestasi yang cocok. Coba ubah pencarian.":
    "No achievements match. Try a different search.",
  "Belum ada prestasi yang diterbitkan.":
    "No achievements have been posted yet.",
  "Kirim informasi prestasi ke sekolah": "Submit an achievement",
  "Data Kemendikdasmen": "Ministry of Education data",
  "Lokasi dan kontak": "Location and contact",
  "Ketentuan penggunaan": "Terms of use",
  "Periksa tanggal pengumuman dan tahun ajaran sebelum menggunakan informasi di situs ini. Untuk pendaftaran murid, ikuti petunjuk pada":
    "Check announcement dates and the academic year before using this information. For admissions, follow the instructions on the",
  "portal SPMB provinsi": "provincial admissions portal",
  "Jangan mengirimkan dokumen pribadi siswa melalui formulir email. Silakan":
    "Do not send personal student documents by email. Please",
  "laporkan informasi yang perlu dikoreksi":
    "report information that needs correction",
  min: "min",
  Kepala: "Principal",
  "Arsip sekolah": "School archives",
  "Arsip sejarah sekolah belum tersedia di situs ini. Alumni yang memiliki dokumentasi atau catatan sejarah dapat":
    "The school history is not yet available here. Alumni with photographs or records can",
  "menghubungi sekolah": "contact the school",
  "untuk membantu melengkapinya.": "to help complete the archive.",
  SPMB: "Admissions",
  "Baca sambutan": "Read the welcome",
  "Bagikan tulisan": "Share article",
  Guru: "Teachers",
  "Tenaga Kependidikan": "Support staff",
  "Periksa jalur dan jadwal": "Check pathways and dates",
  "Pilih tahun ajaran dan jalur pendaftaran di portal SPMB Sumatera Utara. Periksa tanggal pendaftaran dan persyaratan tiap jalur.":
    "Select the academic year and admission pathway on the North Sumatra portal. Check the dates and requirements for your pathway.",
  "Temukan sekolah": "Find the school",
  "Pilih jenjang SMA, lalu cocokkan nama sekolah dan NPSN sebelum menentukan pilihan.":
    "Choose senior high school (SMA). Verify the school name and ID before selecting it.",
  "Unggah dokumen": "Upload documents",
  "Ikuti petunjuk di portal provinsi. Simpan bukti pendaftaran untuk memeriksa hasil seleksi.":
    "Follow the provincial portal’s instructions. Keep your receipt to check admission results.",
  "Agenda harian": "Daily calendar",
  "Agenda bulanan": "Monthly calendar",
  "Tidak ada kegiatan terjadwal": "No events scheduled",
  "Belum ada jadwal kegiatan": "No events listed",
  "Pilih tanggal lain atau lihat seluruh agenda bulan ini.":
    "Select another date or view the entire month.",
  "Jadwal bulan ini akan tampil setelah diumumkan oleh sekolah.":
    "This month’s schedule will appear once the school publishes it.",
  "Layanan sekolah": "School services",
  "Maju Bersama, Hebat Semua": "Together we grow, together we excel",
  "Gunakan kode pribadi untuk memeriksa status prapendaftaran. Sekolah menyimpan nama, asal sekolah, nomor wali dan status sampai pengelola menghapusnya. Pengaturan bahasa, tampilan dan notifikasi tersimpan di perangkat Anda.":
    "Use your private reference to check pre-registration. The school stores the name, previous school, guardian’s number and status until an administrator deletes the record. Your device stores language, display and notification preferences.",
});
Object.assign(english, {
  "Guru dan Tenaga Kependidikan": "Teachers and staff",
  Pramuka: "Scouts",
  "Berita prestasi": "Achievement news",
  "Berita ekstrakurikuler": "Club news",
  "Agenda harian": "Daily calendar",
  "Agenda bulanan": "Monthly calendar",
  "Tidak ada kegiatan terjadwal": "No events scheduled",
  "Belum ada jadwal kegiatan": "No events listed",
  "Pilih tanggal lain atau lihat seluruh agenda bulan ini.":
    "Choose a different day or view the entire month.",
  "Jadwal bulan ini akan tampil setelah diumumkan oleh sekolah.":
    "Events will appear once published by the school.",
});
english["Gunakan kode pada pengiriman pertama atau hubungi sekolah."] =
  "Use your original tracking code or contact the school.";
const Language = createContext(false);
export function LanguageProvider({
  en,
  children,
}: {
  en: boolean;
  children: React.ReactNode;
}) {
  return <Language.Provider value={en}>{children}</Language.Provider>;
}
export function useEnglish() {
  return useContext(Language);
}
export function translate(text: string, en: boolean) {
  if (en && text.startsWith("Terjadwal · "))
    return text.replace("Terjadwal", "Scheduled");
  if (en && Object.hasOwn(adminEnglish, text)) return adminEnglish[text];
  const key = text
    .trim()
    .replace(/^[←→]+\s*|\s*[→↗↓]+$/g, "")
    .trim();
  return en && Object.hasOwn(english, key)
    ? text.replace(key, english[key])
    : text;
}

export function T({ text }: { text: string }) {
  return translate(text, useEnglish());
}
