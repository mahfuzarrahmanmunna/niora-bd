"use client";
import { useRef } from "react";
import Reviews from "./Reviews";

// Renders *bold* markers, which sellers paste in from WhatsApp.
function RichText({ text }) {
  return text
    .split(/(\*[^*]+\*)/g)
    .map((part, i) =>
      /^\*[^*]+\*$/.test(part) ? (
        <strong key={i} className="font-semibold text-stone-900">{part.slice(1, -1)}</strong>
      ) : (
        part.replace(/\*/g, "")
      )
    );
}

// Groups plain text into paragraphs and lists ("1. text", "⑤. text", "- text").
function Description({ text }) {
  const blocks = [];
  (text || "").split(/\n+/).map((line) => line.trim()).filter(Boolean).forEach((line) => {
    const item = line.match(/^(?:[\d০-৯]+[.)।]|[①-⑳][.)]?|[-•✅✔])\s*(.+)$/u);
    const last = blocks[blocks.length - 1];
    if (!item) blocks.push({ type: "p", text: line });
    else if (last?.type === "list") last.items.push(item[1]);
    else blocks.push({ type: "list", items: [item[1]] });
  });

  if (!blocks.length) return <p className="text-stone-600">No description yet. Message us on WhatsApp for details.</p>;

  return (
    <div className="max-w-3xl space-y-5 text-base leading-relaxed text-stone-700 md:text-lg md:leading-relaxed">
      {blocks.map((block, i) =>
        block.type === "p" ? (
          <p key={i}><RichText text={block.text} /></p>
        ) : (
          <ul key={i} className="space-y-3">
            {block.items.map((item, j) => (
              <li key={j} className="flex gap-3">
                <span aria-hidden className="mt-[0.7em] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-600" />
                <span><RichText text={item} /></span>
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  );
}

const isHex = (value) => /^#[0-9a-f]{3,8}$/i.test(value);

function getSpecs(product) {
  const join = (value) => (Array.isArray(value) ? value.filter(Boolean).join(", ") : value);
  const custom = Object.entries(product.customAttributes || {}).map(([key, value]) => {
    const text = String(join(value) ?? "");
    const label = key.replace(/[_-]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2");
    return [isHex(text) ? "Colour" : label, text];
  });
  return [
    ["Brand", product.brand],
    ["Category", product.category],
    ["Colour", product.color],
    ["Material", product.material],
    ["Sizes", join(product.sizes)],
    ["Features", join(product.features)],
    ["Ingredients", join(product.ingredients)],
    ...custom,
  ].filter(([, value]) => value && String(value).trim());
}

function Specifications({ product }) {
  return (
    <dl className="max-w-3xl divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white">
      {getSpecs(product).map(([label, value], i) => (
        <div key={`${label}-${i}`} className="grid grid-cols-[7.5rem_1fr] gap-4 px-5 py-4 sm:grid-cols-[12rem_1fr]">
          <dt className="capitalize text-stone-500">{label}</dt>
          <dd className="break-words font-medium capitalize text-stone-900">
            {isHex(value) ? (
              <span className="block h-6 w-6 rounded-full border border-stone-300" style={{ backgroundColor: value }} title={value} />
            ) : (
              value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function ProductTabs({ product, reviews, onReviewAdded, active, onChange }) {
  const refs = useRef({});
  const tabs = [
    { id: "description", label: "Description", content: <Description text={product.description} /> },
    { id: "specifications", label: "Specifications", content: <Specifications product={product} /> },
    {
      id: "reviews",
      label: `Reviews (${reviews.length})`,
      content: <Reviews productId={product._id} reviews={reviews} onAdded={onReviewAdded} />,
    },
  ];

  const onKeyDown = (e) => {
    const current = tabs.findIndex((t) => t.id === active);
    const next = {
      ArrowRight: (current + 1) % tabs.length,
      ArrowLeft: (current - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    onChange(tabs[next].id);
    refs.current[tabs[next].id]?.focus();
  };

  return (
    <section id="details" className="mt-12 scroll-mt-28 md:mt-20">
      <div role="tablist" aria-label="Product information" onKeyDown={onKeyDown} className="flex gap-1 rounded-2xl bg-stone-200/70 p-1 sm:inline-flex">
        {tabs.map((tab) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(el) => { refs.current[tab.id] = el; }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(tab.id)}
              className={`flex-1 whitespace-nowrap px-2 py-3 text-sm font-semibold transition-colors sm:px-7 sm:text-base ${
                selected ? "bg-white text-ink shadow-sm" : "text-stone-600 hover:text-stone-900"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`panel-${tab.id}`}
          aria-labelledby={`tab-${tab.id}`}
          hidden={tab.id !== active}
          className="pt-8"
        >
          {tab.content}
        </div>
      ))}
    </section>
  );
}
