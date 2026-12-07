import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DEPARTMENT_NAMES, categoryHref } from "@/lib/departments";
import { SLIDES, tileImage } from "./heroSlides";

const slideOf = (name) => SLIDES.find((s) => s.name === name) ?? SLIDES[0];

// A wide tile opens and closes the grid; the four between show the tall photo,
// which keeps the product whole above the name.
export default function Departments() {
  const last = DEPARTMENT_NAMES.length - 1;
  return (
    <nav aria-label="Shop by category" className="bg-stone-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-14 lg:px-8">
        <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {DEPARTMENT_NAMES.map((name, i) => {
            const wide = i === 0 || i === last;
            const slide = slideOf(name);
            const image = tileImage(slide.id);
            return (
              <li key={name} className={wide ? "col-span-2" : ""}>
                <Link
                  href={categoryHref(name)}
                  className={`group relative block overflow-hidden rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700 lg:h-80 ${wide ? "h-52 md:h-80" : "h-56 md:h-[26rem]"}`}
                  style={{ backgroundColor: slide.tint }}
                >
                  <Image
                    src={wide ? image.wide : image.tall}
                    alt=""
                    fill
                    sizes={wide ? "(max-width: 1280px) 100vw, 640px" : "(max-width: 1024px) 50vw, 320px"}
                    style={wide ? { objectPosition: `${slide.focus} 25%` } : undefined}
                    className={`object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none ${wide ? "" : "object-top"}`}
                  />
                  <span className="absolute inset-0" style={{ background: `linear-gradient(to top, ${slide.tint} 8%, color-mix(in srgb, ${slide.tint} 70%, transparent) 26%, transparent 55%)` }} />
                  <span className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 md:inset-x-6 md:bottom-5">
                    <span className="font-[family-name:var(--font-marcellus)] text-lg leading-tight text-white md:text-2xl">{name}</span>
                    <span aria-hidden className={`h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-amber-400 text-night transition-colors group-hover:bg-white md:flex ${wide ? "flex" : "hidden"}`}>
                      <ArrowUpRight className="h-5 w-5" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
