import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LayoutGrid, Play } from "lucide-react";
import { Silk } from "./silk";

const about = "I’m Ratul, a web designer and developer based in Bangladesh. At LayerKite, I work directly with you from the first sketch to launch, then show you how to manage your site.";
const headline = ["Web Designer", "& Developer."];
const bars = [6,11,15,8,14,22,31,17,10,6,12,18,14,24,33,20,12,6,9,17,8,7,21,27,17,9,13,21,12,6,8,17,25,31,16,12,7,11,8,16,24,17,9,7,14,8,5];

function IntroductionVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState("0:07");

  useEffect(() => {
    const shell = frame.current;
    if (!shell) return;
    const media = gsap.matchMedia();
    media.add("(hover: hover) and (prefers-reduced-motion: no-preference)", () => {
      const pitch = gsap.quickTo(shell, "rotationX", { duration: .8, ease: "power3.out" });
      const turn = gsap.quickTo(shell, "rotationY", { duration: .8, ease: "power3.out" });
      function move(event: PointerEvent) {
        const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
        turn(((event.clientX - rect.left) / rect.width - .5) * 7);
        pitch((.5 - (event.clientY - rect.top) / rect.height) * 6);
      }
      function reset() {
        turn(0);
        pitch(0);
      }
      if (!started) {
        shell.addEventListener("pointermove", move);
        shell.addEventListener("pointerleave", reset);
      }
      return () => {
        shell.removeEventListener("pointermove", move);
        shell.removeEventListener("pointerleave", reset);
      };
    });
    return () => media.revert();
  }, [started]);

  async function play() {
    if (!video.current) return;
    setFailed(false);
    try {
      await video.current.play();
      setStarted(true);
      video.current.focus({ preventScroll: true });
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="intro-video relative [perspective:1300px]">
      <div ref={frame} className="glass-frame">
        <div className="film relative isolate aspect-[1.64] overflow-hidden bg-[#1d3449]">
          <video ref={video} controls={started} playsInline preload="metadata" poster="/images/intro.jpg"
            src="/video/intro.mp4" aria-label="Ratul’s introduction" tabIndex={started ? 0 : -1}
            onLoadedMetadata={({ currentTarget }) => {
              const total = Math.round(currentTarget.duration);
              setTime(Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0"));
            }}
            onEnded={event => {
              setStarted(false);
              event.currentTarget.load();
            }}
          />
          {!started && (
            <button className="play-overlay" type="button" onClick={play} aria-label="Play introduction video">
              <span className="play-disc relative grid aspect-square shrink-0 place-items-center rounded-full bg-white text-ink"><Play fill="currentColor" strokeWidth={1.6} size={22} /></span>
              <span className="watch-label">Watch Intro</span>
              <span className="sound-bars flex h-[35px] flex-1 items-center justify-between gap-px opacity-[.74]" aria-hidden="true">
                {bars.map((height, i) => <i key={i} style={{ height: height + "px" }} />)}
              </span>
              <time>{time}</time>
            </button>
          )}
        </div>
      </div>
      {failed && <a className="film-link" href="/video/intro.mp4">Open video in your browser</a>}
    </div>
  );
}

export function Introduction() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const scene = gsap.context(() => {
        const entrance = gsap.timeline({ defaults: { ease: "power4.out" } });
        entrance.from(".hero-letter", {
          yPercent: 95, opacity: 0, skewY: 8, rotateZ: 4, duration: 1.02,
          stagger: .027, transformOrigin: "bottom left", clearProps: "all",
        });
        entrance.from(".hero-copy p, .hero-copy .button", {
          y: 16, opacity: 0, stagger: .09, duration: .78, clearProps: "all",
        }, .48);
        entrance.from(".intro-video", {
          y: 26, scale: .95, opacity: 0, duration: 1.12, clearProps: "opacity,transform",
        }, .2);
        const aboutSection = root.current!.querySelector<HTMLElement>("#about")!;
        const panel = aboutSection.querySelector<HTMLElement>(".about-panel")!;
        // CSS holds the panel still. The spacer below it supplies the full scrub distance.
        gsap.fromTo(".reveal-text .letter", { opacity: .24 }, {
          opacity: 1, duration: 1, stagger: .11, ease: "none",
          scrollTrigger: {
            trigger: aboutSection, start: "top top",
            end: () => "+=" + Math.max(1, aboutSection.offsetHeight - panel.offsetHeight),
            scrub: true, invalidateOnRefresh: true
          },
        });
      }, root);
      return () => scene.revert();
    });
    return () => media.revert();
  }, []);

  return (
    <div ref={root}>
      <section className="hero relative isolate overflow-hidden" id="home">
        <Silk />
        <div className="wrap hero-layout relative grid items-center">
          <div className="hero-copy relative z-[2]">
            <h1 aria-label={headline.join(" ")}>
              {headline.map(line => (
                <span key={line} aria-hidden="true" className="hero-line block w-fit overflow-hidden whitespace-nowrap">
                  {line.split("").map((ch,i) => (
                    <span className={"hero-letter" + (ch === "." ? " period" : "")} key={i}>
                      {ch === " " ? "\u00a0" : ch}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
            <p>I build custom websites that make it easy for your customers to book, buy, or get in touch.</p>
            <a className="button primary" href="#projects">
              <LayoutGrid size={19} strokeWidth={1.95} /> View My Work
            </a>
          </div>
          <IntroductionVideo />
        </div>
      </section>
      <section id="about" aria-labelledby="about-title" className="about">
        <div className="wrap about-panel flex flex-col justify-center gap-[clamp(1.5rem,3vw,3rem)]">
          <h2 id="about-title" className="flex items-center gap-3 text-[clamp(1.1rem,1.45vw,1.32rem)] font-semibold tracking-[-0.034em]">
            <img src="/favicon.svg" width="32" height="32" className="size-[1.55em]" alt="" />
            About Me
          </h2>
          <p className="reveal-text text-balance font-medium tracking-[-0.052em] leading-[1.13]">
            <span className="sr-only">{about}</span>
            <span aria-hidden="true">
              {about.split(" ").map((word, i) => (
                <span className="inline" key={i}>{word.split("").map((ch, j) => <span className="letter" key={j}>{ch}</span>)}{" "}</span>
              ))}
            </span>
          </p>
        </div>
      </section>
    </div>
  );
}
