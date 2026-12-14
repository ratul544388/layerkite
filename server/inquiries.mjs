import { localInbox } from "./local.mjs";

const inbox = localInbox();
try {
  console.log("Local LayerKite inquiries (newest first)");
  console.log(JSON.stringify(inbox.list(), null, 2));
} finally {
  inbox.close();
}
