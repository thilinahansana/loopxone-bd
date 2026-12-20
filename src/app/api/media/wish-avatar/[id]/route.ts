import { z } from "zod";
import { hasSession } from "@/lib/auth/guards";
import { getStore } from "@/lib/store";
import { serveObject } from "@/lib/storage";

export const dynamic = "force-dynamic";

/**
 * A visitor's wish photo. Photos are stored privately and only become
 * visible once the wish itself is approved (the admin can always see them).
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return new Response("Not found", { status: 404 });

  const isAdmin = await hasSession("admin");
  const store = getStore("service");
  const [wish] = store
    ? await store.select("public_wishes", {
        eq: isAdmin ? { id } : { id, status: "approved" },
        columns: "avatar_url",
        limit: 1,
      })
    : [];
  const avatar = wish?.avatar_url;
  if (!avatar?.startsWith("upload:")) return new Response("Not found", { status: 404 });
  return serveObject("private-media", avatar.slice(7), request, isAdmin ? "private, no-store" : "public, max-age=600");
}
