"use server";
import { track } from "@/data/services";
export async function lookup(_: string, form: FormData) {
  const code = String(form.get("code") || "")
    .trim()
    .toUpperCase();
  if (!/^LB-[0-9A-F]{32}$/.test(code)) return "missing";
  try {
    return await track(code);
  } catch {
    return "error";
  }
}
