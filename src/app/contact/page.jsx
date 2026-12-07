import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { pageMeta } from "@/lib/site";
import InfoPage from "../components/InfoPage/InfoPage";

export const metadata = pageMeta({
  title: "Contact: Phone & WhatsApp",
  description: "Contact MR Imperial in Dhaka, Bangladesh. Call or WhatsApp +880 1348-286448 about a product or your order.",
  path: "/contact",
});

const channels = [
  { icon: Phone, label: "Call us", value: "+880 1348-286448", href: "tel:+8801348286448" },
  { icon: MessageCircle, label: "WhatsApp", value: "+880 1348-286448", href: "https://wa.me/8801348286448" },
  {
    icon: Mail,
    label: "Email",
    value: "mdmahfuzarrahmanmunna44@gmail.com",
    href: "mailto:mdmahfuzarrahmanmunna44@gmail.com",
  },
  { icon: MapPin, label: "Location", value: "Dhaka, Bangladesh" },
];

export default function ContactPage() {
  return (
    <InfoPage
      eyebrow="We're here to help"
      title="Contact"
      intro="Questions about a product or an order? Reach us whichever way is easiest for you."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {channels.map(({ icon: Icon, label, value, href }) => {
          const Tag = href ? "a" : "div";
          return (
            <Tag
              key={label}
              href={href}
              className={`flex min-w-0 items-center gap-4 rounded-2xl border border-stone-200 bg-white p-5 ${
                href ? "transition-colors hover:border-amber-400" : ""
              }`}
            >
              <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center border border-amber-200 bg-amber-50 text-amber-700">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs text-stone-500">{label}</span>
                <span className="block break-all font-medium text-stone-900">{value}</span>
              </span>
            </Tag>
          );
        })}
      </div>
    </InfoPage>
  );
}
