"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";
import {
  ShieldCheck,
  Sparkles,
  Headphones,
  BadgePercent,
  Handshake,
  ArrowRight,
} from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// ============ BANNER ============
const AboutBanner = () => {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-eyebrow]", { y: 30, opacity: 0, duration: 0.8 })
        .from(
          "[data-title] span",
          {
            yPercent: 120,
            opacity: 0,
            duration: 1,
            stagger: 0.08,
            ease: "power4.out",
          },
          "-=0.4"
        )
        .from("[data-tagline]", { y: 20, opacity: 0, duration: 0.7 }, "-=0.5")
        .from("[data-desc]", { y: 20, opacity: 0, duration: 0.7 }, "-=0.5")
        .from(
          "[data-stat]",
          { y: 20, opacity: 0, duration: 0.6, stagger: 0.1 },
          "-=0.4"
        );

      gsap.to("[data-glow]", {
        yPercent: 25,
        ease: "none",
        scrollTrigger: {
          trigger: ref.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  const title = "About MR Imperial";
  const stats = [
    { value: "2", label: "Founders" },
    { value: "100%", label: "Commitment" },
    { value: "∞", label: "Trust Built" },
  ];

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-[#0c0904] pt-32 pb-20 md:pt-44 md:pb-32"
    >
      {/* Gold glow */}
      <div
        data-glow
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at 25% 30%, rgba(217, 168, 79, 0.2), transparent 50%), radial-gradient(circle at 75% 70%, rgba(180, 130, 50, 0.15), transparent 55%)",
        }}
      />
      {/* Grid */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />
      {/* Grain */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] opacity-[0.06] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          data-eyebrow
          className="mb-6 text-[10px] md:text-[11px] uppercase tracking-[0.25em] md:tracking-[0.3em] text-amber-300/70"
        >
          <Link href="/" className="hover:text-amber-200 transition-colors">
            Home
          </Link>
          <span className="mx-2 text-amber-300/40">/</span>
          <span className="text-amber-200">About</span>
        </nav>

        <h1
          data-title
          className="mb-6 text-4xl font-semibold uppercase leading-[0.95] tracking-tight text-white sm:text-5xl md:text-7xl lg:text-8xl"
        >
          {title.split(" ").map((word, i) => (
            <span
              key={i}
              className="inline-block overflow-hidden align-bottom pb-1 md:pb-2 -mb-1 md:-mb-2 mr-2 md:mr-3"
            >
              <span className="inline-block will-change-transform">{word}</span>
            </span>
          ))}
          <span className="text-amber-400">.</span>
        </h1>

        <p
          data-tagline
          className="text-base md:text-2xl font-light text-amber-100/80 mb-4 md:mb-6 max-w-3xl"
        >
          Your Trust. Our Commitment. A Better Shopping Experience.
        </p>

        <p
          data-desc
          className="max-w-xl text-sm md:text-lg leading-relaxed text-amber-100/60 mb-10 md:mb-12"
        >
          Welcome to MR Imperial — your destination for quality products,
          thoughtful choices, and a seamless online shopping experience.
        </p>

        <div className="flex flex-wrap gap-8 md:gap-16">
          {stats.map((s) => (
            <div key={s.label} data-stat>
              <div className="text-2xl md:text-4xl font-semibold text-amber-400 tabular-nums">
                {s.value}
              </div>
              <div className="mt-1 text-[10px] md:text-[11px] uppercase tracking-[0.2em] md:tracking-[0.25em] text-amber-200/50">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-[5] h-16 md:h-24 bg-gradient-to-b from-transparent to-stone-50" />
    </section>
  );
};

// ============ SECTION HEADING ============
const SectionHeading = ({ eyebrow, title, light = false }) => (
  <div className="mb-10 md:mb-14">
    <p
      className={`text-[11px] uppercase tracking-[0.25em] mb-3 ${
        light ? "text-amber-300/70" : "text-amber-700"
      }`}
    >
      {eyebrow}
    </p>
    <h2
      className={`text-3xl md:text-5xl font-semibold uppercase leading-[0.95] tracking-tight ${
        light ? "text-white" : "text-stone-900"
      }`}
    >
      {title}
      <span className="text-amber-400">.</span>
    </h2>
  </div>
);

// ============ OUR STORY ============
const OurStory = () => {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-story-text]", {
        y: 30,
        opacity: 0,
        duration: 0.9,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 75%",
          toggleActions: "play none none none",
        },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="bg-stone-50 py-20 md:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="The Beginning" title="Our Story" />
          </div>
          <div className="lg:col-span-7 space-y-6 text-stone-700 leading-relaxed">
            <p data-story-text className="text-lg md:text-xl text-stone-900 font-light">
              MR Imperial was founded with a shared vision: to create a reliable
              online shopping destination where customers can discover products
              that suit their needs and expectations.
            </p>
            <p data-story-text>
              Built on the partnership of{" "}
              <span className="font-semibold text-stone-900">
                Mahfuzar Rahman Munna
              </span>{" "}
              and{" "}
              <span className="font-semibold text-stone-900">
                Mahmudul Hassan Maruf
              </span>
              , MR Imperial represents our shared commitment to
              entrepreneurship, innovation, and customer satisfaction.
            </p>
            <p data-story-text>
              As we grow, we aim to continuously expand our product selection,
              improve the shopping experience, and establish MR Imperial as a
              name customers can confidently choose. Every decision we make
              begins with a single question: does this serve our customers
              better?
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

// ============ MISSION + VISION ============
const MissionVision = () => {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-mv-card]", {
        y: 50,
        opacity: 0,
        duration: 0.9,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 75%",
          toggleActions: "play none none none",
        },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="bg-[#0c0904] py-20 md:py-32 relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at 50% 0%, rgba(217, 168, 79, 0.1), transparent 60%)",
        }}
      />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 md:mb-16">
          <p className="text-[11px] uppercase tracking-[0.25em] text-amber-300/70 mb-3">
            What Drives Us
          </p>
          <h2 className="text-3xl md:text-5xl font-semibold uppercase leading-[0.95] tracking-tight text-white">
            Mission & Vision<span className="text-amber-400">.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
          <div
            data-mv-card
            className="group relative border border-amber-900/30 bg-[#15110a] p-8 md:p-12 hover:border-amber-700/50 transition-colors duration-500"
          >
            <div className="text-[11px] uppercase tracking-[0.3em] text-amber-400 mb-4">
              01 — Mission
            </div>
            <h3 className="text-2xl md:text-3xl font-semibold text-white mb-6">
              Make shopping simpler.
            </h3>
            <p className="text-amber-100/70 leading-relaxed mb-4">
              Our mission is to make online shopping more convenient and
              accessible by offering carefully selected products, competitive
              value, and customer-focused service.
            </p>
            <p className="text-amber-100/70 leading-relaxed">
              We strive to make every step of the shopping journey — from
              product discovery to delivery — simple, transparent, and
              satisfying.
            </p>
          </div>

          <div
            data-mv-card
            className="group relative border border-amber-900/30 bg-[#15110a] p-8 md:p-12 hover:border-amber-700/50 transition-colors duration-500"
          >
            <div className="text-[11px] uppercase tracking-[0.3em] text-amber-400 mb-4">
              02 — Vision
            </div>
            <h3 className="text-2xl md:text-3xl font-semibold text-white mb-6">
              Become a name you trust.
            </h3>
            <p className="text-amber-100/70 leading-relaxed mb-4">
              Our vision is to grow MR Imperial into a trusted e-commerce brand
              known for quality, reliability, and a commitment to customer
              satisfaction.
            </p>
            <p className="text-amber-100/70 leading-relaxed">
              We aspire to build a lasting relationship with every customer and
              create a shopping experience that brings them back with
              confidence.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

