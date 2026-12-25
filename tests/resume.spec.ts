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
  expect(markdown).toContain("National Idea Bank IV");
  expect(markdown).toContain("browser-local history");
});

test("portfolio presents consistent achievements and project descriptions", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#experience").getByText("200+ production automations", { exact: false })).toBeAttached();
  await expect(page.locator("#projects").getByText("National Idea Bank IV", { exact: false }).first()).toBeAttached();
  await expect(page.getByRole("link", { name: "CodeSprint research publication" })).toHaveAttribute(
    "href", "https://www.thesesjournal.com/index.php/1/article/view/3184"
  );
  await expect(page.locator("#projects").getByText("browser-local history", { exact: false }).first()).toBeAttached();
});
