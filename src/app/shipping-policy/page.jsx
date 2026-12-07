import { Banknote, Clock, Truck } from "lucide-react";
import { pageMeta } from "@/lib/site";
import InfoPage from "../components/InfoPage/InfoPage";

export const metadata = pageMeta({
  title: "Shipping Policy: Delivery in Bangladesh",
  description: "Delivery time, delivery charges inside and outside Dhaka, and cash on delivery at MR Imperial.",
  path: "/shipping-policy",
});

const points = [
  { icon: Clock, title: "Delivery time", text: "Estimated 5–7 days. Your estimated dates are shown at checkout." },
  { icon: Truck, title: "Delivery charge", text: "Depends on whether you are inside or outside Dhaka. The exact charge is shown before you confirm your order." },
  { icon: Banknote, title: "Payment", text: "Cash on delivery: pay when you receive your order." },
];

export default function ShippingPolicyPage() {
  return (
    <InfoPage eyebrow="Support" title="Shipping Policy" intro="How your order gets to you.">
      <div className="space-y-4">
        {points.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-5">
            <Icon className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-700" />
            <div>
              <h2 className="font-semibold text-stone-900">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-stone-600">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </InfoPage>
  );
}
