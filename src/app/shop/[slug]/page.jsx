import Link from "next/link";
import { notFound } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import JsonLd from "@/app/components/JsonLd/JsonLd";
import ProductCard from "@/app/components/ProductCard/ProductCard";
import { listProducts } from "@/lib/catalog";
import { whatsappLink } from "@/lib/contact";
import { DEPARTMENT_NAMES, categoryHref, departmentFromSlug, departmentOf, departmentSlug } from "@/lib/departments";
import { DEPARTMENT_SEO } from "@/lib/departmentSeo";
import { productHref } from "@/lib/product";
import { absolute, breadcrumbs, pageMeta, plainName } from "@/lib/site";

export const revalidate = 3600;
export const dynamicParams = false;

export const generateStaticParams = () => DEPARTMENT_NAMES.map((name) => ({ slug: departmentSlug(name) }));

const load = async (slug) => {
  const name = departmentFromSlug(slug);
  if (!name) notFound();
  const products = (await listProducts()).filter((p) => departmentOf(p.category) === name);
  return { name, products, seo: DEPARTMENT_SEO[name] };
};

export async function generateMetadata({ params }) {
  const { name, products, seo } = await load((await params).slug);
  // An empty shelf is a poor search result; it gets listed once it has products.
  return pageMeta({ title: seo.title, description: seo.description, path: categoryHref(name), index: products.length > 0 });
}

export default async function DepartmentPage({ params }) {
  const { name, products, seo } = await load((await params).slug);

  return (
    <div className="min-h-screen bg-stone-50">
      <JsonLd data={breadcrumbs([["Home", "/"], [name, categoryHref(name)]])} />
      {products.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: seo.heading,
            description: seo.description,
            url: absolute(categoryHref(name)),
            mainEntity: {
              "@type": "ItemList",
              itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: plainName(p), url: absolute(productHref(p)) })),
            },
          }}
        />
      )}

      <header className="bg-night pt-24 text-white md:pt-36">
        <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 md:pb-14 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-5 flex gap-2 text-sm text-white/65">
            <Link href="/" className="hover:text-white">Home</Link>
            <span aria-hidden>/</span>
            <span className="text-white">{name}</span>
          </nav>
          <h1 className="text-4xl md:text-6xl">{seo.heading}</h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-white/80">{seo.copy}</p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-16 lg:px-8">
        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
            {products.map((product, i) => <ProductCard key={product._id} product={product} index={i} />)}
          </div>
        ) : (
          <div className="rounded-3xl border border-stone-200 bg-white px-6 py-14 text-center">
            <h2 className="text-2xl text-stone-900">New items are on the way</h2>
            <p className="mx-auto mt-2 max-w-sm text-stone-600">Tell us what you need and we will let you know what we have.</p>
            <a href={whatsappLink(`Hello! I'm looking for: ${name}`)} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 bg-ink px-6 py-3.5 font-semibold text-white hover:bg-amber-800">
              <FaWhatsapp className="h-5 w-5" /> Ask on WhatsApp
            </a>
          </div>
        )}

        <p lang="bn" className="mt-14 max-w-3xl leading-loose text-stone-700">{seo.bangla}</p>

        <nav aria-label="More categories" className="mt-8 flex flex-wrap gap-2">
          {DEPARTMENT_NAMES.filter((n) => n !== name).map((n) => (
            <Link key={n} href={categoryHref(n)} className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-medium text-stone-700 hover:border-ink">{n}</Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
