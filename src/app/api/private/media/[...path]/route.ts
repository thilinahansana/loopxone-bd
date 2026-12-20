import { hasSession } from "@/lib/auth/guards";
import { serveObject } from "@/lib/storage";

export const dynamic = "force-dynamic";

/**
 * Serves private photos, songs and videos. Only a valid private (or admin)
 * session gets the file; everyone else gets a 404 so the existence of a file
 * is never revealed.
 *
 *   <img src="/api/private/media/memories/<uuid>.jpg" />
 */
export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const allowed = (await hasSession("private")) || (await hasSession("admin"));
  if (!allowed) return new Response("Not found", { status: 404 });
  const { path } = await params;
  return serveObject("private-media", path.join("/"), request);
}
