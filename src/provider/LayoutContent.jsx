// src/app/LayoutContent.js
"use client";
import { Suspense } from "react";
// import BottomNavbar from "@/app/components/BottomNavbar/BottomNavbar";
// import SearchBar from "@/app/components/SearchBar/page";
import TopNavbar from "../app/components/TopNavbar/TopNavbar";
import { usePathname } from "next/navigation";
import WhatsAppButton from "../app/components/WhatsAppButton/WhatsAppButton";
import CartDrawer from "../app/components/CartDrawer/CartDrawer";
import Footer from "../app/components/Footer/Footer";
// import BottomNavbar from "./components/BottomNavbar/BottomNavbar";
// import SearchBar from "./components/SearchBar/page";
// import TopNavbar from "./components/TopNavbar/TopNavbar";

export default function LayoutContent({ children }) {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith("/dashboard");

  return (
    <div className={`min-h-screen flex flex-col text-gray-900 ${isDashboard ? "bg-gray-100" : "storefront bg-stone-50"}`}>
      <main className="flex-grow">
        {/* TOP NAVBAR: Hidden on dashboard */}
        {!isDashboard && (
          <div className=" md:flex ">
            <Suspense
              fallback={<div className="h-16 bg-white shadow-sm " />}
            >
              <TopNavbar />
            </Suspense>
          </div>
        )}
        {!isDashboard && <WhatsAppButton />}
        {/* CONTENT WRAPPER: Provides padding and a card-like background for content */}
        <div className={`${!isDashboard && ""}`}>
          <div className="">
            <CartDrawer />
            {children}
          </div>
        </div>
      </main>

      {/* MOBILE BOTTOM NAVBAR: Fixed at the bottom of the screen on mobile, but not on dashboard */}
      {!isDashboard && (
        <nav className="">
          {/* <BottomNavbar /> */}
          <Footer />
        </nav>
      )}
    </div>
  );
}
