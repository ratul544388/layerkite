# LayerKite • Make and portfolio updates

## Send form submissions to Gmail

1. In Make, create a scenario with **Webhooks → Custom webhook**. Add a webhook and copy its HTTPS URL. Use the standard URL without extra API key authentication.
2. Open the project root in VS Code. In `.env.local` add or fill in `MAKE_WEBHOOK_URL=` with the URL directly after the equals sign. Keep this file private. Leave the variable name exactly as written, without a VITE_ prefix.
3. Save, stop Vite with Ctrl+C, and restart with `npm.cmd run dev`. In Make, use **Run once** and submit a test through the website using sample details. This first submission lets Make identify the fields.
4. Add **Gmail → Send an email** and connect your sending account. Set a fixed recipient of **ratul.layerkite@gmail.com**. Use a subject such as **New LayerKite inquiry**. Map the incoming name, email and message into plain text using Make's mapping controls. If available, set Reply-To to the mapped email field. Keep the recipient fixed.
5. Save, enable the scenario for immediate processing, then submit again and check both the Make execution history and Gmail. A successful webhook response confirms acceptance by Make. Check Gmail to verify actual delivery.
6. On Netlify or Vercel set the same MAKE_WEBHOOK_URL variable for the deployed server functions, then redeploy. Deploy the project with its functions and routing files. Uploading only dist omits the contact endpoint.

The POST body contains id, name, email, message, source and submittedAt (UTC). Keep id for deduplicating retries in Make if needed. Make has priority over earlier storage options. Without a configured URL the existing behavior remains in place (local SQLite, optional Neon, or an email draft on a host without Neon). The previous database setup in README is optional. The webhook makes no database writes in this app.

## Add a project

Save your 4:3 artwork as `public/images/my-store.webp`. In `src/projects.ts`, add this object inside the projects array and replace the example values.

```ts
{
  id: "my-store",
  name: "My Store",
  platform: "Shopify",
  description: "A mobile storefront for a small clothing brand.",
  url: "https://example.com/",
  image: "my-store.webp",
  featured: true,
},
```

Use a unique lowercase id with hyphens. If you omit image, the default filename is the id followed by .webp. Other local formats such as JPG or PNG work with the image field. Use featured for the homepage. All entries appear on /work and each distinct platform gets a filter. Leave screenshot off for finished artwork. The original four framed screenshots keep their existing styles. Redeploy to publish changes.
