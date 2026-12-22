import "server-only";
import { dashboard, manage } from "./api";
export { authenticate } from "./api";
export type Role = "owner" | "admin" | "editor";
export type Account = {
  id: string;
  name: string;
  role: "admin" | "editor";
  version: string;
};
export async function accounts() {
  return (await dashboard())?.accounts ?? [];
}
export async function session() {
  return (await dashboard())?.user ?? null;
}
export const changeAccount = (d: FormData) => manage("accounts", d);
export async function allowed(level: Role = "editor") {
  const user = await session();
  return (
    !!user &&
    (level === "editor" || user.role === "owner" || user.role === level)
  );
}
