import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const themeRoot = resolve(
  process.argv[2] || join(root, "themes", "blowfish"),
);
const manifest = JSON.parse(
  readFileSync(join(root, "scripts", "theme", "overrides.json"), "utf8"),
);
const failures = [];
const patchFile = join(root, "scripts", "theme", "blowfish.patch");

for (const relativePath of [
  "assets/js/search.js",
  "assets/icons/search.svg",
  "layouts/_default/index.json",
  "layouts/partials/search.html",
]) {
  if (existsSync(join(themeRoot, relativePath))) {
    failures.push(`主题仍包含已删除的搜索文件：${relativePath}`);
  }
}

function sourceFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(directory, entry.name);
    return entry.isDirectory() ? sourceFiles(entryPath) : [entryPath];
  });
}

const searchPattern =
  /(?:enableSearch|lib\/fuse|search-button(?:-mobile)?|search-wrapper|search-query|search\.(?:open_button_title|input_placeholder|close_button_title)|^search:[ \t]*$)/m;

for (const directory of ["layouts", "config", "i18n", "assets/js", "assets/css"]) {
  for (const sourceFile of sourceFiles(join(themeRoot, directory))) {
    if (!statSync(sourceFile).isFile()) continue;
    if (searchPattern.test(readFileSync(sourceFile, "utf8"))) {
      failures.push(`主题仍残留搜索代码：${sourceFile.slice(themeRoot.length + 1)}`);
    }
  }
}

for (const item of manifest.overrides) {
  let contents;
  try {
    contents = readFileSync(join(themeRoot, item.source));
  } catch {
    failures.push(`缺少主题源文件：${item.source}`);
    continue;
  }

  const actual = createHash("sha256").update(contents).digest("hex");
  if (actual !== item.sha256) {
    failures.push(
      [
        `主题源文件已变化：${item.source}`,
        `请对比 ${join(themeRoot, item.source)} 与 ${join(root, item.override)}，`,
        "合并必要变化后更新 scripts/theme/overrides.json。",
      ].join("\n"),
    );
  }
}

const patchCheck = spawnSync("git", ["apply", "--check", "--reverse", patchFile], {
  cwd: themeRoot,
  encoding: "utf8",
});
if (patchCheck.status !== 0) {
  failures.push(
    "当前主题未包含 scripts/theme/blowfish.patch，或补丁内容已被修改；请重新运行 scripts/theme/update.sh。",
  );
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(
  `Theme override sources match ${join(themeRoot, "VERSION")}.`,
);
