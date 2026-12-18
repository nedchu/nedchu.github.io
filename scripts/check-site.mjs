import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const temp = mkdtempSync(join(tmpdir(), "nedchu-site-check-"));
const output = join(temp, "public");
const failures = [];
const publicationKeys = [
  "vsag-2025",
  "biclique-2025",
  "sigmod-2024",
  "tkde2024",
  "vldb-2024",
  "icde2022",
  "chu-2020",
];

function assertFile(relativePath) {
  if (!existsSync(join(output, relativePath))) {
    failures.push(`missing: ${relativePath}`);
  }
}

function assertAbsent(relativePath) {
  if (existsSync(join(output, relativePath))) {
    failures.push(`unexpected: ${relativePath}`);
  }
}

function htmlFiles(directory) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const entryPath = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...htmlFiles(entryPath));
    else if (entry.name.endsWith(".html")) files.push(entryPath);
  }
  return files;
}

function countClass(html, className) {
  const pattern =
    /class\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
  return [...html.matchAll(pattern)].filter((match) =>
    (match[1] || match[2] || match[3]).split(/\s+/).includes(className),
  ).length;
}

function classContents(html, className) {
  const pattern = new RegExp(
    `<([a-z0-9]+)\\b[^>]*\\bclass\\s*=\\s*(?:"[^"]*\\b${className}\\b[^"]*"|'[^']*\\b${className}\\b[^']*'|[^\\s>]*\\b${className}\\b[^\\s>]*)[^>]*>([\\s\\S]*?)<\\/\\1>`,
    "gi",
  );
  return [...html.matchAll(pattern)].map((match) =>
    match[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
  );
}

function hasProseSection(html, className) {
  for (const match of html.matchAll(
    /<section\b([^>]*)>([\s\S]*?)<\/section>/gi,
  )) {
    const classMatch = match[1].match(
      /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i,
    );
    const classes = (classMatch?.[1] || classMatch?.[2] || classMatch?.[3] || "")
      .split(/\s+/)
      .filter(Boolean);
    const paragraphCount = (match[2].match(/<p(?:\s|>)/gi) || []).length;

    if (
      classes.includes(className) &&
      classes.includes("prose") &&
      paragraphCount >= 2
    ) {
      return true;
    }
  }
  return false;
}

function hasOpenPublicationPanel(html) {
  return /\baria-expanded\s*=\s*(?:"true"|'true'|true)(?:\s|>)/i.test(html);
}

function hasHeadingIcon(html, heading, iconClass) {
  const headingIndex = html.indexOf(heading);
  if (headingIndex < 0) return false;

  const start = html.lastIndexOf("<h2", headingIndex);
  const end = html.indexOf("</h2>", headingIndex);
  if (start < 0 || end < 0) return false;

  const headingHtml = html.slice(start, end);
  return headingHtml.includes("heading-icon") && headingHtml.includes(iconClass);
}

function verifyInternalLinks() {
  for (const file of htmlFiles(output)) {
    const html = readFileSync(file, "utf8");
    const attributePattern =
      /(?:href|src)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi;

    for (const match of html.matchAll(attributePattern)) {
      const value = match[1] || match[2] || match[3];
      if (!value.startsWith("/") || value.startsWith("//")) continue;

      let pathname;
      try {
        pathname = decodeURIComponent(new URL(value, "https://example.invalid").pathname);
      } catch {
        failures.push(`invalid URL: ${value}`);
        continue;
      }

      const target = join(output, pathname);
      if (
        existsSync(target) &&
        (statSync(target).isFile() || existsSync(join(target, "index.html")))
      ) {
        continue;
      }

      failures.push(`broken local reference: ${file.slice(output.length + 1)} -> ${value}`);
    }
  }
}

try {
  const themeOverrides = spawnSync(
    process.execPath,
    ["scripts/theme/check.mjs"],
    {
      cwd: root,
      stdio: "inherit",
    },
  );
  if (themeOverrides.status !== 0) {
    throw new Error("theme override check failed");
  }

  const build = spawnSync(
    "hugo",
    ["--minify", "--destination", output, "--printPathWarnings"],
    {
      cwd: root,
      env: { ...process.env, HUGO_CACHEDIR: join(temp, "cache") },
      stdio: "inherit",
    },
  );
  if (build.status !== 0) {
    throw new Error(`hugo exited with status ${build.status}`);
  }

  const interaction = spawnSync(
    process.execPath,
    [join(root, "scripts/test-publication-interaction.mjs")],
    { cwd: root, stdio: "inherit" },
  );
  if (interaction.status !== 0) {
    failures.push("publication interaction test failed");
  }

  [
    "index.html",
    "en/index.html",
    "publication/index.html",
    "en/publication/index.html",
    "404.html",
    "en/404.html",
    "sitemap.xml",
    "robots.txt",
    "fonts/newsreader-500.woff2",
    "fonts/noto-serif-700.woff2",
    "favicon.ico",
    "icons/favicon-16x16.png",
    "icons/favicon-32x32.png",
    "icons/apple-touch-icon.png",
    "icons/android-chrome-192x192.png",
    "icons/android-chrome-512x512.png",
    "site.webmanifest",
    "about/index.html",
    "zh/index.html",
    "zh/publication/index.html",
    "publication/adc2017/index.html",
    "publication/ccfbigdata2019/index.html",
    "publication/wwwj2021/index.html",
    "publication/vsag-2025/index.html",
    "publication/biclique-2025/index.html",
    "publication/sigmod-2024/index.html",
    "publication/tkde2024/index.html",
    "publication/vldb-2024/index.html",
    "publication/icde2022/index.html",
    "publication/chu-2020/index.html",
  ].forEach(assertFile);

  for (const paper of [
    "adc17demo",
    "icde2020",
    "icde2022",
    "sigmod2024",
    "tkde2024",
    "vldb2024",
    "wwwj2021",
  ]) {
    assertFile(`${paper}.pdf`);
  }
  assertFile("icde2020/paper_cr.pdf");
  assertAbsent("papers");
  assertAbsent("icons/favicon.ico");
  assertAbsent("android-chrome-192x192.png");

  for (const taxonomy of ["authors", "categories", "series", "tags"]) {
    assertAbsent(taxonomy);
    assertAbsent(`en/${taxonomy}`);
  }

  assertAbsent("index.json");
  assertAbsent("en/index.json");

  const zhHome = readFileSync(join(output, "index.html"), "utf8");
  if (
    !/<h1[^>]*class=(?:"home-name"|home-name)[^>]*>\s*储德明\s*<\/h1>/.test(
      zhHome,
    )
  ) {
    failures.push("Chinese hero is not showing the Chinese name");
  }
  if (/<p[^>]*class=(?:"home-name-cn"|home-name-cn)/.test(zhHome)) {
    failures.push("Chinese hero contains a secondary name line");
  }

  const enHome = readFileSync(join(output, "en/index.html"), "utf8");
  if (
    !/<h1[^>]*class=(?:"home-name"|home-name)[^>]*>\s*Deming CHU\s*<\/h1>/.test(
      enHome,
    )
  ) {
    failures.push("English hero is not showing the English name");
  }
  if (/<p[^>]*class=(?:"home-name-cn"|home-name-cn)/.test(enHome)) {
    failures.push("English hero contains a Chinese name line");
  }

  for (const [relativePath, html] of [
    ["index.html", zhHome],
    ["en/index.html", enHome],
  ]) {
    if (
      html.includes("search-wrapper") ||
      html.includes("search-button") ||
      html.includes("search-query")
    ) {
      failures.push(`${relativePath} still renders the removed search interface`);
    }
  }

  const zhPublications = readFileSync(
    join(output, "publication/index.html"),
    "utf8",
  );
  if (!zhPublications.includes("<strong>Deming Chu</strong>")) {
    failures.push("Chinese publication page does not highlight the site owner");
  }
  if (
    !/<h1\b[^>]*>\s*论文\s*<\/h1>/i.test(zhPublications)
  ) {
    failures.push("Chinese publication page heading should be 论文");
  }
  if (
    !/<span\b[^>]*\bclass=pub-toggle-label\b[^>]*>\s*abstract\s*<\/span>/i.test(
      zhPublications,
    ) ||
    !/<span\b[^>]*\bclass=pub-toggle-label\b[^>]*>\s*bib\s*<\/span>/i.test(
      zhPublications,
    )
  ) {
    failures.push("Chinese publication controls are not localized");
  }
  if (!zhPublications.includes(">pdf<") || !zhPublications.includes(">code<")) {
    failures.push("Chinese publication controls are incomplete");
  }
  const scholarURL =
    "https://scholar.google.com/citations?user=2Zsl8usAAAAJ";
  if (
    !zhPublications.includes(`href="${scholarURL}"`) ||
    !zhPublications.includes("pub-scholar")
  ) {
    failures.push("Chinese publications page is missing Google Scholar");
  }
  if (
    !zhPublications.includes("pub-year-nav") ||
    !zhPublications.includes("pub-year-heading") ||
    !zhPublications.includes("pub-entry")
  ) {
    failures.push("Chinese publications page is not grouped by year");
  }
  if (
    zhPublications.includes("pub-card") ||
    zhPublications.includes("pub-summary") ||
    zhPublications.includes("pub-links")
  ) {
    failures.push("Chinese publications page still uses the old card or action layout");
  }
  if (
    countClass(zhPublications, "pub-entry") !== 7 ||
    countClass(zhPublications, "pub-abstract") !== 7 ||
    countClass(zhPublications, "pub-bibtex") !== 7 ||
    countClass(zhPublications, "pub-toggle") !== 14 ||
    countClass(zhPublications, "pub-toggle-label") !== 14 ||
    countClass(zhPublications, "pub-copy") !== 0 ||
    (zhPublications.match(/\sdata-pub-panel\b/g) || []).length !== 14
  ) {
    failures.push("Chinese publications page does not contain all expected disclosures");
  }
  if (
    (zhPublications.match(/\sdata-copy-on-open\b/g) || []).length !== 7 ||
    (zhPublications.match(/\sdata-label=bib\b/g) || []).length !== 7 ||
    (zhPublications.match(/\sdata-label=abstract\b/g) || []).length !== 7 ||
    (zhPublications.match(/\sdata-bibtex=/g) || []).length !== 0 ||
    (zhPublications.match(/\bpages\s*=\s*\{/g) || []).length < 7 ||
    (zhPublications.match(/\bdoi\s*=\s*\{/g) || []).length < 7 ||
    !zhPublications.includes("@inproceedings{") ||
    !zhPublications.includes("@article{")
  ) {
    failures.push("Chinese publication BibTeX data is incomplete or misattached");
  }
  if (
    hasOpenPublicationPanel(zhPublications) ||
    (zhPublications.match(/\sdata-pub-panel\b[^>]*\bhidden(?:\s|=|>)/g) || [])
      .length !== 14
  ) {
    failures.push("Chinese publication panels should be collapsed by default");
  }
  const zhAbstracts = classContents(zhPublications, "pub-abstract");
  if (
    zhAbstracts.length !== 7 ||
    zhAbstracts.join(" ").length < 700 ||
    /[\u3400-\u9fff]/.test(zhAbstracts.join(" "))
  ) {
    failures.push("Chinese publication page is missing the English abstracts");
  }
  if (
    publicationKeys.some(
      (key) =>
        !new RegExp(`@(?:inproceedings|article)\\{${key},`).test(
          zhPublications,
        ),
    )
  ) {
    failures.push("Chinese publication BibTeX citation keys are incomplete");
  }

  const zh404 = readFileSync(join(output, "404.html"), "utf8");
  if (
    !zh404.includes('lang="zh-CN"') &&
    !zh404.includes("lang=zh-CN")
  ) {
    failures.push("Chinese 404 page is not marked as Chinese");
  }
  if (!zh404.includes("找不到网页")) {
    failures.push("Chinese 404 page is not localized");
  }
  if (!zh404.includes("找不到网页 · 储德明的主页")) {
    failures.push("Chinese 404 page title is not localized");
  }
  if (!zh404.includes("切换为深色模式")) {
    failures.push("Chinese appearance-switcher label is not localized");
  }
  if (!zhHome.includes("电子邮件")) {
    failures.push("Chinese social link labels are not localized");
  }
  if (zhHome.includes("代表性论文") || zhHome.includes("pub-mini-item")) {
    failures.push("Chinese homepage still renders selected publications");
  }
  if (
    !hasHeadingIcon(zhHome, "简介", "lucide-user-round") ||
    !hasHeadingIcon(zhHome, "其他", "lucide-layers")
  ) {
    failures.push("Chinese homepage heading icons are missing");
  }
  if (!zhHome.includes("论文请见") || !zhHome.includes(">论文</a>")) {
    failures.push("Chinese homepage is missing the all-publications link");
  }
  if (
    !zhHome.includes("home-scholar") ||
    !zhHome.includes(`href="${scholarURL}"`)
  ) {
    failures.push("Chinese homepage is missing Google Scholar");
  }
  if (!zhHome.includes("简介") || zhHome.includes("个人简介")) {
    failures.push("Chinese homepage biography heading should be 简介");
  }
  if (!hasProseSection(zhHome, "home-misc") || zhHome.includes("misc-list")) {
    failures.push("Chinese Misc section is not rendered as prose");
  }

  const en404 = readFileSync(join(output, "en/404.html"), "utf8");
  if (!en404.includes("Page not found")) {
    failures.push("English 404 page is not localized");
  }
  if (enHome.includes("Selected Publications") || enHome.includes("pub-mini-item")) {
    failures.push("English homepage still renders selected publications");
  }
  if (
    !hasHeadingIcon(enHome, "Biography", "lucide-user-round") ||
    !hasHeadingIcon(enHome, "Misc", "lucide-layers")
  ) {
    failures.push("English homepage heading icons are missing");
  }
  if (
    !enHome.includes("See the") ||
    !enHome.includes(">Papers</a>")
  ) {
    failures.push("English homepage is missing the all-publications link");
  }
  if (
    !enHome.includes("home-scholar") ||
    !enHome.includes(`href="${scholarURL}"`)
  ) {
    failures.push("English homepage is missing Google Scholar");
  }
  if (!hasProseSection(enHome, "home-misc") || enHome.includes("misc-list")) {
    failures.push("English Misc section is not rendered as prose");
  }

  const enPublications = readFileSync(
    join(output, "en/publication/index.html"),
    "utf8",
  );
  if (
    !enPublications.includes(`href="${scholarURL}"`) ||
    !enPublications.includes("pub-scholar")
  ) {
    failures.push("English publications page is missing Google Scholar");
  }
  if (
    !/<h1\b[^>]*>\s*Papers\s*<\/h1>/i.test(enPublications)
  ) {
    failures.push("English publication page heading should be Papers");
  }
  if (
    !/<span\b[^>]*\bclass=pub-toggle-label\b[^>]*>\s*abstract\s*<\/span>/i.test(
      enPublications,
    ) ||
    !/<span\b[^>]*\bclass=pub-toggle-label\b[^>]*>\s*bib\s*<\/span>/i.test(
      enPublications,
    ) ||
    enPublications.includes(">摘要<")
  ) {
    failures.push("English publication controls are missing or not localized");
  }
  if (!enPublications.includes(">pdf<") || !enPublications.includes(">code<")) {
    failures.push("English publication controls are incomplete");
  }
  if (
    /<p\b[^>]*\bclass=pub-venue\b[^>]*>\s*<strong>/i.test(zhPublications) ||
    /<p\b[^>]*\bclass=pub-venue\b[^>]*>\s*<strong>/i.test(enPublications)
  ) {
    failures.push("Publication venue should use regular weight, not strong text");
  }
  if (
    countClass(enPublications, "pub-entry") !== 7 ||
    countClass(enPublications, "pub-abstract") !== 7 ||
    countClass(enPublications, "pub-bibtex") !== 7 ||
    countClass(enPublications, "pub-toggle") !== 14 ||
    countClass(enPublications, "pub-toggle-label") !== 14 ||
    countClass(enPublications, "pub-copy") !== 0 ||
    (enPublications.match(/\sdata-pub-panel\b/g) || []).length !== 14
  ) {
    failures.push("English publications page does not contain all expected disclosures");
  }
  if (
    (enPublications.match(/\sdata-copy-on-open\b/g) || []).length !== 7 ||
    (enPublications.match(/\sdata-label=bib\b/g) || []).length !== 7 ||
    (enPublications.match(/\sdata-label=abstract\b/g) || []).length !== 7 ||
    (enPublications.match(/\sdata-bibtex=/g) || []).length !== 0 ||
    (enPublications.match(/\bpages\s*=\s*\{/g) || []).length < 7 ||
    (enPublications.match(/\bdoi\s*=\s*\{/g) || []).length < 7 ||
    !enPublications.includes("@inproceedings{") ||
    !enPublications.includes("@article{")
  ) {
    failures.push("English publication BibTeX data is incomplete or misattached");
  }
  if (
    hasOpenPublicationPanel(enPublications) ||
    (enPublications.match(/\sdata-pub-panel\b[^>]*\bhidden(?:\s|=|>)/g) || [])
      .length !== 14
  ) {
    failures.push("English publication panels should be collapsed by default");
  }
  const enAbstracts = classContents(enPublications, "pub-abstract");
  if (
    enAbstracts.length !== 7 ||
    enAbstracts.join(" ").length < 700 ||
    /[\u3400-\u9fff]/.test(enAbstracts.join(" "))
  ) {
    failures.push("English publication abstracts are missing or not localized");
  }
  if (
    zhAbstracts.length === enAbstracts.length &&
    zhAbstracts.some((abstract, index) => abstract !== enAbstracts[index])
  ) {
    failures.push("Publication abstracts should use the same English text on both pages");
  }
  if (
    publicationKeys.some(
      (key) =>
        !new RegExp(`@(?:inproceedings|article)\\{${key},`).test(
          enPublications,
        ),
    )
  ) {
    failures.push("English publication BibTeX citation keys are incomplete");
  }

  let hasSearchScript = false;
  let hasPublicationToggleScript = false;
  for (const file of readdirSync(join(output, "js"))) {
    if (!extname(file).endsWith(".js")) continue;
    const source = readFileSync(join(output, "js", file), "utf8");
    if (source.includes("Search index request failed")) hasSearchScript = true;
    if (
      source.includes("[data-pub-toggle]") &&
      source.includes("data-copy-on-open")
    ) {
      hasPublicationToggleScript = true;
    }
    if (source.includes("window.Fuse")) {
      failures.push(`Fuse is still bundled in js/${file}`);
    }
  }
  if (hasSearchScript) {
    failures.push("search script should not be published");
  }
  if (!hasPublicationToggleScript) {
    failures.push("publication toggle/copy script is missing from the JS bundle");
  }

  verifyInternalLinks();
} finally {
  rmSync(temp, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`\n${failures.length} site check failure(s):`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log("Site check passed: build, aliases, assets, page content, and local links.");
