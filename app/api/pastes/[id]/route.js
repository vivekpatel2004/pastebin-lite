import { redis } from "@/lib/redis";

function getNow(req) {
  if (process.env.TEST_MODE === "1") {
    const testTime = req.headers.get("x-test-now-ms");
    if (testTime) return Number(testTime);
  }
  return Date.now();
}

export async function GET(req, { params }) {
  const key = `paste:${params.id}`;
  const paste = await redis.get(key);

  if (!paste) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const now = getNow(req);

  if (paste.ttl && now > paste.createdAt + paste.ttl * 1000) {
    return Response.json({ error: "Expired" }, { status: 404 });
  }

  if (paste.maxViews && paste.views >= paste.maxViews) {
    return Response.json({ error: "View limit exceeded" }, { status: 404 });
  }

  paste.views += 1;
  await redis.set(key, paste);

  return Response.json({
    content: paste.content,
    remaining_views: paste.maxViews
      ? paste.maxViews - paste.views
      : null,
    expires_at: paste.ttl
      ? new Date(paste.createdAt + paste.ttl * 1000).toISOString()
      : null,
  });
}
