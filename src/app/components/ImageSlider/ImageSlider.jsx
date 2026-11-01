"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Keyboard, Mousewheel } from "swiper/modules";
import gsap from "gsap";

import "swiper/css";

const SLIDE_DURATION = 6000;

const slides = [
  {
    id: "luxury",
    tag: "Timeless Elegance",
    title: "Luxury Watches",
    description:
      "Hand-finished movements and rare materials — timepieces engineered to be passed down through generations.",
    image: "/watch/863321161_122105847759518954_7108757069253759532_n.jpg",
    link: "/products?category=luxury-watches",
  },
  {
    id: "smart",
    tag: "Connected Living",
    title: "Smart Watches",
    description:
      "Health tracking, notifications, and seamless sync — the future of timekeeping, wrapped around your wrist.",
    image: "/watch/61Famx7xQwL._AC_UF1000,1000_QL80_.jpg",
    link: "/products?category=smart-watches",
  },
  {
    id: "sport",
    tag: "Built for Movement",
    title: "Sport Watches",
    description:
      "Rugged, water-resistant, and precision-tuned for the athlete who never stops chasing the next milestone.",
    image: "/watch/WhatsApp Image 2026-10-23 at 12.29.30 AM (1).jpeg",
    link: "/products?category=sport-watches",
  },
  {
    id: "heritage",
    tag: "Crafted to Endure",
    title: "Heritage Watches",
    description:
      "Vintage-inspired dials and mechanical hearts — a quiet nod to the golden age of horology.",
    image: "/watch/WhatsApp Image 2026-10-23 at 12.29.30 AM.jpeg",
    link: "/products?category=heritage-watches",
  },
];

