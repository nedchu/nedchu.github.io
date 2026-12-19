import { expect, test } from "@playwright/test";

const BIBTEX_ID = "bibtex-vsag-2025";
const ABSTRACT_ID = "abstract-vsag-2025";

function bibtexButton(page) {
  return page.locator(`button[aria-controls="${BIBTEX_ID}"]`);
}

function abstractButton(page) {
  return page.locator(`button[aria-controls="${ABSTRACT_ID}"]`);
}

function liveRegion(page) {
  return page.locator('body > [aria-live="polite"].sr-only');
}

async function normalizedClipboardText(page) {
  return (await page.evaluate(() => navigator.clipboard.readText())).trim();
}

async function expectBibtexPanel(page, button, panel) {
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toBeVisible();
  await expect(panel.locator("code")).toContainText("@article{vsag-2025,");
}

test.describe("Cite browser regression", () => {
  test.use({
    permissions: ["clipboard-read", "clipboard-write"],
  });

  test("opens BibTeX and copies the exact entry to the clipboard", async ({
    page,
  }) => {
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await page.goto("/publication/");
    const button = bibtexButton(page);
    const panel = page.locator(`#${BIBTEX_ID}`);

    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(panel).toBeHidden();

    await button.click();
    await expectBibtexPanel(page, button, panel);

    const source = (await panel.locator("code").textContent()).trim();
    await expect.poll(() => normalizedClipboardText(page)).toBe(source);
    await expect(liveRegion(page)).toHaveText("BibTeX 已复制到剪贴板");
    await expect(button.locator(".pub-toggle-label")).toHaveText("已复制");
    await expect(button).toHaveAttribute("data-copy-state", "success");
    expect(pageErrors).toEqual([]);
  });

  test("closes and reopens BibTeX, copying it again", async ({ page }) => {
    await page.goto("/publication/");
    const button = bibtexButton(page);
    const panel = page.locator(`#${BIBTEX_ID}`);

    await button.click();
    await expectBibtexPanel(page, button, panel);
    const source = (await panel.locator("code").textContent()).trim();
    await expect.poll(() => normalizedClipboardText(page)).toBe(source);

    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(panel).toBeHidden();

    const sentinel = "clipboard-reset-before-reopen";
    await page.evaluate((value) => navigator.clipboard.writeText(value), sentinel);
    expect(await normalizedClipboardText(page)).toBe(sentinel);

    await button.click();
    await expectBibtexPanel(page, button, panel);
    await expect.poll(() => normalizedClipboardText(page)).toBe(source);
  });

  test("keeps the latest copy feedback when reopened before reset", async ({
    page,
  }) => {
    await page.clock.install({ time: new Date("2025-01-01T00:00:00Z") });
    await page.goto("/publication/");
    await page.clock.pauseAt(new Date("2025-01-01T00:00:01Z"));

    const button = bibtexButton(page);
    const panel = page.locator(`#${BIBTEX_ID}`);
    const label = button.locator(".pub-toggle-label");

    await button.click();
    await expectBibtexPanel(page, button, panel);
    await expect(button).toHaveAttribute("data-copy-state", "success");
    await expect(label).toHaveText("已复制");
    const source = (await panel.locator("code").textContent()).trim();

    await page.clock.runFor(1000);
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "false");
    const sentinel = "clipboard-reset-before-second-copy";
    await page.evaluate((value) => navigator.clipboard.writeText(value), sentinel);
    expect(await normalizedClipboardText(page)).toBe(sentinel);

    await button.click();
    await expectBibtexPanel(page, button, panel);
    await expect.poll(() => normalizedClipboardText(page)).toBe(source);
    await expect(button).toHaveAttribute("data-copy-state", "success");
    await expect(label).toHaveText("已复制");

    // The first copy timer would fire here if reopening had not canceled it.
    await page.clock.runFor(500);
    await expect(button).toHaveAttribute("data-copy-state", "success");
    await expect(label).toHaveText("已复制");

    // Only the second copy operation decides when the latest state resets.
    await page.clock.runFor(1100);
    await expect(label).toHaveText("bib");
    expect(await button.getAttribute("data-copy-state")).toBeNull();
  });

  test("opens the abstract without changing the clipboard", async ({ page }) => {
    await page.goto("/publication/");
    const button = abstractButton(page);
    const panel = page.locator(`#${ABSTRACT_ID}`);
    const sentinel = "abstract-must-not-be-copied";

    await page.evaluate((value) => navigator.clipboard.writeText(value), sentinel);
    await expect(panel).toBeHidden();
    await button.click();

    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(panel).toBeVisible();
    expect(await normalizedClipboardText(page)).toBe(sentinel);
    await expect(liveRegion(page)).toHaveCount(0);

    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(panel).toBeHidden();
  });

  test("keeps BibTeX and abstract panels exclusive within a publication", async ({
    page,
  }) => {
    await page.goto("/publication/");
    const bibButton = bibtexButton(page);
    const bibPanel = page.locator(`#${BIBTEX_ID}`);
    const abstractBtn = abstractButton(page);
    const abstractPanel = page.locator(`#${ABSTRACT_ID}`);

    await expect(bibPanel).toBeHidden();
    await expect(abstractPanel).toBeHidden();

    await abstractBtn.click();
    await expect(abstractBtn).toHaveAttribute("aria-expanded", "true");
    await expect(abstractPanel).toBeVisible();
    await expect(bibButton).toHaveAttribute("aria-expanded", "false");
    await expect(bibPanel).toBeHidden();

    await bibButton.click();
    await expect(bibButton).toHaveAttribute("aria-expanded", "true");
    await expect(bibPanel).toBeVisible();
    await expect(abstractBtn).toHaveAttribute("aria-expanded", "false");
    await expect(abstractPanel).toBeHidden();

    await abstractBtn.click();
    await expect(abstractBtn).toHaveAttribute("aria-expanded", "true");
    await expect(abstractPanel).toBeVisible();
    await expect(bibButton).toHaveAttribute("aria-expanded", "false");
    await expect(bibPanel).toBeHidden();
  });

  test("uses the English copy announcement", async ({ page }) => {
    await page.goto("/en/publication/");
    const button = bibtexButton(page);
    const panel = page.locator(`#${BIBTEX_ID}`);

    await button.click();
    await expectBibtexPanel(page, button, panel);

    const source = (await panel.locator("code").textContent()).trim();
    await expect.poll(() => normalizedClipboardText(page)).toBe(source);
    await expect(liveRegion(page)).toHaveText("BibTeX copied to clipboard");
    await expect(button.locator(".pub-toggle-label")).toHaveText("Copied");
  });

  test.describe("clipboard fallback", () => {
    test.use({ permissions: [] });

    test("uses legacy copy when the Clipboard API rejects", async ({ page }) => {
      const pageErrors = [];
      page.on("pageerror", (error) => pageErrors.push(error.message));

      await page.addInitScript(() => {
        window.__execCommandCalls = 0;
        Object.defineProperty(navigator, "clipboard", {
          configurable: true,
          value: {
            writeText: () =>
              Promise.reject(new DOMException("Denied", "NotAllowedError")),
          },
        });
        Document.prototype.execCommand = () => {
          window.__execCommandCalls += 1;
          return true;
        };
      });

      await page.goto("/publication/");
      const button = bibtexButton(page);
      const panel = page.locator(`#${BIBTEX_ID}`);
      await button.click();

      await expectBibtexPanel(page, button, panel);
      await expect(liveRegion(page)).toHaveText("BibTeX 已复制到剪贴板");
      expect(await page.evaluate(() => window.__execCommandCalls)).toBe(1);
      expect(pageErrors).toEqual([]);
    });

    test("reports failure when both copy mechanisms fail", async ({ page }) => {
      const pageErrors = [];
      page.on("pageerror", (error) => pageErrors.push(error.message));

      await page.addInitScript(() => {
        window.__execCommandCalls = 0;
        Object.defineProperty(navigator, "clipboard", {
          configurable: true,
          value: {
            writeText: () =>
              Promise.reject(new DOMException("Denied", "NotAllowedError")),
          },
        });
        Document.prototype.execCommand = () => {
          window.__execCommandCalls += 1;
          return false;
        };
      });

      await page.goto("/publication/");
      const button = bibtexButton(page);
      const panel = page.locator(`#${BIBTEX_ID}`);
      await button.click();

      await expectBibtexPanel(page, button, panel);
      await expect(liveRegion(page)).toHaveText("无法复制 BibTeX");
      await expect(button.locator(".pub-toggle-label")).toHaveText("复制失败");
      await expect(button).toHaveAttribute("data-copy-state", "failure");
      expect(await page.evaluate(() => window.__execCommandCalls)).toBe(1);
      expect(pageErrors).toEqual([]);
    });
  });
});