// ============ WHY SHOP WITH US ============
const WhyShopWithUs = () => {
  const ref = useRef(null);

  const values = [
    {
      icon: Sparkles,
      title: "Quality-Focused Selection",
      desc: "We aim to offer products selected with customer needs, usefulness, and value in mind.",
    },
    {
      icon: Headphones,
      title: "Convenient Online Shopping",
      desc: "Discover and order products through an accessible, user-friendly shopping experience.",
    },
    {
      icon: ShieldCheck,
      title: "Customer-First Service",
      desc: "We value every customer and strive to provide helpful, responsive, and respectful service.",
    },
    {
      icon: BadgePercent,
      title: "Value You Can Appreciate",
      desc: "We work to bring together product quality, fair pricing, and meaningful value.",
    },
    {
      icon: Handshake,
      title: "A Relationship Built on Trust",
      desc: "We believe customer trust is earned through honesty, transparency, and consistent service.",
    },
  ];

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-value]", {
        y: 40,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 75%",
          toggleActions: "play none none none",
        },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="bg-stone-50 py-20 md:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="The MR Imperial Difference" title="Why Shop With Us" />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {values.map((v, i) => {
            const Icon = v.icon;
            return (
              <div
                key={v.title}
                data-value
                className="group relative bg-white border border-stone-200 p-7 md:p-8 hover:border-amber-300 hover:shadow-[0_20px_40px_-15px_rgba(120,53,15,0.2)] transition-all duration-500"
              >
                <div className="flex h-12 w-12 items-center justify-center bg-amber-50 text-amber-700 mb-5 group-hover:bg-amber-500 group-hover:text-stone-900 transition-colors duration-500">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="text-[10px] uppercase tracking-[0.25em] text-stone-400 mb-2">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="text-lg font-semibold text-stone-900 mb-3 group-hover:text-amber-900 transition-colors">
                  {v.title}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">{v.desc}</p>
              </div>
            );
          })}

          {/* Pull quote card */}
          <div
            data-value
            className="relative bg-[#0c0904] p-7 md:p-8 flex flex-col justify-between overflow-hidden"
          >
            <div
              className="pointer-events-none absolute inset-0 z-0"
              style={{
                background:
                  "radial-gradient(circle at 70% 30%, rgba(217, 168, 79, 0.18), transparent 60%)",
              }}
            />
            <div className="relative z-10">
              <div className="text-4xl text-amber-400 leading-none mb-4">"</div>
              <p className="text-lg md:text-xl font-light text-amber-100 leading-snug">
                Trust is not promised — it is earned, one order at a time.
              </p>
            </div>
            <p className="relative z-10 mt-6 text-[10px] uppercase tracking-[0.25em] text-amber-300/60">
              — The MR Imperial Promise
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

