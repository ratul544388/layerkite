import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { makeInbox } from "../server/make.mjs";
import { submit } from "../server/contact.mjs";
import netlify from "../netlify/functions/contact.mjs";
import vercel from "../api/contact.js";

const endpoint = "https://hook.eu1.make.com/example-only";
const data = { id: randomUUID(), name: " Test ", email: "test@example.org", message: " A new store ", website: "" };
const body = JSON.stringify(data);

test("Make delivery via Vercel and Netlify uses the validated fields and no live network", async t => {
  const before = process.env.MAKE_WEBHOOK_URL;
  process.env.MAKE_WEBHOOK_URL = endpoint;
  t.after(() => {
    if (before === undefined) delete process.env.MAKE_WEBHOOK_URL;
    else process.env.MAKE_WEBHOOK_URL = before;
  });
  const send = t.mock.method(globalThis, "fetch", async () => new Response("Accepted"));
  const headers = { "content-type": "application/json" };
  const req = new Request("https://example.org/api/contact", {method:"POST",headers,body});
  const res = {setHeader() {}, end(s) { this.value = JSON.parse(s); }};
  await vercel({method:"POST", headers, body}, res);
  assert.deepEqual(res.value, {received:true});
  assert.deepEqual(await (await netlify(req)).json(), {received:true});
  assert.equal(send.mock.callCount(), 2);
  for (const call of send.mock.calls) {
    const [url, options] = call.arguments;
    assert.equal(url.href, endpoint);
    assert.equal(options.method, "POST");
    const {submittedAt, ...payload} = JSON.parse(options.body);
    assert.ok(Date.parse(submittedAt));
    assert.deepEqual(payload, { id:data.id, name:"Test", email:data.email, message:"A new store", source:"LayerKite" });
  }
});

test("Invalid hook, upstream rejection and timeout return an error without exposing the URL", async () => {
  assert.equal(makeInbox(" "), undefined);
  for (const save of [
    makeInbox("http://example.org/", async () => new Response()),
    makeInbox(endpoint, async () => new Response("Full", {status:429})),
    makeInbox(endpoint, async () => {throw Error("Timeout " + endpoint);})
  ]) {
    const [code, result] = await submit("POST","application/json",body,save);
    assert.equal(code,503);
    assert.ok(!JSON.stringify(result).includes(endpoint));
  }
});
