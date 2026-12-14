import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { handleNode } from "./server/contact.mjs";
import { makeInbox } from "./server/make.mjs";
import { neonInbox } from "./server/neon.mjs";

function contactAPI(databaseUrl, webhookUrl) {
  async function register(server) {
    let save = makeInbox(webhookUrl) ?? neonInbox(databaseUrl);
    if (!save) {
      const { localInbox } = await import("./server/local.mjs");
      const inbox = localInbox();
      save = inbox.save;
      server.httpServer?.once("close", inbox.close);
    }
    server.middlewares.use("/api/contact", (req, res, next) => {
      handleNode(req, res, save).catch(next);
    });
  }
  return { name: "layerkite-contact", configureServer: register, configurePreviewServer: register };
}

export default defineConfig(({ mode }) => {
  const { DATABASE_URL, MAKE_WEBHOOK_URL } = loadEnv(mode, process.cwd(), ["DATABASE_URL", "MAKE_WEBHOOK_URL"]);
  return {
    plugins: [react(), tailwindcss(), contactAPI(DATABASE_URL, MAKE_WEBHOOK_URL)],
    server: {
      fs: { deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/.data/**", "**/*.sqlite*"] },
      watch: { ignored: ["**/.data/**"] }
    }
  };
});