// ============ FOUNDERS ============
const Founders = () => {
  const ref = useRef(null);

  const founders = [
    {
      name: "Mahfuzar Rahman Munna",
      role: "Co-Founder",
      initials: "MRM",
      bio: "Mahfuzar Rahman Munna brings a relentless customer-first mindset to MR Imperial. With a sharp eye for product curation and a deep belief in building trust through transparency, he leads with a focus on the details that shape every shopping experience — from the first click to the final delivery.",
    },
    {
      name: "Mahmudul Hassan Maruf",
      role: "Co-Founder",
      initials: "MHM",
      bio: "Mahmudul Hassan Maruf is driven by a vision of e-commerce built on honesty and dependability. His focus on long-term relationships over short-term gains shapes how MR Imperial approaches service, selection, and growth — always with the customer's confidence as the measure of success.",
    },
  ];

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-founder]", {
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 75%",
          toggleActions: "play none none none",
        },
      });
      gsap.from("[data-founders-note]", {
        y: 30,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "[data-founders-note]",
          start: "top 85%",
          toggleActions: "play none none none",
        },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="bg-stone-50 py-20 md:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="The People Behind" title="Meet Our Founders" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 mb-12">
          {founders.map((f) => (
            <div key={f.name} data-founder className="group">
              {/* Photo frame placeholder */}
              <div className="relative aspect-[4/5] mb-6 overflow-hidden bg-[#0c0904]">
                <div
                  className="pointer-events-none absolute inset-0 z-0"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 30%, rgba(217, 168, 79, 0.22), transparent 65%)",
                  }}
                />
                {/* Initials monogram — replace with <Image /> when photos are ready */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-7xl md:text-8xl font-semibold text-amber-400/90 tracking-tight">
                    {f.initials}
                  </span>
                </div>
                <div className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-black/80 to-transparent">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-amber-300 mb-1">
                    {f.role}
                  </p>
                  <h3 className="text-xl md:text-2xl font-semibold text-white">
                    {f.name}
                  </h3>
                </div>
              </div>
              <p className="text-stone-600 leading-relaxed">{f.bio}</p>
            </div>
          ))}
        </div>

        {/* Joint statement */}
        <div
          data-founders-note
          className="relative border-t border-stone-200 pt-12 max-w-3xl"
        >
          <p className="text-lg md:text-xl font-light text-stone-800 leading-relaxed">
            Together, we share a vision of building MR Imperial into a growing
            online retail brand that puts customers first. Through
            collaboration, continuous improvement, and a commitment to our
            values, we are working to make every customer interaction count.
          </p>
        </div>
      </div>
    </section>
  );
};

