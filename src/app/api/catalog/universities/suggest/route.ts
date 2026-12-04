import { getWorkspaceStatus } from "@/lib/auth/dal";
import { getSession } from "@/lib/auth/session";
import { suggestUniversityDiscovery } from "@/lib/catalog/discovery-queries";
import { logError } from "@/lib/observability/logger";

export const dynamic = "force-dynamic";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET(request: Request): Promise<Response> {
  const session = await getSession();
  if (!session) {
    return Response.json(
      { error: "Sign in to search universities." },
      { status: 401, headers: noStoreHeaders },
    );
  }

  const workspace = await getWorkspaceStatus(session.user);
  if (!workspace.canUseWorkspace) {
    return Response.json(
      { error: "Complete guardian consent to search universities." },
      { status: 403, headers: noStoreHeaders },
    );
  }

  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (query.length > 80) {
    return Response.json(
      { error: "Search text must be 80 characters or fewer." },
      { status: 400, headers: noStoreHeaders },
    );
  }
  if (!query) {
    return Response.json({ items: [] }, { headers: noStoreHeaders });
  }

  try {
    const items = await suggestUniversityDiscovery(query);
    return Response.json({ items }, { headers: noStoreHeaders });
  } catch (error) {
    logError("university_suggestions.failed", error, {
      route: "/api/catalog/universities/suggest",
    });
    return Response.json(
      { error: "University suggestions are temporarily unavailable." },
      { status: 503, headers: noStoreHeaders },
    );
  }
}
