import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import seed from "./seed.json" with { type: "json" };

const ROUTES = [
  "/today", "/album", "/shop", "/festivals", "/calm", "/calm/breathe", "/calm/ground", "/calm/sleep",
  "/calm/exam", "/calm/week", "/help", "/friends", "/friends/nest", "/share", "/settings", "/privacy", "/signin",
];

async function seeded(page: Page, lang: "ta" | "en" = "ta") {
  await page.addInitScript((s) => {
    if (!localStorage.getItem("kutti-kili:v1")) localStorage.setItem("kutti-kili:v1", JSON.stringify(s));
  }, { ...seed, lang });
}

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !/status of 503/.test(m.text())) errors.push(m.text());
  });
  return errors;
}

test("a new visitor lands on onboarding with the welcome screen", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await page.waitForURL("**/onboarding");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("English", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("helplines are always one tap away", async ({ page }) => {
  await page.goto("/help");
  await expect(page.locator('a[href="tel:14416"]')).toBeVisible();
  await expect(page.locator('a[href$="tel:112"]')).toBeVisible();
});

test("every page loads cleanly at 320px with no sideways scroll", async ({ page }) => {
  await seeded(page);
  await page.setViewportSize({ width: 320, height: 720 });
  const errors = watchErrors(page);
  for (const r of ROUTES) {
    await page.goto(r);
    await expect(page.locator("main").first()).toBeVisible();
    const extra = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, window.innerWidth) - 320);
    expect(extra, `${r} overflows`).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

for (const lang of ["ta", "en"] as const) {
  test(`no accessibility violations (${lang})`, async ({ page }) => {
    await seeded(page, lang);
    for (const r of [...ROUTES, "/onboarding"]) {
      await page.goto(r);
      await page.waitForTimeout(400);
      const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(res.violations.map((v) => `${r}: ${v.id}`)).toEqual([]);
    }
  });
}

test("a reminder tap opens the right sheet", async ({ page }) => {
  await seeded(page);
  await page.goto("/today?from=reminder&slot=evening");
  await expect(page.locator("dialog[open]")).toBeVisible();
  await expect(page).toHaveURL(/\/today$/);
});

test("locked extras lead to the ₹99 card", async ({ page }) => {
  await seeded(page, "en");
  await page.goto("/calm/sleep");
  await page.getByRole("button", { name: /Sea waves/ }).click();
  await page.waitForURL("**/settings#premium");
  await expect(page.getByRole("button", { name: "Pay ₹99 with UPI" })).toBeVisible();
  await page.getByRole("button", { name: "Pay ₹99 with UPI" }).click();
  await expect(page.getByRole("status")).toContainText("Payments aren't ready yet");
});

test("delete everything really clears the phone", async ({ page }) => {
  await seeded(page, "en");
  await page.goto("/settings");
  await page.getByRole("button", { name: "🗑️ Delete everything" }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await page.waitForURL("**/onboarding");
  expect(await page.evaluate(() => localStorage.getItem("kutti-kili:v1"))).toBeNull();
});

test("unknown pages show Kili's friendly 404", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("link", { name: /முகப்புக்குச் செல்|Go home/ })).toBeVisible();
});

test("the egg cracks with each tap and Kili hatches on the third", async ({ page }) => {
  await page.goto("/onboarding");
  await page.getByRole("button", { name: "அடுத்து" }).click();
  await page.getByRole("radio").first().click();
  await page.getByRole("button", { name: "அடுத்து" }).click();
  const egg = page.getByRole("button", { name: /முட்டை/ }).first();
  await egg.click();
  await egg.click();
  await expect(page.locator("svg[data-kili]")).toHaveCount(0);
  await egg.click();
  await expect(page.locator("svg[data-kili]")).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("kutti-kili:v1") || "{}").hatched)).toBe(true);
});

test("Kili lives in the courtyard: a rigged body that hops when tapped", async ({ page }) => {
  await seeded(page, "en");
  await page.goto("/today");
  const kili = page.locator("button:has(svg[data-kili])").first();
  await kili.click();
  await expect(page.locator("svg[data-kili]").first()).toHaveAttribute("data-action", "hop");
  for (const part of ["k-head", "k-wing", "k-tail", "k-leg-l", "k-leg-r"]) {
    await expect(page.locator(`svg[data-kili] .${part}`).first()).toBeAttached();
  }
});

test("at night Kili is asleep", async ({ page }) => {
  await page.addInitScript(() => {
    Date.prototype.getHours = function () {
      return 23;
    };
  });
  await seeded(page, "en");
  await page.goto("/today");
  await expect(page.locator("svg[data-kili]").first()).toHaveAttribute("data-action", "sleep", { timeout: 5000 });
  await expect(page.locator(".village")).toHaveAttribute("data-phase", "night");
});

test("the courtyard follows the time of day and the goals sheet pulls up", async ({ page }) => {
  await page.addInitScript(() => {
    Date.prototype.getHours = function () {
      return 10;
    };
  });
  await seeded(page, "en");
  await page.goto("/today");
  await expect(page.locator(".village")).toHaveAttribute("data-phase", "day");
  const goals = page.locator("#goals");
  await page.getByRole("button", { name: /Today's goals/ }).click();
  await expect(goals).toBeInViewport();
});

test("the recorded sounds load: Kili's voice on tap, the veena theme and egg in onboarding", async ({ page }) => {
  const heard = new Map<string, number>();
  page.on("response", (r) => {
    const m = r.url().match(/\/sound\/(\w+)\.mp3$/);
    if (m) heard.set(m[1], r.status());
  });
  const errors = watchErrors(page);
  await page.goto("/onboarding");
  await page.getByRole("button", { name: "அடுத்து" }).click();
  await page.getByRole("radio").first().click();
  await page.getByRole("button", { name: "அடுத்து" }).click();
  const egg = page.getByRole("button", { name: /முட்டை/ }).first();
  for (let i = 0; i < 3; i++) await egg.click();
  await expect.poll(() => heard.get("muttai")).toBe(200);
  expect(heard.get("veenai")).toBe(200);

  await page.evaluate(() => localStorage.clear());
  await seeded(page, "en");
  await page.goto("/today");
  await page.locator("button:has(svg[data-kili])").first().click();
  await expect.poll(() => heard.get("kural")).toBe(200);
  expect(errors).toEqual([]);
});

test("the shop shows painted items, and Kili wears them in the courtyard", async ({ page }) => {
  await page.addInitScript((s) => {
    localStorage.setItem("kutti-kili:v1", JSON.stringify(s));
  }, { ...seed, lang: "en", wallet: 100, owned: ["jasmine", "pavadai-red", "lamp"], wearing: { neck: "jasmine", body: "pavadai-red", left: "lamp" } });
  await page.goto("/shop");
  const imgs = page.locator('main img[src^="/shop/"]');
  expect(await imgs.count()).toBeGreaterThanOrEqual(12);
  for (const img of await imgs.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
  }
  await page.goto("/today");
  await expect(page.locator('svg[data-kili] image[href="/kili/garland-jasmine.webp"]').first()).toBeAttached();
  await expect(page.locator('svg[data-kili] image[href="/kili/body-pavadai-red.webp"]').first()).toBeAttached();
  await expect(page.locator('img[src="/shop/lamp.webp"]')).toBeVisible();
});
