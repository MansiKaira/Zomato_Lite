import { sql } from "@/lib/db";

// Neon gives back plain JS objects with Date values for TIMESTAMPTZ columns.
function formatReview(row: Record<string, unknown>) {
  const createdAt = row.created_at;
  return {
    id: row.id as number,
    rating: row.rating as number,
    comment: row.comment as string,
    createdAt: createdAt instanceof Date ? createdAt.toISOString() : String(createdAt),
  };
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const restaurantId = Number(id);

  if (!Number.isInteger(restaurantId) || restaurantId < 1) {
    return Response.json({ error: "Restaurant not found" }, { status: 404 });
  }

  const restaurant = await sql`
    SELECT id, name, cuisine, area FROM restaurants WHERE id = ${restaurantId}
  `;
  if (restaurant.length === 0) {
    return Response.json({ error: "Restaurant not found" }, { status: 404 });
  }

  // Computed answers — never stored as columns.
  const [stats] = await sql`
    SELECT
      ROUND(AVG(rating)::numeric, 1)::float8 AS average_rating,
      COUNT(*)::int AS total_reviews
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
  `;

  const [latestRow] = await sql`
    SELECT id, rating, comment, created_at
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
    ORDER BY created_at DESC, id DESC
    LIMIT 1
  `;

  // Every review except the latest one (OFFSET 1), newest first.
  const olderRows = await sql`
    SELECT id, rating, comment, created_at
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
    ORDER BY created_at DESC, id DESC
    OFFSET 1
  `;

  return Response.json({
    name: restaurant[0].name,
    cuisine: restaurant[0].cuisine,
    area: restaurant[0].area,
    averageRating: stats.average_rating === null ? null : Number(stats.average_rating),
    totalReviews: Number(stats.total_reviews),
    latestReview: latestRow ? formatReview(latestRow) : null,
    reviews: olderRows.map(formatReview),
  });
}
