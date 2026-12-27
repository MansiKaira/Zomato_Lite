"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
};

type RestaurantPageData = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  latestReview: Review | null;
  reviews: Review[];
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ReviewItem({ review, highlighted }: { review: Review; highlighted?: boolean }) {
  return (
    <div
      className={
        highlighted
          ? "rounded-lg border border-[#e5ded2] border-l-2 border-l-[#b4532a] bg-[#f3efe7] p-5"
          : "py-5"
      }
    >
      {highlighted && (
        <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#b4532a]">
          Latest review
        </p>
      )}
      <p className="text-sm font-medium text-[#1c1b19]">{review.rating} / 5</p>
      <p className="mt-2 text-[15px] leading-relaxed text-[#1c1b19]">{review.comment}</p>
      <p className="mt-3 text-xs text-[#6f6b64]">{formatDate(review.createdAt)}</p>
    </div>
  );
}

export default function RestaurantPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<RestaurantPageData | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/restaurants/${id}`)
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) {
          setMessage(body.error ?? "Could not load this restaurant");
          return;
        }
        setData(body);
      })
      .catch(() => setMessage("Could not load this restaurant"));
  }, [id]);

  if (message) {
    return (
      <main className="mx-auto w-full max-w-[560px] px-6 py-12 sm:py-16">
        <p className="text-[15px] text-[#6f6b64]">{message}</p>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="mx-auto w-full max-w-[560px] px-6 py-12 sm:py-16">
        <p className="text-[15px] text-[#6f6b64]">Loading…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[560px] px-6 py-12 sm:py-16">
      <h1 className="text-[28px] font-medium tracking-tight text-[#1c1b19]">{data.name}</h1>
      <p className="mt-1.5 text-sm text-[#6f6b64]">
        {data.cuisine}, {data.area}
      </p>

      <div className="mt-10 flex items-baseline gap-3">
        <span className="text-[64px] font-medium leading-none tracking-tight text-[#1c1b19]">
          {data.averageRating}
        </span>
        <span className="text-sm text-[#6f6b64]">
          {data.totalReviews} {data.totalReviews === 1 ? "review" : "reviews"}
        </span>
      </div>

      {data.latestReview ? (
        <section className="mt-10">
          <ReviewItem review={data.latestReview} highlighted />
        </section>
      ) : (
        <p className="mt-10 rounded-lg border border-[#e5ded2] p-5 text-[15px] text-[#6f6b64]">
          No reviews yet. Be the first to leave one.
        </p>
      )}

      {data.reviews.length > 0 && (
        <section className="mt-8 divide-y divide-[#e5ded2] border-t border-[#e5ded2]">
          {data.reviews.map((review) => (
            <ReviewItem key={review.id} review={review} />
          ))}
        </section>
      )}

      <div className="mt-10">
        <Link
          href={`/review/${id}`}
          className="inline-block rounded-md border border-[#d9d2c6] px-4 py-2.5 text-sm text-[#1c1b19] transition-colors hover:border-[#b4532a] hover:text-[#b4532a]"
        >
          Write a review
        </Link>
      </div>
    </main>
  );
}
