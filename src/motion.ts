import { useLayoutEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, SplitText);

// Use GSAP's clock for both Lenis and ScrollTrigger. Keep touch scrolling native.
function smoothScroll() {
  const lenis = new Lenis({ autoRaf: false, lerp: 0.105, smoothWheel: true, syncTouch: false });
  const tick = (seconds: number) => lenis.raf(seconds * 1000);
  const update = () => ScrollTrigger.update();
  lenis.on("scroll", update);
  gsap.ticker.add(tick);

  // Only intercept local fragments. Lenis honors the header's scroll padding
  // and the About section's negative scroll margin.
  function follow(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
    const link = event.target.closest("a");
    if (!link || link.target || link.hasAttribute("download") || !link.hash ||
        link.origin !== location.origin || link.pathname !== location.pathname ||
        link.search !== location.search) return;
    const section = document.getElementById(link.hash.slice(1));
    if (!section) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    lenis.scrollTo(section, {
      duration: 1.05,
      easing: t => 1 - (1 - t) ** 4,
      onComplete: () => {
        if (!section.hasAttribute("tabindex")) section.setAttribute("tabindex", "-1");
        section.focus({ preventScroll: true });
      }
    });
  }

  document.addEventListener("click", follow);
  return () => {
    document.removeEventListener("click", follow);
    gsap.ticker.remove(tick);
    lenis.off("scroll", update);
    lenis.destroy();
  };
}

// The hero has its own fluid treatment. Section headings only rise and fade.
function revealTitles() {
  document.querySelectorAll<HTMLElement>(".section-title").forEach(title => {
    const split = SplitText.create(title, {
      type: "words,chars", tag: "span", wordsClass: "title-word", charsClass: "title-char",
      aria: "auto"
    });
    gsap.from(split.chars, {
      yPercent: 37, opacity: 0, duration: 0.67, stagger: 0.032, ease: "power3.out",
      scrollTrigger: { trigger: title, start: "top 91%", once: true },
      onComplete: () => split.revert()
    });
  });

  document.querySelectorAll(".availability, .email-line").forEach(line => {
    gsap.from(line, {
      y: 10, opacity: 0, duration: 0.62, ease: "power2.out", clearProps: "opacity,transform",
      scrollTrigger: { trigger: line, start: "top 94%", once: true }
    });
  });
}

export function usePageMotion() {
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const destroy = smoothScroll();
      revealTitles();
      return destroy;
    });
    return () => media.revert();
  }, []);
}
