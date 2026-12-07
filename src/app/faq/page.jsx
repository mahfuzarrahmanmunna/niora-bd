import { ChevronDown } from "lucide-react";
import { pageMeta } from "@/lib/site";
import JsonLd from "../components/JsonLd/JsonLd";
import InfoPage from "../components/InfoPage/InfoPage";

export const metadata = pageMeta({
  title: "FAQ: Ordering, Payment & Delivery",
  description: "How to order from MR Imperial, pay cash on delivery, track your parcel and how long delivery takes in Bangladesh.",
  path: "/faq",
});

const faqs = [
  ["How do I place an order?", "Press Order now on a product, then enter your name, phone number and address. You don't need an account."],
  ["How do I pay?", "Cash on delivery: you pay when you receive your order."],
  ["How long does delivery take?", "Delivery is estimated at 5–7 days. Your estimated dates are shown at checkout."],
  ["How much is delivery?", "It depends on whether you are inside or outside Dhaka. The exact charge is shown before you confirm."],
  ["How can I track my order?", "Open Track Order on the same phone or computer you ordered from. Otherwise, contact us with your phone number."],
  ["Something is wrong with my order. What should I do?", "WhatsApp us on +880 1348-286448 or call +880 1348-286448 and we'll help."],
];

export default function FaqPage() {
  return (
    <InfoPage eyebrow="Support" title="FAQ" intro="Quick answers about ordering, payment and delivery.">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
        }}
      />
      <div className="divide-y divide-stone-200 border border-stone-200 bg-white">
        {faqs.map(([question, answer]) => (
          <details key={question} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-medium text-stone-900 [&::-webkit-details-marker]:hidden">
              {question}
              <ChevronDown className="h-4 w-4 flex-shrink-0 text-amber-700 transition-transform group-open:rotate-180" />
            </summary>
            <p className="px-5 pb-5 text-sm leading-relaxed text-stone-600">{answer}</p>
          </details>
        ))}
      </div>
    </InfoPage>
  );
}
