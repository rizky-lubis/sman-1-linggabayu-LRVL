import { dispatch } from "@/data/push";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || req.headers.get("authorization") !== "Bearer " + secret)
    return new Response(null, { status: 401 });
  await dispatch();
  return new Response(null, { status: 204 });
}
