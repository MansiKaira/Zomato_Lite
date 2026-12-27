"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

const STARS = [1, 2, 3, 4, 5];

export default function ReviewPage() {
  const { restaurantId } = useParams<{ restaurantId: string }>();
  const router = useRouter();
  const [restaurantName, setRestaurantName] = useState<string | null>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/restaurants/${restaurantId}`)
      .then((response) => response.json())
      .then((body) => setRestaurantName(body.name ?? null))
      .catch(() => setRestaurantName(null));
  }, [restaurantId]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: Number(restaurantId),
          rating,
          comment,
        }),
      });

      const body = await response.json();
      if (!response.ok) {
        setError(body.error);
        setSubmitting(false);
        return;
      }

      router.push(`/restaurant/${restaurantId}`);
    } catch {
      setError("Could not reach the server");
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-[560px] px-6 py-12 sm:py-16">
      <h1 className="text-[28px] font-medium tracking-tight text-[#1c1b19]">
        {restaurantName ?? "Write a review"}
      </h1>
      <p className="mt-1.5 text-sm text-[#6f6b64]">Leave a rating and a few words.</p>

      <form onSubmit={handleSubmit} className="mt-10 space-y-8">
        <div>
          <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#6f6b64]">
            Rating
          </label>
          <div className="mt-3 flex gap-1.5">
            {STARS.map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                aria-pressed={rating === star}
                className={`rounded-md px-2.5 py-1 text-[30px] leading-none transition-colors ${
                  rating !== null && star <= rating
                    ? "text-[#b4532a]"
                    : "text-[#d9d2c6] hover:text-[#a89e8e]"
                }`}
              >
                ★
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="comment"
            className="block text-xs font-medium uppercase tracking-[0.14em] text-[#6f6b64]"
          >
            Comment
          </label>
          <textarea
            id="comment"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            rows={4}
            placeholder="What did you think?"
            className="mt-3 w-full resize-none rounded-md border border-[#d9d2c6] bg-transparent p-3.5 text-[15px] text-[#1c1b19] placeholder:text-[#a89e8e] focus:border-[#b4532a] focus:outline-none"
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-[#9b2c2c]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={rating === null || comment.trim().length === 0 || submitting}
          className="rounded-md bg-[#1c1b19] px-5 py-2.5 text-sm font-medium text-[#faf9f6] transition-colors hover:bg-[#3a3732] disabled:cursor-not-allowed disabled:bg-[#d9d2c6] disabled:text-[#faf9f6]"
        >
          {submitting ? "Submitting…" : "Submit"}
        </button>
      </form>
    </main>
  );
}
