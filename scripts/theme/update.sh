#!/usr/bin/env bash
# 下载、裁剪并替换 Blowfish。
#
# 用法：scripts/theme/update.sh [tag]       默认 v3.12.0
set -euo pipefail

VERSION="${1:-v3.12.0}"
MIRROR="${GOPROXY_MIRROR:-https://goproxy.cn}"
URL="${MIRROR}/github.com/nunocoracao/blowfish/v3/@v/${VERSION}.zip"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
PATCH_FILE="$SCRIPT_DIR/blowfish.patch"
CHECK_SCRIPT="$SCRIPT_DIR/check.mjs"
cd "$ROOT"

prune_theme() {
  local theme_root="$1"
  local head_partial="$theme_root/layouts/partials/head.html"
  local base_partial="$theme_root/layouts/_default/baseof.html"
  local desktop_menu_partial="$theme_root/layouts/partials/header/components/desktop-menu.html"
  local mobile_menu_partial="$theme_root/layouts/partials/header/components/mobile-menu.html"
  local params_file="$theme_root/config/_default/params.toml"
  local main_css="$theme_root/assets/css/main.css"
  local compiled_css="$theme_root/assets/css/compiled/main.css"

  for theme_file in \
    "$head_partial" \
    "$base_partial" \
    "$desktop_menu_partial" \
    "$mobile_menu_partial" \
    "$params_file" \
    "$main_css"; do
    if [[ ! -f "$theme_file" ]]; then
      echo "找不到主题文件：$theme_file" >&2
      exit 1
    fi
  done

  for relative_path in \
    assets/lib/mermaid \
    assets/lib/katex \
    assets/lib/chart \
    assets/lib/tw-elements \
    assets/lib/packery \
    assets/lib/lite-youtube-embed \
    assets/lib/typeit \
    assets/lib/fuse \
    assets/icons/search.svg \
    assets/css/components/carousel.css \
    assets/css/components/gallery.css \
    assets/js/chart.js \
    assets/js/mermaid.js \
    assets/js/search.js \
    assets/js/katex-render.js \
    assets/js/shortcodes/gallery.js \
    layouts/shortcodes/carousel.html \
    layouts/shortcodes/chart.html \
    layouts/shortcodes/gallery.html \
    layouts/shortcodes/katex.html \
    layouts/shortcodes/mermaid.html \
    layouts/shortcodes/timeline.html \
    layouts/shortcodes/timelineItem.html \
    layouts/shortcodes/typeit.html \
    layouts/shortcodes/youtubeLite.html \
    layouts/_default/index.json \
    layouts/partials/search.html \
    static; do
    rm -rf "${theme_root:?}/$relative_path"
  done

  find "$theme_root/i18n" -maxdepth 1 -type f \
    ! -name "en.yaml" ! -name "zh-CN.yaml" -delete
  find "$theme_root/assets/css/schemes" -maxdepth 1 -type f \
    ! -name "burufugu.css" -delete
  rm -rf "$theme_root/assets/img"

  if ! (
    cd "$theme_root"
    git apply --check "$PATCH_FILE"
  ); then
    echo "Blowfish 补丁无法应用；上游文件已变化，请先检查 scripts/theme/blowfish.patch。" >&2
    exit 1
  fi
  (
    cd "$theme_root"
    git apply "$PATCH_FILE"
  )

  # 本站不使用搜索，升级时同步移除配置、入口、弹窗和脚本串联。
  perl -0pi -e 's#\n\s*\{\{ if \.Site\.Params\.enableSearch \| default false \}\}(?:.|\n)*?\{\{ end \}\}##' "$head_partial"
  perl -0pi -e 's#\n\s*\{\{ if site\.Params\.enableSearch \| default false \}\}(?:.|\n)*?\{\{ end \}\}##' "$base_partial"
  perl -0pi -e 's#\n\s*\{\{ if \.Site\.Params\.enableSearch \| default false \}\}(?:.|\n)*?\{\{ end \}\}##' "$desktop_menu_partial"
  perl -0pi -e 's#\n\s*\{\{ if \.Site\.Params\.enableSearch \| default false \}\}(?:.|\n)*?\{\{ end \}\}##' "$mobile_menu_partial"
  perl -0pi -e 's/^enableSearch\s*=\s*.*\n//m' "$params_file"
  perl -0pi -e 's#\n/\* Search \*/\n\#search-query(?:.|\n)*?\n\}\n##' "$main_css"
  if [[ -f "$compiled_css" ]]; then
    perl -0pi -e 's#^#search-query[^{]*\{[^}]*\}\n##m' "$compiled_css"
  fi
  perl -0pi -e 's/^search:\n(?:[ \t]+.*\n)*//m' \
    "$theme_root/i18n/en.yaml" \
    "$theme_root/i18n/zh-CN.yaml"
  perl -0pi -e 's#\n\s*\{\{ \$jsResources = \$jsResources \| append \(resources\.Get "js/katex-render\.js"\) \}\}##g' "$head_partial"
}

if [[ -d themes/blowfish ]]; then
  echo "替换前版本：$(cat themes/blowfish/VERSION 2>/dev/null || echo unknown)"
fi

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

echo "下载 $URL"
curl -fsSL --max-time 600 -o "$tmp/theme.zip" "$URL"
unzip -q "$tmp/theme.zip" -d "$tmp/src"

SRC="$tmp/src/github.com/nunocoracao/blowfish/v3@${VERSION}"
if [[ ! -d "$SRC" ]]; then
  echo "解压后找不到 $SRC" >&2
  exit 1
fi

STAGED="$tmp/theme"
mkdir -p "$STAGED"
cp -R "$SRC/assets" "$SRC/layouts" "$SRC/i18n" "$SRC/static" "$SRC/data" "$SRC/config" "$STAGED/"
cp "$SRC/theme.toml" "$SRC/LICENSE" "$SRC/README.md" "$STAGED/"
prune_theme "$STAGED"
node "$CHECK_SCRIPT" "$STAGED"
printf '%s\n' "$VERSION" > "$STAGED/VERSION"

backup="$(mktemp -d "themes/.blowfish-backup.XXXXXX")"
if [[ -d themes/blowfish ]]; then
  mv themes/blowfish "$backup/theme"
fi

if ! mv "$STAGED" themes/blowfish; then
  if [[ -d "$backup/theme" ]]; then
    mv "$backup/theme" themes/blowfish
  fi
  rmdir "$backup" 2>/dev/null || true
  echo "主题替换失败，已恢复旧主题" >&2
  exit 1
fi

rm -rf "$backup"
echo "已安装 ${VERSION}："
du -sh themes/blowfish
