"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { SLIDES, cutout } from "./heroSlides";
import css from "./Hero.module.css";

const DWELL = 6; // seconds each slide stays
const COUNT = SLIDES.length;
const wrap = (n) => ((n % COUNT) + COUNT) % COUNT;
// Distance of slide i from position p, taking the short way round the dial.
const distance = (i, p) => wrap(i - p + COUNT / 2) - COUNT / 2;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const TICKS = Array.from({ length: 180 }, (_, i) => i * 2);

function Dial({ ref }) {
  return (
    <div className={css.dial} aria-hidden>
      <svg ref={ref} viewBox="0 0 1000 1000" className="h-full w-full">
        <circle cx="500" cy="500" r="499" fill="#000" fillOpacity="0.24" />
        <circle cx="500" cy="500" r="498" fill="none" stroke="#e2bd78" strokeOpacity="0.75" strokeWidth="1" />
        {TICKS.map((a) => {
          const major = a % 10 === 0;
          return (
            <line key={a} x1="500" x2="500" y1="5" y2={major ? 17 : 10} stroke="#e2bd78" strokeWidth={major ? 1.4 : 0.7} strokeOpacity={major ? 0.9 : 0.5} transform={`rotate(${a} 500 500)`} />
          );
        })}
      </svg>
    </div>
  );
}

