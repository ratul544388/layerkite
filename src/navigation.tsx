import { useEffect, useRef, useState } from "react";
import { Menu, MessageCircle, X } from "lucide-react";
import TechText from "./TechText";
import { whatsapp } from "./projects";

const sections = [
  { id: "home", name: "Home" },
  { id: "about", name: "About" },
  { id: "projects", name: "Projects" },
  { id: "skills", name: "Skills" },
  { id: "contact", name: "Contact" },
];

function Brand() {
  return (
    <a className="brand block w-fit" href="/#home" aria-label="LayerKite, home">
      <img className="block h-auto w-[clamp(8.5rem,12vw,11.25rem)] max-[761px]:w-[min(36vw,9rem)]"
        src="/images/layerkite.webp" alt="LayerKite" width="2048" height="682" />
    </a>
  );
}

export function Header({ archive }: { archive: boolean }) {
  const [active, setActive] = useState(!archive ? "home" : "projects");
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const anchors = sections.map(({ id }) => document.getElementById(id)).filter(Boolean);
    function updateHeader() {
      header.current?.classList.toggle("is-scrolled", window.scrollY > 16);
      if (archive) {
        setActive("projects");
        return;
      }
      let current = "home";
      for (const anchor of anchors) {
        if (anchor && anchor.getBoundingClientRect().top <= window.innerHeight * 0.35) {
          current = anchor.id;
        }
      }
      setActive(current);
    }
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    window.addEventListener("resize", updateHeader);
    return () => {
      window.removeEventListener("scroll", updateHeader);
      window.removeEventListener("resize", updateHeader);
    };
  }, [archive]);

  useEffect(() => {
    if (!expanded) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setExpanded(false);
        toggle.current?.focus();
      }
    };
    function onOutsideClick(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setExpanded(false);
    }
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", onOutsideClick);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", onOutsideClick);
    };
  }, [expanded]);

  return (
    <header className={"site-header fixed left-0 top-0 z-10 w-full" + (expanded ? " menu-open" : "")} ref={header}>
      <div className="wrap masthead grid items-center" onClick={event => {
        if ((event.target as Element).closest("a")) setExpanded(false);
      }}>
        <Brand />
        <button ref={toggle} type="button" className="menu-toggle" onClick={() => setExpanded(!expanded)}
          aria-label={expanded ? "Close menu" : "Open menu"} aria-expanded={expanded} aria-controls="main-nav">
          {expanded ? <X /> : <Menu />}
        </button>
        <nav id="main-nav" className="primary-nav" aria-label="Main">
          {sections.slice(0,4).map(({ id, name }) => (
            <a key={id} href={"/#" + id} aria-current={active === id ? "location" : undefined}>
              {name}
            </a>
          ))}
        </nav>
        <a href="/#contact" className="button header-contact" aria-label="Contact Ratul" aria-current={active === "contact" ? "location" : undefined}>
          <MessageCircle size={18} strokeWidth={2.1} /> Let’s Talk
        </a>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer relative overflow-hidden">
      <div className="wrap [container-type:inline-size]">
        <div className="footer-top flex items-center justify-between">
          <Brand />
          <nav aria-label="Footer">
            {sections.map(({ id, name }) => <a key={id} href={"/#" + id}>{name}</a>)}
          </nav>
        </div>
        <TechText />
        <div className="footer-bottom flex items-center justify-between">
          <small>© {new Date().getFullYear()} LayerKite</small>
          <a href="#top">Back to Top</a>
        </div>
      </div>
    </footer>
  );
}

export function WhatsApp() {
  return (
    <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="whatsapp fixed z-[8] grid place-items-center rounded-full"
      aria-label="Chat with Ratul on WhatsApp (opens in a new tab)">
      <img src="/images/whatsapp.svg" alt="" width="30" height="30" />
    </a>
  );
}
