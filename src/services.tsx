import { useRef, useState } from "react";
import { Braces, Check, CodeXml, Copy, Database, Mail, PanelsTopLeft, Plus, Workflow } from "lucide-react";
import { email } from "./projects";

const skills = [
  { name: "Website Builders & CMS", icon: PanelsTopLeft,
    tools: ["Wix", "Wix Studio", "Squarespace", "WordPress", "Shopify", "Webflow", "Weebly", "Prismic"] },
  { name: "Front End", icon: CodeXml,
    tools: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Tailwind CSS", "GSAP", "Framer Motion"] },
  { name: "Back End", icon: Braces,
    tools: ["Node.js", "Velo by Wix", "REST APIs", "Webhooks", "Authentication"] },
  { name: "Databases", icon: Database,
    tools: ["PostgreSQL", "Neon", "Drizzle ORM", "Wix CMS"] },
  { name: "Integrations & Automation", icon: Workflow,
    tools: ["Stripe", "Make", "Zapier", "Hostaway", "LearnWorlds", "Google Tag Manager"] },
];

export function Skills() {
  const [open, setOpen] = useState<string | null>(skills[0].name);
  return (
    <section className="skills bg-[#f4f6fd]" id="skills">
      <div className="wrap section-split grid">
        <h2 className="section-title">Skills & Tools<span>.</span></h2>
        <div className="skill-list">
          {skills.map(({ name, icon: Icon, tools }, index) => {
            const active = open === name;
            return (
              <div className="skill" key={name}>
                <h3>
                  <button type="button" aria-controls={"list-" + index} aria-expanded={active}
                    onClick={() => setOpen(active ? null : name)}>
                    <Icon className="tools-icon size-[1.05em] shrink-0 text-brand" strokeWidth={1.7} />
                    {name}<Plus className="plus ml-auto shrink-0" strokeWidth={1.6} />
                  </button>
                </h3>
                <div id={"list-" + index} className="skill-panel" aria-hidden={!active}>
                  <div>
                    <ul>{tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function EmailLink() {
  const [copyStatus, setCopyStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Copy the address manually");
    }
    setTimeout(() => setCopyStatus(""), 2600);
  }
  return (
    <div className="email-line relative flex w-fit items-center gap-2">
      <a href={"mailto:" + email}>{email}</a>
      <button type="button" aria-label="Copy email address" title="Copy email address" onClick={copy}>
        {copyStatus === "Copied" ? <Check size={18} /> : <Copy size={18} />}
      </button>
      <span role="status">{copyStatus}</span>
    </div>
  );
}

export function Contact() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const requestId = useRef<string | null>(null);

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    setError("");
    setState("sending");
    try {
      requestId.current ??= crypto.randomUUID();
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, id: requestId.current }),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json() as { received?: boolean; error?: string; compose?: boolean };
      if (result.compose) {
        const body = values.message + "\n\n" + values.name + "\n" + values.email;
        setState("idle");
        setError("Please send the draft in your email app. If it didn’t open, use the email address shown here.");
        window.location.href = "mailto:" + email + "?subject=Website%20inquiry&body=" + encodeURIComponent(body);
        return;
      }
      if (!response.ok || !result.received) {
        setError(result.error || "Please try again or email me directly.");
        setState("idle");
        return;
      }
      setState("sent");
      requestId.current = null;
    } catch {
      setState("idle");
      setError("I couldn’t confirm delivery. Try again or email me directly.");
    }
  }

  return (
    <section id="contact" className="contact wrap section-split grid">
      <div>
        <p className="availability flex items-center gap-[.7rem]"><span /> Available for new projects</p>
        <h2 className="section-title">Let’s Work<br/>Together<span>.</span></h2>
        <EmailLink />
      </div>
      {state === "sent" ? (
        <div className="form-success" role="status">
          <Check size={34} />
          <h3>Thanks for reaching out.</h3>
          <p>I’ve received your message and will reply by email.</p>
          <button className="text-action" onClick={() => setState("idle")}>Send Another Message</button>
        </div>
      ) : (
        <form className="grid" onSubmit={send} onChange={() => { requestId.current = null; setError(""); }}>
          <div className="form-row grid grid-cols-1 min-[961px]:grid-cols-2">
            <label>Your Name<input type="text" placeholder="Name" name="name" autoComplete="name"
              required maxLength={100} pattern=".*\S.*" /></label>
            <label>Email Address<input type="email" placeholder="you@example.com" name="email" autoComplete="email"
              required maxLength={254} /></label>
          </div>
          <input className="trap" type="text" tabIndex={-1} autoComplete="off" name="website" aria-hidden="true" />
          <label>Project Details<textarea name="message" rows={4} maxLength={3000}
            required placeholder="What would you like to build?" /></label>
          {error && <p role="alert">{error}</p>}
          <button type="submit" className="button primary" disabled={state === "sending"}>
            <Mail size={18} />{state === "sending" ? "Sending…" : "Send Message"}
          </button>
        </form>
      )}
    </section>
  );
}
