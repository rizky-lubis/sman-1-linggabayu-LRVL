import { publicKey, subscribe, validSubscription } from "@/data/push";
import { after } from "next/server";
import { notify } from "@/data/push";
export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json(
    { key: await publicKey() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (
    !origin ||
    !URL.canParse(origin) ||
    req.headers.get("host") !== new URL(origin).host ||
    req.headers.get("content-type") !== "application/json" ||
    Number(req.headers.get("content-length")) > 8192
  )
    return new Response(null, { status: 403 });
  const data = await req.json().catch(() => null);
  if (!validSubscription(data?.sub)) return new Response(null, { status: 400 });
  await subscribe(data.sub, data.en === true, data.remove === true);
  if (!data.remove) after(() => notify());
  return new Response(null, { status: 204 });
}