export default function ImageSlider() {
  const [active, setActive] = useState(0);
  const scopeRef = useRef(null);
  const swiperRef = useRef(null);
  const ctxRef = useRef(null);
  const progressTweenRef = useRef(null);

  // GSAP context — scoped + auto-cleans
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!scopeRef.current) return;
      gsap.from(scopeRef.current, { autoAlpha: 0, duration: 0.8, ease: "power3.out" });
    }, scopeRef);

    ctxRef.current = ctx;
    return () => {
      ctx.revert();
      ctxRef.current = null;
    };
  }, []);

  // Slide intro: Ken-Burns + editorial reveal + bullet progress
  const runSlideIntro = useCallback((swiper) => {
    const slideEl = swiper.slides[swiper.activeIndex];
    if (!slideEl || !ctxRef.current || !scopeRef.current) return;

    setActive(swiper.realIndex);

    const img = slideEl.querySelector("img");
    const items = slideEl.querySelectorAll("[data-anim]");
    const eyebrowLine = slideEl.querySelector("[data-eyebrow-line]");

    ctxRef.current.add(() => {
      if (img) gsap.killTweensOf(img);
      gsap.killTweensOf(items);

      const titleEl = slideEl.querySelector("[data-title]");
      let words = null;
      if (titleEl) {
        if (!titleEl.dataset.split) {
          titleEl.dataset.split = "1";
          titleEl.innerHTML = titleEl.textContent
            .trim()
            .split(/\s+/)
            .map(
              (w) =>
                `<span class="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em]"><span class="inline-block will-change-transform">${w}</span></span>`
            )
            .join(" ");
        }
        words = titleEl.querySelectorAll("span span");
      }

      // Ken-Burns drift
      if (img) {
        gsap.fromTo(
          img,
          { scale: 1.02, x: "-1.5%" },
          {
            scale: 1.12,
            x: "1.5%",
            duration: (SLIDE_DURATION + 1800) / 1000,
            ease: "none",
          }
        );
      }

      // Content reveal timeline
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      if (eyebrowLine) {
        tl.fromTo(eyebrowLine, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "power2.inOut" }, 0);
      }
      tl.fromTo(items, { y: 32, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.1 }, 0.2);
      if (words && words.length) {
        tl.fromTo(words, { yPercent: 120 }, { yPercent: 0, duration: 1, stagger: 0.08, ease: "power4.out" }, 0.15);
      }

      // Bullet progress fill
      const fills = scopeRef.current.querySelectorAll("[data-fill]");
      gsap.killTweensOf(fills);
      gsap.set(fills, { scaleX: 0 });
      progressTweenRef.current?.kill();
      const activeFill = fills[swiper.realIndex];
      if (activeFill) {
        progressTweenRef.current = gsap.fromTo(
          activeFill,
          { scaleX: 0 },
          { scaleX: 1, duration: SLIDE_DURATION / 1000, ease: "none" }
        );
      }
    });
  }, []);

  const handleMouseEnter = () => {
    swiperRef.current?.autoplay.stop();
    progressTweenRef.current?.pause();
  };
  const handleMouseLeave = () => {
    swiperRef.current?.autoplay.start();
    progressTweenRef.current?.restart();
  };

  return (
    <section
      ref={scopeRef}
      aria-label="Featured watch collections"
      className="relative w-full select-none overflow-hidden bg-neutral-950 h-[30svh] min-h-[240px] sm:h-[50svh] md:h-[70svh] lg:h-[100svh] lg:min-h-[600px]"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Grain overlay */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[5] opacity-[0.07] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <Swiper
        onSwiper={(s) => (swiperRef.current = s)}
        onAfterInit={runSlideIntro}
        onSlideChange={runSlideIntro}
        modules={[Autoplay, Keyboard, Mousewheel]}
        autoplay={{ delay: SLIDE_DURATION, disableOnInteraction: false }}
        keyboard={{ enabled: true }}
        mousewheel={{ forceToAxis: true, sensitivity: 1, thresholdDelta: 30 }}
        speed={900}
        loop
        className="h-full w-full"
      >
        {slides.map((slide, idx) => (
          <SwiperSlide key={slide.id}>
            <img
              src={slide.image}
              alt={slide.title}
              draggable={false}
              loading={idx === 0 ? "eager" : "lazy"}
              className="h-full w-full object-cover will-change-transform"
            />

            {/* Scrims — refined for legibility at all heights */}
            <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-black/90 via-black/50 to-black/10" />
            <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-black/90 via-black/20 to-black/30" />

            {/* Content */}
            <div className="absolute inset-0 z-10 flex flex-col justify-center">
              <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 md:px-12 lg:px-16">
                <div className="max-w-2xl">
                  {/* Eyebrow — hidden on very short mobile, shown from sm */}
                  <div className="mb-3 flex items-center gap-3 sm:mb-6 sm:gap-4">
                    <span
                      data-eyebrow-line
                      className="block h-px w-8 origin-left bg-white/70 sm:w-12"
                    />
                    <span
                      data-anim
                      className="text-[9px] font-medium uppercase tracking-[0.25em] text-white/80 sm:text-[11px] sm:tracking-[0.35em] md:text-xs"
                    >
                      {slide.tag}
                    </span>
                  </div>

                  {/* Title — scales from compact mobile to editorial desktop */}
                  <h2
                    data-title
                    className="mb-2 text-2xl font-semibold uppercase leading-[0.95] tracking-tight text-white drop-shadow-2xl sm:mb-4 sm:text-4xl md:mb-6 md:text-6xl lg:text-7xl xl:text-8xl"
                  >
                    {slide.title}
                  </h2>

                  {/* Description — hidden on mobile (30% height too short), shown from md */}
                  <p
                    data-anim
                    className="hidden max-w-md text-sm leading-relaxed text-white/75 md:block md:text-base lg:mb-10 lg:text-lg"
                  >
                    {slide.description}
                  </p>

                  {/* CTAs — single compact button on mobile, dual on desktop */}
                  <div data-anim className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <Link
                      href={slide.link}
                      className="group relative inline-flex items-center gap-2 overflow-hidden bg-white px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-black transition-colors duration-500 hover:text-white sm:px-7 sm:py-3 sm:text-xs sm:tracking-[0.2em] md:px-9 md:py-4 md:text-sm"
                    >
                      <span className="absolute inset-0 z-0 origin-bottom scale-y-0 bg-neutral-900 transition-transform duration-500 ease-out group-hover:scale-y-100" />
                      <span className="relative z-10">Shop Now</span>
                      <svg
                        className="relative z-10 h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-1 sm:h-4 sm:w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </Link>

                    {/* Secondary CTA — desktop only */}
                    <Link
                      href="/products"
                      className="hidden items-center border border-white/30 px-9 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-sm transition-colors duration-500 hover:border-white hover:bg-white/10 md:inline-flex md:text-sm"
                    >
                      View All
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Slide index watermark — desktop only */}
            <div className="pointer-events-none absolute bottom-10 right-6 z-10 hidden select-none items-end gap-3 md:right-12 md:flex">
              <span className="text-[10px] uppercase tracking-[0.3em] text-white/50">Collection</span>
              <span className="text-6xl font-light leading-none text-white/90 tabular-nums lg:text-7xl">
                {String(idx + 1).padStart(2, "0")}
              </span>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Bottom bar: bullets + counter + arrows */}
      <div className="absolute inset-x-0 bottom-0 z-20">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 pb-3 sm:gap-6 sm:px-6 sm:pb-6 md:px-12 md:pb-10 lg:px-16">
          {/* Bullets — compact on mobile */}
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => swiperRef.current?.slideToLoop(i)}
                aria-label={`Go to slide ${i + 1}`}
                className="group relative h-5 w-10 cursor-pointer sm:h-6 sm:w-14 md:w-20"
              >
                <span className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 bg-white/20 transition-colors duration-300 group-hover:bg-white/40" />
                <span
                  data-fill
                  className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 origin-left bg-white"
                  style={{ transform: "translateY(-50%) scaleX(0)" }}
                />
              </button>
            ))}
          </div>

          {/* Counter */}
          <div className="select-none text-[10px] tracking-[0.2em] text-white/70 tabular-nums sm:text-xs sm:tracking-[0.3em] md:text-sm">
            {String(active + 1).padStart(2, "0")}{" "}
            <span className="mx-1 text-white/40">/</span>{" "}
            {String(slides.length).padStart(2, "0")}
          </div>

          {/* Arrows — desktop only */}
          <div className="hidden items-center gap-3 md:flex">
            <button
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label="Previous slide"
              className="flex h-11 w-11 items-center justify-center border border-white/25 text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-black"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M11 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              onClick={() => swiperRef.current?.slideNext()}
              aria-label="Next slide"
              className="flex h-11 w-11 items-center justify-center border border-white/25 text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-black"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Scroll hint — desktop only */}
      <div className="pointer-events-none absolute bottom-24 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex">
        <span className="text-[10px] uppercase tracking-[0.3em] text-white/50">Scroll</span>
        <span className="relative h-10 w-px overflow-hidden bg-white/20">
          <span className="absolute inset-0 block h-1/2 w-full origin-top animate-[scrollHint_1.8s_ease-in-out_infinite] bg-white/80" />
        </span>
      </div>

      <style jsx>{`
        @keyframes scrollHint {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(200%); }
        }
      `}</style>
    </section>
  );
}