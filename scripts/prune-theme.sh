#!/usr/bin/env bash
# 裁掉本站不使用的 Blowfish 可选资源和重复文件。
# 用法：scripts/prune-theme.sh [主题目录]
set -euo pipefail

THEME_ROOT="${1:-themes/blowfish}"
HEAD_PARTIAL="$THEME_ROOT/layouts/partials/head.html"

if [[ ! -f "$HEAD_PARTIAL" ]]; then
  echo "找不到主题文件：$HEAD_PARTIAL" >&2
  exit 1
fi

for relative_path in \
  assets/lib/mermaid \
  assets/lib/katex \
  assets/lib/chart \
  assets/lib/tw-elements \
  assets/lib/packery \
  assets/lib/lite-youtube-embed \
  assets/lib/typeit \
  assets/lib/fuse \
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
  static; do
  rm -rf "$THEME_ROOT/$relative_path"
done

# 站点 assets/js/search.js 提供无需 Fuse 的轻量搜索。
# 升级主题时把上游的 Fuse 串联逻辑替换为同一资源路径。
if grep -q 'lib/fuse/fuse.min.cjs' "$HEAD_PARTIAL"; then
  perl -0pi -e 's#\{\{ if \.Site\.Params\.enableSearch \| default false \}\}(?:.|\n)*?\{\{ end \}\}#{{ if .Site.Params.enableSearch | default false }}\n    {{ \$jsResources = \$jsResources | append (resources.Get "js/search.js") }}\n  {{ end }}#' "$HEAD_PARTIAL"
fi
perl -0pi -e 's#\n\s*\{\{ \$jsResources = \$jsResources \| append \(resources\.Get "js/katex-render\.js"\) \}\}##g' "$HEAD_PARTIAL"

if grep -q 'lib/fuse/fuse.min.cjs' "$HEAD_PARTIAL"; then
  echo "主题 head.html 仍引用 Fuse，需人工检查搜索资源串联" >&2
  exit 1
fi
