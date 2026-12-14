import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { localInbox } from "../server/local.mjs";
import { submit } from "../server/contact.mjs";
import netlify from "../netlify/functions/contact.mjs";
import vercel from "../api/contact.js";

const data = { id: randomUUID(), name: "  Example ", email: "test@example.com", message: "A website for my shop", website: "" };
const post = (value, save) => submit("POST", "application/json", JSON.stringify(value), save);

test("An inquiry persists across restarts, without duplicates after a retry", async () => {
  const dir = mkdtempSync(join(tmpdir(), "layerkite-"));
  let inbox = localInbox(dir);
  try {
    assert.deepEqual(await post(data, inbox.save), [200, { received: true }]);
    inbox.close();
    inbox = localInbox(dir);
    await post(data, inbox.save);
    assert.equal(inbox.list().length, 1);
    assert.equal(inbox.list()[0].name, "Example");
  } finally {
    inbox.close();
    rmSync(dir, { recursive: true });
  }
});

test("Rejects malformed and spam submissions without writing", async () => {
  for (const bad of [{ email: "bad" }, { name: "  " }, { message: "" }, { id: "invalid" }, { website: "spam" }]) {
    assert.equal((await post({ ...data, ...bad }))[0], 400);
  }
  assert.equal((await post({ ...data, message: "a".repeat(25000) }))[0], 413);
  assert.equal((await submit("GET", "", ""))[0], 405);
  assert.equal((await submit("POST", "text/plain", "{}"))[0], 415);
  assert.equal((await submit("POST", "application/json", "{"))[0], 400);
});

test("A database failure never reports success", async () => {
  assert.equal((await post(data, () => { throw Error("offline"); }))[0], 503);
});

test("Both hosted adapters offer an email draft when no database is configured", async () => {
  const webhook = process.env.MAKE_WEBHOOK_URL;
  delete process.env.MAKE_WEBHOOK_URL;
  const previous = process.env.DATABASE_URL;
  delete process.env.DATABASE_URL;
  try {
    const headers = { "content-type": "application/json" };
    const request = new Request("https://example.com/api/contact", { method: "POST", headers, body: JSON.stringify(data) });
    assert.deepEqual(await (await netlify(request)).json(), { compose: true });
    const response = { setHeader() {}, end(s) { this.value = JSON.parse(s); } };
    await vercel({ method: "POST", headers, body: data }, response);
    assert.deepEqual(response.value, { compose: true });
  } finally {
    if (webhook !== undefined) process.env.MAKE_WEBHOOK_URL = webhook;
    if (previous !== undefined) process.env.DATABASE_URL = previous;
  }
});
