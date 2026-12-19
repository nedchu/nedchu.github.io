import { expect, test } from "@playwright/test";

function channel(value) {
  const normalized = value / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

function luminance([red, green, blue]) {
  return (
    0.2126 * channel(red) +
    0.7152 * channel(green) +
    0.0722 * channel(blue)
  );
}

function contrast(first, second) {
  const firstLuminance = luminance(first);
  const secondLuminance = luminance(second);
  return (
    (Math.max(firstLuminance, secondLuminance) + 0.05) /
    (Math.min(firstLuminance, secondLuminance) + 0.05)
  );
}

function rectanglesOverlap(first, second) {
  return (
    first.x < second.x + second.width &&
    first.x + first.width > second.x &&
    first.y < second.y + second.height &&
    first.y + first.height > second.y
  );
}

function expectNonOverlapping(targets) {
  for (let firstIndex = 0; firstIndex < targets.length; firstIndex += 1) {
    for (
      let secondIndex = firstIndex + 1;
      secondIndex < targets.length;
      secondIndex += 1
    ) {
      const first = targets[firstIndex];
      const second = targets[secondIndex];
      expect(
        rectanglesOverlap(first, second),
        `${first.label} overlaps ${second.label}`,
      ).toBe(false);
    }
  }
}

test.describe("Accessibility regression", () => {
  test("marks the current page in both navigation layouts", async ({ page }) => {
    await page.goto("/publication/");

    const currentPapers = page.locator('.main-menu nav a[aria-current="page"]');
    await expect(currentPapers).toHaveCount(2);
    await expect(
      page.locator('.main-menu nav a[aria-current="page"]:visible'),
    ).toHaveAttribute("href", "/publication/");

    await page.goto("/");
    await expect(
      page.locator('.main-menu nav a[aria-current="page"]:visible'),
    ).toHaveAttribute("href", "/");
  });

  test("includes the paper title in disclosure names", async ({
    page,
  }) => {
    await page.goto("/publication/");

    await expect(
      page.getByRole("button", {
        name: /^bib\s*:\s*VSAG: An Optimized Search Framework/i,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", {
        name: /^abstract\s*:\s*VSAG: An Optimized Search Framework/i,
      }),
    ).toBeVisible();
  });

  for (const width of [390, 320]) {
    test(`keeps touch targets and layout usable at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/publication/");

      const headerAndActions = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            [
              ".mobile-header-row > a",
              "#appearance-switcher-mobile",
              '.mobile-header-row > label[for="mobile-menu-toggle"]',
              ".main-menu > a",
              ".pub-actions > a",
              ".pub-toggle",
            ].join(","),
          ),
        ]
          .filter((element) => {
            const style = getComputedStyle(element);
            const rect = element.getBoundingClientRect();
            return style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
          })
          .map((element) => {
            const rect = element.getBoundingClientRect();
            return {
              label:
                element.getAttribute("aria-label") ||
                element.innerText.trim().replace(/\s+/g, " "),
              x: rect.x,
              y: rect.y,
              width: rect.width,
              height: rect.height,
            };
          }),
      );

      for (const target of headerAndActions) {
        expect(target.width, `${target.label} width`).toBeGreaterThanOrEqual(44);
        expect(target.height, `${target.label} height`).toBeGreaterThanOrEqual(44);
      }
      expectNonOverlapping(headerAndActions);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);

      await page
        .locator('.mobile-header-row > label[for="mobile-menu-toggle"]')
        .click();
      const menuTargets = await page
        .locator("#mobile-menu-dialog nav a, #mobile-menu-dialog label[role=button]")
        .evaluateAll((elements) =>
          elements
            .filter((element) => {
              const rect = element.getBoundingClientRect();
              return rect.width > 0 && rect.height > 0;
            })
            .map((element) => {
              const rect = element.getBoundingClientRect();
              return {
                label:
                  element.getAttribute("aria-label") ||
                  element.innerText.trim().replace(/\s+/g, " "),
                x: rect.x,
                y: rect.y,
                width: rect.width,
                height: rect.height,
              };
            }),
        );

      for (const target of menuTargets) {
        expect(target.width).toBeGreaterThanOrEqual(44);
        expect(target.height).toBeGreaterThanOrEqual(44);
      }
      expectNonOverlapping(menuTargets);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
    });
  }

  test("keeps the English language switch on one line at 320px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 844 });

    for (const path of ["/en/", "/en/publication/"]) {
      await page.goto(path);

      const languageSwitch = page.locator(".mobile-header-row > a");
      const metrics = await languageSwitch.evaluate((element) => {
        const text = element.querySelector("span:last-child");
        const range = document.createRange();
        range.selectNodeContents(text);
        const rect = element.getBoundingClientRect();
        return {
          lines: [...range.getClientRects()].filter(
            (line) => line.width > 0 && line.height > 0,
          ).length,
          width: rect.width,
          height: rect.height,
          whiteSpace: getComputedStyle(element).whiteSpace,
        };
      });

      expect(metrics.whiteSpace).toBe("nowrap");
      expect(metrics.lines).toBe(1);
      expect(metrics.width).toBeGreaterThanOrEqual(44);
      expect(metrics.height).toBeGreaterThanOrEqual(44);

      const headerTargets = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            [
              ".mobile-header-row > a",
              "#appearance-switcher-mobile",
              '.mobile-header-row > label[for="mobile-menu-toggle"]',
              ".main-menu > a",
            ].join(","),
          ),
        ]
          .filter((element) => {
            const rect = element.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
          })
          .map((element) => {
            const rect = element.getBoundingClientRect();
            return {
              label:
                element.getAttribute("aria-label") ||
                element.innerText.trim().replace(/\s+/g, " "),
              x: rect.x,
              y: rect.y,
              width: rect.width,
              height: rect.height,
            };
          }),
      );

      expectNonOverlapping(headerTargets);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
    }
  });

  test("uses tabular numerals for publication years", async ({ page }) => {
    await page.goto("/publication/");

    for (const selector of [
      ".pub-year-nav a",
      ".pub-year-heading",
      ".pub-venue",
    ]) {
      const variants = await page
        .locator(selector)
        .evaluateAll((elements) =>
          elements.map((element) => getComputedStyle(element).fontVariantNumeric),
        );
      expect(variants.length).toBeGreaterThan(0);
      for (const variant of variants) {
        expect(variant).toContain("tabular-nums");
      }
    }
  });

  test("aligns the 404 reading column with the homepage", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/");
    const homeColumnLeft = await page
      .locator(".home-body")
      .evaluate((element) => element.getBoundingClientRect().left);

    await page.goto("/404.html");
    const errorColumnLeft = await page
      .locator(".error-404-content")
      .evaluate((element) => element.getBoundingClientRect().left);

    expect(errorColumnLeft).toBeCloseTo(homeColumnLeft, 0);

    await page.setViewportSize({ width: 320, height: 844 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });

  test("uses social icon colors with sufficient contrast in both modes", async ({
    browser,
  }) => {
    const results = [];

    for (const mode of ["light", "dark"]) {
      const context = await browser.newContext();
      await context.addInitScript(
        (appearance) => localStorage.setItem("appearance", appearance),
        mode,
      );
      const page = await context.newPage();
      await page.goto("/");

      results.push(
        await page.evaluate(() => {
          const icon = document.querySelector(".home-links a");
          const style = getComputedStyle(icon);
          const color = style.color.match(/\d+/g).slice(0, 3).map(Number);

          let background = [255, 255, 255];
          for (let element = icon; element; element = element.parentElement) {
            const candidate = getComputedStyle(element).backgroundColor;
            if (!candidate.startsWith("rgba(0, 0, 0, 0)")) {
              background = candidate.match(/\d+/g).slice(0, 3).map(Number);
              break;
            }
          }

          return { color, background, opacity: style.opacity };
        }),
      );
      await context.close();
    }

    for (const result of results) {
      expect(result.opacity).toBe("1");
      expect(contrast(result.color, result.background)).toBeGreaterThanOrEqual(3);
    }
  });
});

test.describe("Reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("removes transitions from interactive controls", async ({ page }) => {
    await page.goto("/publication/");

    const publicationTransitions = await page.evaluate(() =>
      [
        document.querySelector(".pub-toggle"),
        document.querySelector("#mobile-menu-dialog"),
      ].map((element) => getComputedStyle(element).transitionDuration),
    );

    for (const duration of publicationTransitions) {
      expect(duration.split(",").every((value) => value === "0s")).toBe(true);
    }

    await page.goto("/");
    expect(
      await page
        .locator(".home-links a")
        .first()
        .evaluate((element) => getComputedStyle(element).transitionDuration),
    ).toBe("0s");
  });
});
