import "server-only";
import { dashboard, manage, request } from "./api";
export async function backups() {
  return (await dashboard())?.backups ?? [];
}
export async function download(id: string) {
  if (!/^\d{13}-(manual|auto)-[a-f0-9-]{36}\.json\.gz$/.test(id)) return null;
  const res = await request("archives/" + id, undefined, true);
  return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
}
export const backupChange = (d: FormData) => manage("backup", d);
