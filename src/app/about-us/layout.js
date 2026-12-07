import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "About MR Imperial, Online Shop in Bangladesh",
  description: "MR Imperial is an online shop in Dhaka, Bangladesh, selling watches, gadgets and trendy everyday items with cash on delivery nationwide.",
  path: "/about-us",
});

export default function AboutLayout({ children }) {
  return children;
}
