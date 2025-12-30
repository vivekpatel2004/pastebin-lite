import { redis } from "@/lib/redis";
import { nanoid } from "nanoid";

export async function POST(req) {
  const body = await req.json();
  const { content, ttl_seconds, max_views } = body;

  // ✅ content validation
  if (!content || typeof content !== "string" || !content.trim()) {
    return Response.json(
      { error: "Content must be a non-empty string" },
      { status: 400 }
    );
  }

  // ✅ ttl validation (strict)
  if (ttl_seconds !== undefined) {
    if (
      !Number.isInteger(ttl_seconds) ||
      ttl_seconds < 1
    ) {
      return Response.json(
        { error: "ttl_seconds must be an integer ≥ 1" },
        { status: 400 }
      );
    }
  }

  // ✅ max_views validation (strict)
  if (max_views !== undefined) {
    if (
      !Number.isInteger(max_views) ||
      max_views < 1
    ) {
      return Response.json(
        { error: "max_views must be an integer ≥ 1" },
        { status: 400 }
      );
    }
  }

  const id = nanoid(8);

  const paste = {
    content,
    createdAt: Date.now(),
    ttl: ttl_seconds ?? null,
    maxViews: max_views ?? null,
    views: 0,
  };

  await redis.set(`paste:${id}`, paste);

  const baseUrl = process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

  return Response.json({
    id,
    url: `${baseUrl}/p/${id}`,
  });
}
