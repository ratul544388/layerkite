import { createRoot } from "react-dom/client";
import { useLayoutEffect } from "react";
import { Header, Footer, WhatsApp } from "./navigation";
import { Introduction } from "./intro";
import { Gallery } from "./gallery";
import { Skills, Contact } from "./services";
import { usePageMotion } from "./motion";
import "./globals.css";
import "./scroll.css";

const isArchive = /^\/work\/?$/.test(location.pathname);
if (isArchive) document.title = "All Projects — LayerKite";

function App() {
  usePageMotion();
  // Hash navigation from /work arrives before React has inserted the sections.
  useLayoutEffect(() => {
    const target = document.getElementById(location.hash.slice(1));
    if (!target || !location.hash) return;
    const frame = requestAnimationFrame(() => target.scrollIntoView({ behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <Header archive={isArchive} />
      <main id="top" className={isArchive ? "work-page" : ""}>
        {isArchive ? <Gallery /> : (
          <>
            <Introduction />
            <Gallery featured />
            <Skills />
            <Contact />
          </>
        )}
      </main>
      <Footer />
      <WhatsApp />
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
