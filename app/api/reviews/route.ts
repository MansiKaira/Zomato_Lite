import { sql } from "@/lib/db";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  const data = body as Record<string, unknown> | null;
  const rating = data?.rating;
  const comment = data?.comment;
  const restaurantId = data?.restaurantId;

  // 1. Rating must be a whole number from 1 to 5.
  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return Response.json(
      { error: "Rating must be a whole number between 1 and 5" },
      { status: 400 }
    );
  }

  // 2. Comment must be a non-empty string once whitespace is removed.
  if (typeof comment !== "string" || comment.trim().length === 0) {
    return Response.json({ error: "Comment cannot be empty" }, { status: 400 });
  }

  // 3. The restaurant must actually exist (this one needs a database lookup).
  if (typeof restaurantId !== "number" || !Number.isInteger(restaurantId)) {
    return Response.json({ error: "Restaurant not found" }, { status: 400 });
  }

  const restaurant = await sql`
    SELECT id FROM restaurants WHERE id = ${restaurantId}
  `;
  if (restaurant.length === 0) {
    return Response.json({ error: "Restaurant not found" }, { status: 400 });
  }

  const inserted = await sql`
    INSERT INTO reviews (restaurant_id, rating, comment)
    VALUES (${restaurantId}, ${rating}, ${comment.trim()})
    RETURNING id
  `;

  return Response.json({ success: true, reviewId: inserted[0].id }, { status: 201 });
}
