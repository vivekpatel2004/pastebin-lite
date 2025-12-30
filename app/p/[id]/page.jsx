import { redis } from "@/lib/redis";

export default async function PastePage(props) {
  // ✅ unwrap params (VERY IMPORTANT)
  const params = await props.params;
  const id = params.id;

  const paste = await redis.get(`paste:${id}`);

  if (!paste) {
    return <h1>404 - Paste Not Found</h1>;
  }

  const now = Date.now();

  if (
    (paste.ttl && now > paste.createdAt + paste.ttl * 1000) ||
    (paste.maxViews && paste.views >= paste.maxViews)
  ) {
    return <h1>404 - Paste Expired</h1>;
  }

  // ❗ DO NOT increment views here

  return (
    <pre style={{ whiteSpace: "pre-wrap", padding: "20px" }}>
      {paste.content}
    </pre>
  );
}
