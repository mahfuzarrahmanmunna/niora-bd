"use client";
import { usePathname } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import { whatsappLink } from "@/lib/contact";

export default function WhatsAppButton() {
  const pathname = usePathname();
  // These pages have a fixed order bar along the bottom on mobile.
  const aboveBar = pathname.startsWith("/product/") || pathname === "/payment";

  return (
    <a
      href={whatsappLink("Hello! I have a question about your products.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className={`fixed right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#1fa855] text-white shadow-lg transition-colors hover:bg-[#178a45] md:bottom-6 md:right-6 md:h-14 md:w-14 ${
        aboveBar ? "bottom-24" : "bottom-5"
      }`}
    >
      <FaWhatsapp className="h-6 w-6 md:h-7 md:w-7" />
    </a>
  );
}
