"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaLinkedinIn,
  FaWhatsapp,
  FaArrowRight,
  FaShieldAlt,
  FaTruck,
  FaUndo,
  FaHeadset,
  FaChevronDown,
} from "react-icons/fa";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// ============ ACCORDION COLUMN (mobile) ============
const FooterColumn = ({ title, links, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-amber-900/20 md:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="md:hidden w-full flex items-center justify-between py-4 text-left"
        aria-expanded={open}
      >
        <h3 className="text-[11px] uppercase tracking-[0.25em] font-semibold text-amber-300">
          {title}
        </h3>
        <FaChevronDown
          className={`h-3 w-3 text-amber-300/60 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <h3 className="hidden md:block text-[11px] uppercase tracking-[0.25em] font-semibold text-amber-300 mb-4">
        {title}
      </h3>

      <div
        className={`md:block ${
          open ? "block pb-4" : "hidden md:block"
        }`}
      >
        <ul className="space-y-2.5 md:space-y-3">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-[13px] md:text-sm text-amber-100/60 hover:text-amber-300 transition-colors inline-flex items-center gap-2 group"
              >
                <span className="h-px w-0 bg-amber-400 transition-all duration-300 group-hover:w-3" />
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const Footer = () => {
  const footerRef = useRef(null);

  useEffect(() => {
    if (!footerRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top 90%",
          toggleActions: "play none none none",
        },
      });

      tl.from("[data-footer-trust]", { y: 20, opacity: 0, duration: 0.5 })
        .from("[data-footer-news]", { y: 20, opacity: 0, duration: 0.6 }, "-=0.2")
        .from(
          "[data-footer-col]",
          { y: 20, opacity: 0, duration: 0.5, stagger: 0.08 },
          "-=0.3"
        )
        .from("[data-footer-bottom]", { opacity: 0, duration: 0.6 }, "-=0.2");
    }, footerRef);
    return () => ctx.revert();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    const email = form.email.value;
    if (email) {
      console.log("Newsletter signup:", email);
      form.reset();
    }
  };

  const quickLinks = [
    { href: "/", label: "Home" },
    { href: "/all-products", label: "All Products" },
    { href: "/about-us", label: "About Us" },
    { href: "/contact", label: "Contact" },
    { href: "/manage-my-order", label: "Track Order" },
  ];

  const customerService = [
    { href: "/shipping-policy", label: "Shipping Policy" },
    { href: "/return-policy", label: "Return & Refund" },
    { href: "/privacy-policy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms & Conditions" },
    { href: "/faq", label: "FAQ" },
  ];

  const categories = [
    { href: "/products?category=Makeup", label: "Makeup" },
    { href: "/products?category=Skincare", label: "Skincare" },
    { href: "/products?category=Hair Care", label: "Hair Care" },
    { href: "/products?category=Fragrance", label: "Fragrance" },
    { href: "/products?category=Tools", label: "Tools" },
  ];

  // Compact trust badges — just icon + title (no description on mobile)
  const trustBadges = [
    { icon: FaTruck, title: "Fast Delivery" },
    { icon: FaShieldAlt, title: "Secure Payment" },
    { icon: FaUndo, title: "Easy Returns" },
    { icon: FaHeadset, title: "24/7 Support" },
  ];

  const socials = [
    { icon: FaFacebookF, href: "https://facebook.com", label: "Facebook" },
    { icon: FaInstagram, href: "https://instagram.com", label: "Instagram" },
    { icon: FaYoutube, href: "https://youtube.com", label: "YouTube" },
    { icon: FaLinkedinIn, href: "https://linkedin.com", label: "LinkedIn" },
    { icon: FaWhatsapp, href: "https://wa.me/8801518997176", label: "WhatsApp" },
  ];

  return (
    <footer
      ref={footerRef}
      className="relative overflow-hidden bg-[#0c0904] text-white"
    >
      {/* Layered gold glow background */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at 15% 20%, rgba(217, 168, 79, 0.08), transparent 50%), radial-gradient(circle at 85% 80%, rgba(180, 130, 50, 0.06), transparent 55%)",
        }}
      />

      {/* ===== COMPACT TRUST BADGES STRIP ===== */}
      <div
        data-footer-trust
        className="relative z-10 border-b border-amber-900/30"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-4 divide-x divide-amber-900/20">
            {trustBadges.map((badge, i) => {
              const Icon = badge.icon;
              return (
                <div
                  key={i}
                  className="flex flex-col items-center text-center py-4 md:py-6 px-2 hover:bg-amber-400/[0.03] transition-colors"
                >
                  <Icon className="h-4 w-4 md:h-5 md:w-5 text-amber-400 mb-1.5 md:mb-2" />
                  <span className="text-[9px] md:text-[11px] font-semibold uppercase tracking-[0.15em] md:tracking-[0.2em] text-amber-100">
                    <span className="hidden sm:inline">{badge.title}</span>
                    <span className="sm:hidden">
                      {badge.title.split(" ")[0]}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-16">
        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-amber-900/40 to-transparent mb-6 md:mb-12" />

        {/* ===== MAIN GRID ===== */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 md:gap-8 lg:gap-12">
          {/* Brand column — compact on mobile */}
          <div data-footer-col className="lg:col-span-4">
            <Link href="/" className="flex items-baseline mb-3 md:mb-5">
              <span className="text-xl md:text-2xl font-bold uppercase tracking-[0.18em] text-white">
                mrimperial<span className="text-amber-400">.</span>
              </span>
            </Link>
            <p className="text-xs md:text-sm text-amber-100/60 leading-relaxed mb-4 md:mb-6 max-w-sm">
              Your trusted destination for quality products and a seamless
              shopping experience. Shop with confidence.
            </p>

            {/* Contact — inline on mobile */}
            <ul className="space-y-2 md:space-y-3">
              <li className="flex items-start gap-2.5">
                <FaMapMarkerAlt className="h-3.5 w-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
                <span className="text-xs md:text-sm text-amber-100/70">
                  Dhaka, Bangladesh
                </span>
              </li>
              <li>
                <a
                  href="tel:+8801314181695"
                  className="flex items-center gap-2.5 text-xs md:text-sm text-amber-100/70 hover:text-amber-300 transition-colors"
                >
                  <FaPhoneAlt className="h-3.5 w-3.5 text-amber-400 flex-shrink-0" />
                  +880 1314-181695
                </a>
              </li>
              <li>
                <a
                  href="mailto:mdmahfuzarrahmanmunna44@gmail.com"
                  className="flex items-center gap-2.5 text-xs md:text-sm text-amber-100/70 hover:text-amber-300 transition-colors"
                >
                  <FaEnvelope className="h-3.5 w-3.5 text-amber-400 flex-shrink-0" />
                  mdmahfuzarrahmanmunna44@gmail.com
                </a>
              </li>
            </ul>

            {/* Social icons — shown inline on mobile, in column on desktop */}
            <div className="md:hidden flex gap-2 mt-5">
              {socials.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex h-8 w-8 items-center justify-center border border-amber-900/40 text-amber-100/70 hover:bg-amber-500 hover:text-stone-900 hover:border-amber-500 transition-all duration-300"
                  >
                    <Icon className="h-3 w-3" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Link columns — accordion on mobile, grid on desktop */}
          <div
            data-footer-col
            className="md:col-span-1 lg:col-span-2 lg:pl-4 border-t border-amber-900/20 md:border-0 md:pt-0 pt-2"
          >
            <FooterColumn title="Quick Links" links={quickLinks} />
          </div>

          <div
            data-footer-col
            className="md:col-span-1 lg:col-span-2 lg:pl-4 border-t border-amber-900/20 md:border-0"
          >
            <FooterColumn title="Categories" links={categories} />
          </div>

          <div
            data-footer-col
            className="md:col-span-1 lg:col-span-2 lg:pl-4 border-t border-amber-900/20 md:border-0"
          >
            <FooterColumn title="Support" links={customerService} />
          </div>

          {/* Social + payment — desktop only column */}
          <div data-footer-col className="lg:col-span-2 hidden lg:block">
            <h3 className="text-[11px] uppercase tracking-[0.25em] font-semibold text-amber-300 mb-4">
              Follow Us
            </h3>
            <div className="flex flex-wrap gap-2 mb-6">
              {socials.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex h-9 w-9 items-center justify-center border border-amber-900/40 text-amber-100/70 hover:bg-amber-500 hover:text-stone-900 hover:border-amber-500 transition-all duration-300"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                );
              })}
            </div>

            <h3 className="text-[11px] uppercase tracking-[0.25em] font-semibold text-amber-300 mb-3">
              We Accept
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {["VISA", "MASTER", "bKash", "NAGAD", "Rocket"].map((p) => (
                <span
                  key={p}
                  className="px-2 py-1 text-[9px] font-bold uppercase tracking-wider bg-amber-900/20 border border-amber-900/40 text-amber-100/60"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Payment methods — mobile inline strip */}
        <div className="md:hidden mt-6 pt-6 border-t border-amber-900/20">
          <p className="text-[10px] uppercase tracking-[0.25em] text-amber-300 mb-3 text-center">
            We Accept
          </p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {["VISA", "MASTER", "bKash", "NAGAD", "Rocket"].map((p) => (
              <span
                key={p}
                className="px-2 py-1 text-[9px] font-bold uppercase tracking-wider bg-amber-900/20 border border-amber-900/40 text-amber-100/60"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ===== BOTTOM BAR — compact ===== */}
      <div
        data-footer-bottom
        className="relative z-10 border-t border-amber-900/30 bg-[#080603]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 md:py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-1.5 md:gap-3 text-center">
            <p className="text-[10px] md:text-[11px] text-amber-100/50 uppercase tracking-wider">
              © {new Date().getFullYear()} MR Imperial. All rights reserved.
            </p>
            <p className="text-[10px] md:text-[11px] text-amber-100/40 uppercase tracking-wider">
              Crafted with{" "}
              <span className="text-amber-400">excellence</span> in Bangladesh
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;