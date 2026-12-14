import { handleNode } from "../server/contact.mjs";
import { makeInbox } from "../server/make.mjs";
import { neonInbox } from "../server/neon.mjs";

export default function contact(req, res) {
  return handleNode(req, res, makeInbox(process.env.MAKE_WEBHOOK_URL) ?? neonInbox(process.env.DATABASE_URL));
}
