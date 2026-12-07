"use client";
import { useState } from "react";
import { Check, Star } from "lucide-react";

const PAGE = 6;

export function Stars({ value, className = "h-4 w-4" }) {
  return (
    <span className="flex" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${className} ${n <= Math.round(value) ? "fill-amber-500 text-amber-500" : "text-stone-300"}`} />
      ))}
    </span>
  );
}

const inputClass =
  "w-full border border-stone-300 bg-white px-4 py-3 text-base outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/15";

const EMPTY = { name: "", email: "", rating: 5, title: "", comment: "" };

function ReviewForm({ productId, onAdded }) {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle");

  const change = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, ...form }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) throw new Error(result.message);
      onAdded(result.data);
      setForm(EMPTY);
      setStatus("sent");
    } catch (err) {
      console.error("Review failed:", err);
      setStatus("failed");
    }
  };

  return (
    <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl bg-stone-100 p-5 md:p-7">
      <fieldset>
        <legend className="mb-1 text-sm font-medium">Your rating</legend>
        <div className="flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              aria-pressed={form.rating === n}
              onClick={() => setForm((prev) => ({ ...prev, rating: n }))}
              className="p-1.5"
            >
              <Star className={`h-7 w-7 ${n <= form.rating ? "fill-amber-500 text-amber-500" : "text-stone-400"}`} />
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">
          <span className="mb-1.5 block">Name</span>
          <input name="name" required value={form.name} onChange={change} autoComplete="name" className={inputClass} />
        </label>
        <label className="text-sm font-medium">
          <span className="mb-1.5 block">Email</span>
          <input name="email" type="email" required value={form.email} onChange={change} autoComplete="email" className={inputClass} />
        </label>
      </div>
      <label className="block text-sm font-medium">
        <span className="mb-1.5 block">Title</span>
        <input name="title" required value={form.title} onChange={change} className={inputClass} />
      </label>
      <label className="block text-sm font-medium">
        <span className="mb-1.5 block">Review</span>
        <textarea name="comment" rows={4} required value={form.comment} onChange={change} className={inputClass} />
      </label>
      <button type="submit" disabled={status === "sending"} className="bg-ink px-7 py-3.5 font-semibold text-white hover:bg-amber-800 disabled:opacity-60">
        {status === "sending" ? "Submitting" : "Submit review"}
      </button>
      <p role="status" className="text-sm">
        {status === "sent" && <span className="text-ink">Thank you. Your review is posted.</span>}
        {status === "failed" && <span className="text-rose-700">Your review wasn&apos;t posted. Please try again.</span>}
      </p>
    </form>
  );
}

export default function Reviews({ productId, reviews, onAdded }) {
  const [shown, setShown] = useState(PAGE);
  const [writing, setWriting] = useState(false);
  const average = reviews.length
    ? reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length
    : 0;

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {reviews.length > 0 ? (
          <div className="flex items-center gap-4">
            <span className="text-5xl font-semibold tabular-nums">{average.toFixed(1)}</span>
            <div>
              <Stars value={average} className="h-5 w-5" />
              <p className="mt-1 text-sm text-stone-600">
                {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-stone-600">No reviews yet. Be the first to share what you think.</p>
        )}
        <button
          type="button"
          onClick={() => setWriting(!writing)}
          aria-expanded={writing}
          className="border border-stone-400 px-5 py-3 font-semibold transition-colors hover:border-ink hover:text-ink"
        >
          {writing ? "Close form" : "Write a review"}
        </button>
      </div>

      {writing && <ReviewForm productId={productId} onAdded={onAdded} />}

      <ul className="mt-6 divide-y divide-stone-200">
        {reviews.slice(0, shown).map((review) => (
          <li key={review._id} className="flex gap-4 py-6">
            <span aria-hidden className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-ink font-semibold text-white">
              {review.name?.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="font-semibold">{review.name}</p>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-stone-500">
                <Stars value={review.rating} />
                {new Date(review.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" })}
                {review.verified && (
                  <span className="flex items-center gap-1 text-ink">
                    <Check className="h-4 w-4" /> Verified
                  </span>
                )}
              </div>
              <p className="mt-3 font-medium">{review.title}</p>
              <p className="mt-1 break-words leading-relaxed text-stone-700">{review.comment}</p>
            </div>
          </li>
        ))}
      </ul>
      {shown < reviews.length && (
        <button type="button" onClick={() => setShown(shown + PAGE)} className="border border-stone-400 px-5 py-3 font-semibold hover:border-ink">
          Show more reviews
        </button>
      )}
    </div>
  );
}
