import { describe, expect, it } from "vitest";
import { DEFAULT_SITE_URL, PUBLIC_ROUTES, buildRobots, buildSitemap, resolveSiteUrl } from "@/lib/site";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

// Drops the AI training opt-out rule (the first rule, ai-training-opt-out) so the assertions
// below keep checking the site's own robots rules; the opt-out itself is tested at the end.
function stripAiOptOut<T extends { rules?: unknown }>(result: T): T {
  const rules = (Array.isArray(result.rules) ? result.rules : [result.rules]).slice(1);
  return { ...result, rules: rules.length === 1 ? rules[0] : rules } as T;
}


describe("resolveSiteUrl", () => {
  it("falls back to the default origin when unset or blank", () => {
    expect(resolveSiteUrl(undefined)).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl("  ")).toBe(DEFAULT_SITE_URL);
  });
  it("normalises trailing slashes and keeps a base path", () => {
    expect(resolveSiteUrl("https://example.test/")).toBe("https://example.test");
    expect(resolveSiteUrl("https://example.test/app/")).toBe("https://example.test/app");
  });
  it("rejects relative and non-http values", () => {
    expect(() => resolveSiteUrl("example.test")).toThrow(/absolute http\(s\) URL/);
    expect(() => resolveSiteUrl("ftp://example.test")).toThrow(/http or https/);
  });
});

describe("sitemap and robots", () => {
  it("lists every public route on the configured origin", () => {
    const urls = buildSitemap("https://example.test").map((entry) => entry.url);
    expect(urls.length).toBe(PUBLIC_ROUTES.length);
    expect(urls[0]).toBe("https://example.test");
    expect(urls.every((url) => url.startsWith("https://example.test"))).toBe(true);
  });
  it("points robots.txt at the same origin and keeps /api/ out of the index", () => {
    const robots = buildRobots("https://example.test");
    expect(robots.sitemap).toBe("https://example.test/sitemap.xml");
    expect(JSON.stringify(robots.rules).includes("/api/")).toBe(true);
  });
});

describe("robots and sitemap routes", () => {
  it("serve the same data as the lib builders", () => {
    expect(stripAiOptOut(robots())).toEqual(buildRobots());
    expect(sitemap()).toEqual(buildSitemap());
  });
});

describe("DEFAULT_SITE_URL", () => {
  it("is the live custom domain, not the old vercel.app host", () => {
    expect(DEFAULT_SITE_URL).toBe("https://link-analytics.bookchaowalit.com");
  });
});

describe("AI training opt-out (ai-training-opt-out)", () => {
  it("puts the training-crawler rule first and leaves search engines and AI assistants out of it", async () => {
    const { default: robotsRoute } = await import("@/app/robots");
    const result = robotsRoute();
    const first = (result.rules as { userAgent?: string | string[]; disallow?: string | string[] }[])[0];
    expect(first.disallow).toBe("/");
    expect(first.userAgent).toEqual(expect.arrayContaining(["GPTBot", "CCBot", "Google-Extended", "Applebot-Extended"]));
    for (const bot of ["Googlebot", "Bingbot", "Applebot", "ChatGPT-User", "OAI-SearchBot", "Claude-User"]) {
      expect(first.userAgent).not.toContain(bot);
    }
  });
});
