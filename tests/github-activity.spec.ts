import { expect, test } from "@playwright/test";

const endpoint = "https://api.github.com/users/beginnercodee/events/public?per_page=10";

test("GitHub activity renders actual event with its original timestamp", async ({ page }) => {
  await page.route(endpoint, (route) => route.fulfill({
    headers: { "access-control-allow-origin": "*" },
    json: [{ type: "PushEvent", created_at: "2026-12-01T10:42:00Z", repo: { name: "beginnercodee/TestRepo" } }],
  }));
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const feed = page.getByRole("log", { name: "Recent public GitHub activity log" });
  await expect(feed).toContainText("[2026-12-01 10:42 UTC] pushed to TestRepo");
  await expect(feed).not.toContainText("telemetry stream");
});

test("GitHub activity reports rate limits without invented activity", async ({ page }) => {
  await page.route(endpoint, (route) => route.fulfill({ status: 403, headers: { "access-control-allow-origin": "*" }, json: { message: "Rate limit exceeded" } }));
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const feed = page.getByRole("log", { name: "Recent public GitHub activity log" });
  await expect(feed).toContainText("GitHub activity is temporarily unavailable.");
  await expect(feed).not.toContainText("pushed to");
});

test("GitHub activity reports no supported events without invented activity", async ({ page }) => {
  await page.route(endpoint, (route) => route.fulfill({ headers: { "access-control-allow-origin": "*" }, json: [] }));
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const feed = page.getByRole("log", { name: "Recent public GitHub activity log" });
  await expect(feed).toContainText("No recent supported public GitHub events returned.");
  await expect(feed).not.toContainText("pushed to");
});
