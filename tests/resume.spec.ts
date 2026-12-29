import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

test("CV entry points use the current one-page PDF and Markdown", async ({ page, request }) => {
  const pdfPath = "/Jamal_Nadeem_Resume.pdf";
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("link", { name: "View resume in new tab (PDF)" })).toHaveAttribute("href", pdfPath);
  const download = page.getByRole("link", { name: "Download resume as PDF" });
  await expect(download).toHaveAttribute("href", pdfPath);
  await expect(download).toHaveAttribute("download", "Jamal_Nadeem_Resume.pdf");
  const pdf = await request.get(pdfPath);
  expect(pdf.ok()).toBeTruthy();
  expect(await pdf.body()).toEqual(readFileSync("public/Jamal_Nadeem_Resume.pdf"));
  expect(await (await request.get("/resume.pdf")).body()).toEqual(await pdf.body());
  const markdown = await (await request.get("/resume.md")).text();
  expect(markdown).toContain("200+ production automations");
  expect(markdown).toContain("RESEARCH PUBLICATION");
  expect(markdown).toContain("won first place at National Idea Bank IV");
  expect(markdown).toContain("First place, National Idea Bank IV (ASPIRE Pakistan, 2026).");
  expect(markdown).not.toMatch(/top[- ]four/i);
  expect(markdown).toContain("browser-local history");
  expect(markdown).toContain("Bull 4");
  expect(markdown).not.toContain("BullMQ");
});

test("portfolio presents consistent achievements and project descriptions", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#experience").getByText("200+ production automations", { exact: false })).toBeAttached();
  await expect(page.locator("#experience").getByText("CodeSprint won first place at ASPIRE Pakistan’s National Idea Bank IV (2026).", { exact: false })).toBeAttached();
  await expect(page.locator("#projects").getByText("First place, National Idea Bank IV (ASPIRE Pakistan, 2026).", { exact: false }).first()).toBeAttached();
  await expect(page.getByRole("link", { name: "CodeSprint research publication" })).toHaveAttribute(
    "href", "https://www.thesesjournal.com/index.php/1/article/view/3184"
  );
  await expect(page.locator("#projects").getByText("browser-local history", { exact: false }).first()).toBeAttached();
  await expect(page.locator("#projects").getByText("Bull 4", { exact: false }).first()).toBeAttached();
});

test("terminal résumé and project commands show the first-place award", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Open Terminal OS" }).click();
  const terminal = page.getByRole("dialog", { name: "JN OS Terminal" });
  const input = terminal.getByRole("textbox", { name: "Terminal command input" });
  const award = terminal.getByText("First place, National Idea Bank IV (ASPIRE Pakistan, 2026).", { exact: false });

  await input.fill("cat resume.md");
  await input.press("Enter");
  await expect(award).toHaveCount(1);
  await expect(input).toBeEnabled();

  await input.fill("projects");
  await input.press("Enter");
  await expect(award).toHaveCount(2);
  await expect(terminal.getByText("Bull 4", { exact: false }).first()).toBeAttached();
  await expect(terminal.getByText(/top[- ]four/i)).toHaveCount(0);
});
