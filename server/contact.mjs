import { z } from "zod";

const inquiry = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(1).max(3000),
  website: z.literal("").optional()
});

export const maxBytes = 24000;

export async function submit(method, type, body, save) {
  if (method !== "POST") return [405, { error: "Use POST." }];
  if (type?.split(";")[0].trim() !== "application/json") return [415, { error: "Send a JSON request." }];
  if (Buffer.byteLength(body) > maxBytes) return [413, { error: "Please shorten your message." }];
  let data;
  try { data = JSON.parse(body); } catch { return [400, { error: "Invalid request." }]; }
  const parsed = inquiry.safeParse(data);
  if (!parsed.success) return [400, { error: "Check your name, email and project details." }];
  // Static preview deployments without a database offer a real email draft.
  if (!save) return [200, { compose: true }];
  try {
    await save(parsed.data);
    return [200, { received: true }];
  } catch {
    return [503, { error: "Delivery could not be confirmed. Please email me directly." }];
  }
}

export async function handleNode(req, res, save) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  let raw;
  if (req.body !== undefined) {
    raw = Buffer.isBuffer(req.body) ? req.body.toString("utf8")
      : typeof req.body === "string" ? req.body : JSON.stringify(req.body);
  } else {
    const chunks = [];
    let length = 0;
    for await (const chunk of req) {
      length += chunk.length;
      if (length > maxBytes) {
        res.statusCode = 413;
        res.end(JSON.stringify({ error: "Please shorten your message." }));
        return;
      }
      chunks.push(chunk);
    }
    raw = Buffer.concat(chunks).toString("utf8");
  }
  const [status, result] = await submit(req.method, req.headers["content-type"], raw, save);
  res.statusCode = status;
  res.end(JSON.stringify(result));
}
