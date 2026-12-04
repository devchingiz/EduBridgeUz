import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  getWorkspaceStatus: vi.fn(),
  suggestUniversityDiscovery: vi.fn(),
  logError: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({ getSession: mocks.getSession }));
vi.mock("@/lib/auth/dal", () => ({
  getWorkspaceStatus: mocks.getWorkspaceStatus,
}));
vi.mock("@/lib/catalog/discovery-queries", () => ({
  suggestUniversityDiscovery: mocks.suggestUniversityDiscovery,
}));
vi.mock("@/lib/observability/logger", () => ({
  logError: mocks.logError,
  logInfo: vi.fn(),
  logWarn: vi.fn(),
}));

import { GET } from "@/app/api/catalog/universities/suggest/route";

function get(query: string): Request {
  return new Request(
    `http://localhost:3000/api/catalog/universities/suggest?q=${encodeURIComponent(query)}`,
  );
}

describe("university suggestion route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSession.mockResolvedValue({
      user: {
        id: "student-1",
        emailVerifiedAt: null,
      },
    });
    mocks.getWorkspaceStatus.mockResolvedValue({ canUseWorkspace: true });
    mocks.suggestUniversityDiscovery.mockResolvedValue([
      {
        slug: "example-university",
        name: "Example University",
        city: "Berlin",
        countryCode: "DE",
        verificationStatus: "VERIFIED",
      },
    ]);
  });

  it("requires a signed-in, unlocked student workspace without requiring email verification", async () => {
    mocks.getSession.mockResolvedValueOnce(null);
    expect((await GET(get("e"))).status).toBe(401);

    mocks.getWorkspaceStatus.mockResolvedValueOnce({ canUseWorkspace: false });
    expect((await GET(get("e"))).status).toBe(403);
    expect(mocks.suggestUniversityDiscovery).not.toHaveBeenCalled();
  });

  it("returns no-store suggestions even for a single typed letter", async () => {
    const response = await GET(get(" e "));

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(mocks.suggestUniversityDiscovery).toHaveBeenCalledWith("e");
    await expect(response.json()).resolves.toMatchObject({
      items: [{ slug: "example-university" }],
    });
  });

  it("rejects overlong terms and returns a generic failure on query errors", async () => {
    expect((await GET(get("a".repeat(81)))).status).toBe(400);

    mocks.suggestUniversityDiscovery.mockRejectedValueOnce(
      new Error("database credentials"),
    );
    const response = await GET(get("a"));
    expect(response.status).toBe(503);
    expect(JSON.stringify(await response.json())).not.toContain(
      "database credentials",
    );
    expect(mocks.logError).toHaveBeenCalledWith(
      "university_suggestions.failed",
      expect.any(Error),
      { route: "/api/catalog/universities/suggest" },
    );
  });
});
