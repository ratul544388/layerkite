import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Globe, LayoutGrid } from "lucide-react";
import { projects } from "./projects";

const categories = ["All", ...new Set(projects.map(p => p.platform))];

function Project({ project }: { project: typeof projects[number] }) {
  const { id, name, description, url, screenshot, image } = project;
  const cover = useRef<HTMLDivElement>(null);

  function move(event: React.PointerEvent<HTMLElement>) {
    const el = cover.current;
    if (!el || event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    el.style.setProperty("--rx", (0.5-y)*6 + "deg");
    el.style.setProperty("--ry", (x-0.5)*6 + "deg");
    el.style.setProperty("--x", x*100 + "%");
    el.style.setProperty("--y", y*100 + "%");
  }
  function reset() {
    cover.current?.style.removeProperty("--rx");
    cover.current?.style.removeProperty("--ry");
  }
  return (
    <article className="project min-w-0" onPointerMove={move} onPointerLeave={reset}>
      <div ref={cover} className={"cover relative isolate aspect-[4/3] w-full overflow-hidden " + id + (screenshot ? " site-shot" : "")}>
        <img src={"/images/" + (image ?? id + ".webp")} loading="lazy" alt={name + " website preview"} />
      </div>
      <div className="project-caption grid grid-cols-[1fr_auto] items-center">
        <h3>{name}</h3>
        <p>{description}</p>
        <a className="button open-project" href={url} target="_blank" rel="noopener noreferrer"
          aria-label={"View " + name + " in a new tab"}>
          <Globe size={16} strokeWidth={1.7} /> View Site
        </a>
      </div>
    </article>
  );
}

export function Gallery({ featured = false }: { featured?: boolean }) {
  const [category, setCategory] = useState("All");
  const grid = useRef<HTMLDivElement>(null);
  const items = projects.filter(p => featured ? p.featured : category === "All" || p.platform === category);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const cards = grid.current?.querySelectorAll(".project");
      if (!cards) return;
      const ctx = gsap.context(() => {
        gsap.from(cards, {
          y: 32, opacity: 0, duration: .67, stagger: .092, clearProps: "all", ease: "power3.out",
          ...(featured ? { scrollTrigger: { trigger: grid.current, start: "top 94%", once: true } } : {}),
        });
      }, grid);
      return () => ctx.revert();
    });
    return () => media.revert();
  }, [featured, category]);

  return (
    <section className={"wrap work " + (featured ? "featured" : "archive")} id="projects">
      {featured ? (
        <h2 className="section-title">Featured Work<span>.</span></h2>
      ) : (
        <>
          <h1 className="section-title">All Projects<span>.</span></h1>
          <div className="filters flex flex-wrap justify-center" role="group" aria-label="Filter by platform">
            {categories.map(value => (
              <button type="button" key={value} aria-pressed={category === value}
                className="button gallery-filter" onClick={() => setCategory(value)}>{value}</button>
            ))}
          </div>
          <span className="sr-only" role="status">{items.length} projects shown</span>
        </>
      )}
      <div ref={grid} className="project-grid grid grid-cols-1 min-[761px]:grid-cols-2" key={category}>
        {items.map(item => <Project key={item.id} project={item} />)}
      </div>
      {featured && <a href="/work" className="button more-work">
        <LayoutGrid size={18} /> View All Projects
      </a>}
    </section>
  );
}
