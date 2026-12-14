// Server-only. Never expose this URL through a VITE_ variable or client bundle.
export function makeInbox(value, send = globalThis.fetch) {
  const endpoint = value?.trim();
  if (!endpoint) return undefined;

  return async ({ id, name, email, message }) => {
    const url = new URL(endpoint);
    if (url.protocol !== "https:" || !url.hostname.endsWith(".make.com") ||
        url.username || url.password || url.port || url.pathname === "/") {
      throw new Error("Check MAKE_WEBHOOK_URL.");
    }
    const response = await send(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id, name, email, message,
        source: "LayerKite",
        submittedAt: new Date().toISOString()
      }),
      redirect: "error",
      signal: AbortSignal.timeout(9000)
    });
    await response.body?.cancel();
    if (!response.ok) throw new Error("Webhook rejected the submission.");
  };
}
