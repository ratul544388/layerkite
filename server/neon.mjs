import { neon } from "@neondatabase/serverless";

export function neonInbox(url) {
  if (!url) return undefined;
  return async ({ id, name, email, message }) => {
    const sql = neon(url);
    await sql`INSERT INTO inquiries (id, name, email, message)
      VALUES (${id}, ${name}, ${email}, ${message})
      ON CONFLICT (id) DO NOTHING`;
  };
}
