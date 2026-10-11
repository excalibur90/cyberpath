import { getFeed } from "@/lib/veille";

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const feed = await getFeed({ force: params.get("refresh") === "1", cachedOnly: params.get("cached") === "1" });
  return Response.json(feed);
}