export default function Hero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const stage = useRef(null);
  const dial = useRef(null);
  const spot = useRef({ p: 0 }); // where the dial is; whole numbers are slides
  const target = useRef(0);
  const turn = useRef(null);
  const dwell = useRef(null);
  const bars = useRef([]);
  const hold = useRef({});
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const goRef = useRef(null);

  const render = useCallback(() => {
    const { p } = spot.current;
    stage.current?.querySelectorAll("[data-i]").forEach((el) => {
      const d = distance(Number(el.dataset.i), p);
      el.style.setProperty("--d", d.toFixed(4));
      if (el.dataset.hide) el.style.visibility = Math.abs(d) > 1.8 ? "hidden" : "visible";
    });
    const base = Math.floor(p);
    if (stage.current) {
      stage.current.style.backgroundColor = gsap.utils.interpolate(SLIDES[wrap(base)].color, SLIDES[wrap(base + 1)].color, p - base);
    }
    if (dial.current) dial.current.style.transform = `rotate(${-p * 42}deg)`;
  }, []);

  const syncHold = useCallback((change) => {
    Object.assign(hold.current, change);
    dwell.current?.paused(Object.values(hold.current).some(Boolean));
  }, []);

  const startDwell = useCallback(() => {
    dwell.current?.kill();
    gsap.set(bars.current, { scaleX: 0 });
    const bar = bars.current[wrap(target.current)];
    if (reducedMotion()) return gsap.set(bar, { scaleX: 1 });
    dwell.current = gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: DWELL, ease: "none", onComplete: () => goRef.current(target.current + 1) });
    syncHold({});
  }, [syncHold]);

  const go = useCallback((to, { duration = 1.35, ease = "expo.inOut" } = {}) => {
    target.current = to;
    setActive(wrap(to));
    startDwell();
    turn.current?.kill();
    if (reducedMotion()) {
      spot.current.p = to;
      return render();
    }
    turn.current = gsap.to(spot.current, { p: to, duration, ease, onUpdate: render });
  }, [render, startDwell]);

  const step = (by) => go(target.current + by);
  const goToSlide = (i) => go(target.current + distance(i, target.current));

  useEffect(() => {
    goRef.current = go;
    const el = stage.current;
    if (reducedMotion()) render();
    else {
      // Open with the dial spinning into place.
      spot.current.p = -1.3;
      render();
      turn.current = gsap.to(spot.current, { p: 0, duration: 2, ease: "expo.out", onUpdate: render });
    }
    startDwell();

    const observer = new IntersectionObserver(([e]) => syncHold({ offscreen: !e.isIntersecting }), { threshold: 0.3 });
    observer.observe(el);

    const mouse = { x: 0, y: 0 };
    const onMouse = (e) => {
      if (e.pointerType !== "mouse" || reducedMotion()) return;
      gsap.to(mouse, {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
        duration: 1,
        ease: "power3.out",
        overwrite: true,
        onUpdate: () => {
          el.style.setProperty("--mx", mouse.x.toFixed(3));
          el.style.setProperty("--my", mouse.y.toFixed(3));
        },
      });
    };
    el.addEventListener("pointermove", onMouse);
    return () => {
      observer.disconnect();
      el.removeEventListener("pointermove", onMouse);
      turn.current?.kill();
      dwell.current?.kill();
      gsap.killTweensOf(mouse);
    };
  }, [go, render, startDwell, syncHold]);

  const onPointerDown = (e) => {
    suppressClick.current = false;
    if (e.button === 0) drag.current = { x: e.clientX, p: 0, moving: false };
  };
  const onPointerMove = (e) => {
    const g = drag.current;
    if (!g) return;
    const dx = e.clientX - g.x;
    if (!g.moving) {
      if (Math.abs(dx) < 8) return;
      g.moving = true;
      g.x = e.clientX;
      turn.current?.kill();
      g.p = spot.current.p;
      stage.current.setPointerCapture(e.pointerId);
      syncHold({ drag: true });
      return;
    }
    spot.current.p = g.p - dx / Math.max(stage.current.clientWidth * 0.55, 320);
    render();
  };
  const endDrag = () => {
    const g = drag.current;
    drag.current = null;
    if (!g?.moving) return;
    suppressClick.current = true;
    syncHold({ drag: false });
    const moved = spot.current.p - g.p;
    const to = Math.abs(moved) > 0.12 ? (moved > 0 ? Math.ceil(spot.current.p - 0.12) : Math.floor(spot.current.p + 0.12)) : Math.round(spot.current.p);
    go(to, { duration: 0.9, ease: "power3.out" });
  };

  const control = "pointer-events-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border border-white/45 transition-colors hover:border-amber-300 hover:bg-amber-300 hover:text-night";
  const d = (i) => ({ "--d": distance(i, 0) });

  return (
    <section
      ref={stage}
      aria-roledescription="carousel"
      aria-label="Featured collections"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={(e) => {
        if (!suppressClick.current) return;
        suppressClick.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
      onDragStart={(e) => e.preventDefault()}
      onFocus={(e) => e.target.matches(":focus-visible") && syncHold({ focus: true })}
      onBlur={() => syncHold({ focus: false })}
      className={`${css.stage} relative isolate h-svh max-h-[70rem] min-h-[38rem] cursor-grab touch-pan-y select-none overflow-hidden text-white active:cursor-grabbing`}
      style={{ backgroundColor: SLIDES[0].color }}
    >
      <div className={`${css.glow} absolute inset-0`} />

      {SLIDES.map((s, i) => (
        <span key={s.id} aria-hidden data-i={i} data-hide="1" style={d(i)} className={`${css.abs} ${css.word} text-[#fff4dc]`}>{s.word}</span>
      ))}

      <Dial ref={dial} />

      {SLIDES.map((s, i) => (
        <div key={s.id} aria-hidden data-i={i} data-hide="1" style={d(i)} className={`${css.abs} ${css.item}`} onClick={() => i !== active && goToSlide(i)}>
          <div className={css.lean}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cutout(s.id)} alt="" draggable={false} fetchPriority={i === 0 ? "high" : "low"} className={css.photo} style={{ "--s": s.size }} />
          </div>
        </div>
      ))}

      {SLIDES.map((s, i) => (
        <span key={s.id} aria-hidden data-i={i} data-hide="1" style={d(i)} className={`${css.abs} ${css.word} ${css.outline} pointer-events-none hidden md:block`}>{s.word}</span>
      ))}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 pb-4 md:pb-6">
        <div className="absolute inset-x-0 bottom-0 -z-10 h-[130%] bg-gradient-to-t from-black/45 to-transparent" />
        <div className="mx-auto flex max-w-3xl items-end justify-center gap-4 px-4 md:gap-10">
          <button type="button" onClick={() => step(-1)} aria-label="Previous slide" className={`${control} max-[400px]:hidden`}><ArrowLeft className="h-5 w-5" /></button>
          <div className="grid min-w-0 text-center">
            {SLIDES.map((s, i) => {
              const Heading = i === 0 ? "h1" : "h2";
              return (
                <div key={s.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${COUNT}`} inert={i !== active} data-i={i} style={d(i)} className={`${css.abs} ${css.copy} flex flex-col items-center justify-end`}>
                  <Heading className="text-[1.7rem] leading-tight md:text-4xl">{s.line}</Heading>
                  <Link href={s.href} draggable={false} className={`group mt-4 inline-flex items-center gap-3 whitespace-nowrap rounded-full bg-amber-400 px-6 py-3 font-semibold text-night transition-colors hover:bg-amber-300 ${i === active ? "pointer-events-auto" : ""}`}>
                    {s.cta}
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              );
            })}
          </div>
          <button type="button" onClick={() => step(1)} aria-label="Next slide" className={`${control} max-[400px]:hidden`}><ArrowRight className="h-5 w-5" /></button>
        </div>

        {/* side padding on phones keeps clear of the floating WhatsApp button */}
        <div className="mx-auto mt-4 flex max-w-5xl items-end gap-2 pl-4 pr-20 md:mt-7 md:gap-4 md:px-24">
          {SLIDES.map((s, i) => (
            <button key={s.id} type="button" onClick={() => goToSlide(i)} aria-label={`Show ${s.name}`} aria-current={i === active} className={`pointer-events-auto flex h-11 min-w-0 flex-1 flex-col justify-end gap-2 pb-2 transition-opacity hover:opacity-100 ${i === active ? "opacity-100" : "opacity-70"}`}>
              <span className="hidden w-full text-center text-sm font-medium md:block">{s.word}</span>
              <span className="relative h-0.5 w-full overflow-hidden rounded-full bg-white/35">
                <span ref={(el) => { bars.current[i] = el; }} className="absolute inset-0 origin-left scale-x-0 bg-amber-300" />
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => { setPaused(!paused); syncHold({ paused: !paused }); }}
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            className="pointer-events-auto flex h-11 w-9 flex-shrink-0 items-center justify-center hover:text-amber-300 motion-reduce:hidden"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </section>
  );
}