// ============ CLOSING PROMISE ============
const ClosingPromise = () => {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: ref.current,
          start: "top 70%",
          toggleActions: "play none none none",
        },
      });
      tl.from("[data-promise-eyebrow]", { y: 30, opacity: 0, duration: 0.8 })
        .from(
          "[data-promise-line]",
          { yPercent: 100, opacity: 0, duration: 1, stagger: 0.1 },
          "-=0.4"
        )
        .from("[data-promise-cta]", { y: 20, opacity: 0, duration: 0.7 }, "-=0.4");
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-[#0c0904] py-24 md:py-40"
    >
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(217, 168, 79, 0.18), transparent 60%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] opacity-[0.06] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
        <p
          data-promise-eyebrow
          className="text-[11px] uppercase tracking-[0.3em] text-amber-300/70 mb-8"
        >
          Our Promise to You
        </p>

        <h2 className="text-3xl md:text-5xl lg:text-6xl font-semibold uppercase leading-[1.05] tracking-tight text-white mb-10">
          <span className="block overflow-hidden">
            <span data-promise-line className="inline-block">
              Shop with Confidence.
            </span>
          </span>
          <span className="block overflow-hidden">
            <span data-promise-line className="inline-block text-amber-400">
              Choose with Trust.
            </span>
          </span>
        </h2>

        <p
          data-promise-eyebrow
          className="max-w-2xl mx-auto text-base md:text-lg leading-relaxed text-amber-100/70 mb-12"
        >
          At MR Imperial, every order is an opportunity to earn your trust. We
          are committed to making your shopping experience convenient,
          transparent, and rewarding. As we continue to grow, your
          satisfaction remains an important part of our journey.
        </p>

        <div
          data-promise-cta
          className="flex flex-wrap items-center justify-center gap-4"
        >
          <Link
            href="/all-products"
            className="group inline-flex items-center gap-3 bg-amber-500 px-9 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-stone-900 transition-colors duration-500 hover:bg-amber-400"
          >
            Explore Products
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center border border-amber-700/40 px-9 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-amber-100 transition-colors duration-500 hover:border-amber-400 hover:text-amber-300"
          >
            Get in Touch
          </Link>
        </div>
      </div>
    </section>
  );
};

// ============ MAIN PAGE ============
const AboutPage = () => {
  // Lenis smooth scroll
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    const rafId = requestAnimationFrame(raf);

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="bg-stone-50 min-h-screen">
      <AboutBanner />
      <OurStory />
      <MissionVision />
      <WhyShopWithUs />
      <Founders />
      <ClosingPromise />
    </div>
  );
};

export default AboutPage;