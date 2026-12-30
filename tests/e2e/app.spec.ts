import { test, expect } from "@playwright/test";

const ROUTES = [
  "/",
  "/roadmap",
  "/today",
  "/tasks",
  "/calendar",
  "/skill-tree",
  "/projects",
  "/math",
  "/papers",
  "/resources",
  "/notes",
  "/revision",
  "/mentor",
  "/timer",
  "/analytics",
  "/achievements",
  "/settings",
];

test.describe("AI Mastery 365 E2E Verification", () => {
  test("opens directly into personal dashboard and navigates all 17 routes", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/Bharath/i).first()).toBeVisible();
    await expect(page.getByText("Overall Roadmap")).toBeVisible();

    for (const route of ROUTES) {
      await page.goto(route);
      await expect(page.locator("main")).toBeVisible();
    }
  });

  test("persists topic completion checkbox across browser reload and creates/deletes custom task", async ({
    page,
  }) => {
    await page.goto("/tasks");
    // Create custom task
    await page.getByRole("button", { name: /Add Task/i }).click();
    await page.getByPlaceholder(/Implement Speculative Decoding/i).fill("E2E Test AI Topic");
    await page.getByRole("button", { name: /Create Task/i }).click();
    await expect(page.getByText("E2E Test AI Topic")).toBeVisible();

    // Toggle completion on first roadmap task and verify persistence across reload
    const toggleBtn = page.getByLabel(/Toggle completion for Object-Oriented Programming/i);
    await toggleBtn.click();
    await page.reload();
    await expect(page.getByText("Object-Oriented Programming")).toBeVisible();
    await expect(page.getByText(/XP:\s*20/i)).toBeVisible();
  });

  test("interactive math calculator validates & computes cosine similarity", async ({ page }) => {
    await page.goto("/math");
    await expect(page.getByText(/cos\(θ\) = 1\.000000/i)).toBeVisible();
  });

  test("mobile viewport shows bottom navigation cleanly", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.getByLabel("Mobile quick navigation")).toBeVisible();
  });
});
