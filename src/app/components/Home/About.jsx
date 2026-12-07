import Link from "next/link";
import { categoryHref } from "@/lib/departments";

const link = "font-medium text-amber-800 underline underline-offset-4 hover:text-ink";

export default function About() {
  return (
    <section className="mx-auto grid max-w-7xl gap-x-16 gap-y-8 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-20 lg:px-8">
      <div>
        <h2 className="text-3xl text-stone-900 md:text-4xl">MR Imperial, your online shop in Bangladesh</h2>
        <p className="mt-5 leading-relaxed text-stone-700">
          MR Imperial sells <Link href={categoryHref("Watches")} className={link}>watches</Link>,{" "}
          <Link href={categoryHref("Gadgets")} className={link}>gadgets</Link>,{" "}
          <Link href={categoryHref("Home & Kitchen")} className={link}>home and kitchen items</Link>,{" "}
          <Link href={categoryHref("Water Heater")} className={link}>water heaters</Link>,{" "}
          <Link href={categoryHref("Winter Essentials")} className={link}>winter essentials</Link> and{" "}
          <Link href={categoryHref("More Trendy Items")} className={link}>other trendy products</Link>. We are based in Dhaka and deliver to every part of the country. You pay cash when your order arrives.
        </p>
      </div>
      <div lang="bn">
        <h2 className="text-2xl leading-snug text-stone-900 md:text-3xl">অনলাইনে কেনাকাটা, হাতে পেয়ে টাকা</h2>
        <p className="mt-5 leading-loose text-stone-700">
          MR Imperial (মিস্টার ইম্পেরিয়াল) থেকে ঘড়ি, স্মার্ট ওয়াচ, গ্যাজেট, রান্নাঘরের জিনিস, ওয়াটার হিটার ও শীতের পণ্য কিনুন ঘরে বসে। অর্ডার করতে অ্যাকাউন্ট লাগে না, শুধু নাম, মোবাইল নম্বর আর ঠিকানা দিন। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।
        </p>
      </div>
    </section>
  );
}
