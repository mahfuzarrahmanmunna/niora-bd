import { FaWhatsapp } from "react-icons/fa";
import { dbConnect } from "@/lib/dbConnect";
import { whatsappLink } from "@/lib/contact";
import Hero from "./components/Home/Hero";
import Departments from "./components/Home/Departments";
import Collection from "./components/Home/Collection";
import About from "./components/Home/About";
import { SITE_DESCRIPTION, pageMeta } from "@/lib/site";

export const revalidate = 300;

export const metadata = pageMeta({
  title: { absolute: "MR Imperial | Online Shopping in Bangladesh: Watches, Gadgets & More" },
  description: SITE_DESCRIPTION,
  path: "/",
});

const FIELDS = [
  "name", "brand", "category", "price", "finalPrice", "discount", "rating",
  "stock", "imageUrls", "images", "imageUrl", "slug", "id", "shipping",
];

async function getProducts() {
  try {
    const collection = await dbConnect("products");
    const products = await collection
      .find({}, { projection: Object.fromEntries(FIELDS.map((f) => [f, 1])) })
      .sort({ rating: -1, createdAt: -1 })
      .limit(12)
      .toArray();
    return products.map((p) => ({ ...p, _id: p._id.toString() }));
  } catch (error) {
    console.error("Home products error:", error);
    return [];
  }
}

const steps = [
  ["Choose", "Tap Order now on the item you like."],
  ["Tell us where", "Your name, mobile number and address. No account needed."],
  ["Pay on arrival", "Pay cash when the courier reaches you."],
];

export default async function Home() {
  const products = await getProducts();

  return (
    <>
      <Hero />
      <Departments />
      <Collection products={products} />

      <section className="bg-stone-100">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <h2 className="text-3xl text-stone-900 md:text-4xl">Ordering takes a minute</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {steps.map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border border-amber-600 font-semibold text-amber-700">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-stone-900">{title}</h3>
                  <p className="mt-1 leading-relaxed text-stone-600">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <a
            href={whatsappLink("Hello! I need help choosing a product.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-10 inline-flex items-center gap-3 bg-ink px-6 py-4 font-semibold text-white transition-colors hover:bg-amber-800"
          >
            <FaWhatsapp className="h-5 w-5" /> Need help choosing? Chat on WhatsApp
          </a>
        </div>
      </section>

      <About />
    </>
  );
}
