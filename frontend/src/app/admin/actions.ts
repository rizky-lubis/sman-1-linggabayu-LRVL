"use server";
import { after } from "next/server";
import { notify } from "@/data/push";

import { audit } from "@/data/services";
import { endSession } from "@/data/api";
import { redirect } from "next/navigation";
import { allowed, authenticate } from "@/data/access";
import { savePost } from "@/data/news";

export async function authorized() {
  return allowed("admin");
}
export async function login(data: FormData) {
  if (!(await authenticate(data)))
    redirect(
      data.get("access") === "account"
        ? "/admin?akses=akun&status=akungagal"
        : "/admin?status=kuncigagal",
    );
  redirect("/admin?status=masuk#isi");
}
export async function logout() {
  await endSession();
  redirect("/admin");
}
export async function save(data: FormData) {
  if (!(await allowed(data.get("action") === "delete" ? "admin" : "editor")))
    redirect("/admin?status=gagal");
  let status;
  try {
    status = await savePost(data);
    await audit("Berita", status, data);
  } catch {
    status = "disk";
  }
  if (status === "terbit" && data.get("category") === "Pengumuman")
    after(() => notify());
  redirect("/admin?status=" + status);
}
