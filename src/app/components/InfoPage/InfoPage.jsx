import Link from "next/link";

export default function InfoPage({ eyebrow, title, intro, children }) {
  return (
    <div className="min-h-screen bg-stone-50">
      <div
        className="bg-[#14120d] pt-24 md:pt-32"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 30%, rgba(217, 168, 79, 0.15), transparent 50%), radial-gradient(circle at 80% 70%, rgba(180, 130, 50, 0.1), transparent 55%)",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 md:pb-14 lg:px-8">
          <nav className="mb-6 flex items-center gap-2 text-[13px] tracking-wide text-amber-300/60">
            <Link href="/" className="transition-colors hover:text-amber-200">
              Home
            </Link>
            <span className="text-amber-300/30">/</span>
            <span className="text-amber-200">{title}</span>
          </nav>
          <p className="mb-2 text-[13px] tracking-wide text-amber-400">
            {eyebrow}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-white md:text-5xl">
            {title}
            <span className="text-amber-400">.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-amber-100/70 md:text-base">
            {intro}
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-14 lg:px-8">
        <div className="max-w-4xl">{children}</div>
      </div>
    </div>
  );
}
