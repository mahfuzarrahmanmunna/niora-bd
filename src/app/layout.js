// src/app/layout.js
import { Figtree, Geist, Geist_Mono, Hind_Siliguri, Marcellus } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import Providers from "../provider/Provider";
import LayoutContent from "../provider/LayoutContent";
import JsonLd from "./components/JsonLd/JsonLd";
import { WHATSAPP_NUMBER } from "@/lib/contact";
import { OG_IMAGE, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
// import Providers from "@/provider/Provider";
// import LayoutContent from "@/provider/LayoutContent";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

const marcellus = Marcellus({
  variable: "--font-marcellus",
  subsets: ["latin"],
  weight: "400",
});

const bengali = Hind_Siliguri({
  variable: "--font-bengali",
  subsets: ["bengali"],
  weight: ["400", "500", "600"],
  preload: false,
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "MR Imperial | Online Shopping in Bangladesh",
    template: "%s | MR Imperial",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { title: SITE_NAME, description: SITE_DESCRIPTION, type: "website", locale: "en_BD", siteName: SITE_NAME, images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  // From Google Search Console; optional.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};

export const viewport = { themeColor: "#14120d" };

// Tells Google who the shop is, and which names people may search it by.
const organization = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "OnlineStore",
      "@id": `${SITE_URL}/#store`,
      name: SITE_NAME,
      alternateName: ["MR Imperial BD", "MrImperial", "Mr. Imperial", "MR Imperial Bangladesh", "Imperial BD", "মিস্টার ইম্পেরিয়াল"],
      url: SITE_URL,
      logo: `${SITE_URL}/brand/icon-512.png`,
      image: `${SITE_URL}${OG_IMAGE.url}`,
      description: SITE_DESCRIPTION,
      sameAs: ["https://www.facebook.com/mrimperialbd"],
      address: { "@type": "PostalAddress", addressLocality: "Dhaka", addressCountry: "BD" },
      areaServed: { "@type": "Country", name: "Bangladesh" },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: `+${WHATSAPP_NUMBER}`,
        contactType: "customer service",
        areaServed: "BD",
        availableLanguage: ["Bengali", "English"],
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: ["MR Imperial BD", "mrimperialbd.com"],
      publisher: { "@id": `${SITE_URL}/#store` },
      inLanguage: ["en", "bn"],
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Google Tag Manager */}
        <Script id="gtm-script" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];
            w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});
            var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
            j.async=true;
            j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
            f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-KZJDCLWF');
          `}
        </Script>
      </head>

      <body
        className={`${geistSans.variable} ${geistMono.variable} ${figtree.variable} ${marcellus.variable} ${bengali.variable} antialiased bg-gray-100 text-gray-900 min-h-screen`}
      >
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-KZJDCLWF"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>

        <JsonLd data={organization} />
        <Providers>
          <LayoutContent>{children}</LayoutContent>
        </Providers>
      </body>
    </html>
  );
}
