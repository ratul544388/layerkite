import { submit, maxBytes } from "../../server/contact.mjs";
import { makeInbox } from "../../server/make.mjs";
import { neonInbox } from "../../server/neon.mjs";

export default async function contact(request) {
  if (Number(request.headers.get("content-length")) > maxBytes) {
    return Response.json({ error: "Please shorten your message." }, { status: 413 });
  }
  const [status, result] = await submit(
    request.method, request.headers.get("content-type"), await request.text(),
    makeInbox(process.env.MAKE_WEBHOOK_URL) ?? neonInbox(process.env.DATABASE_URL)
  );
  return Response.json(result, { status, headers: { "Cache-Control": "no-store" } });
}
