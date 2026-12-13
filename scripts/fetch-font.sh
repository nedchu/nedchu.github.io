#!/usr/bin/env bash
# 重新生成首页自托管字体子集。
#
# 用法：
#   scripts/fetch-font.sh cjk [中文文字]       默认「储德明」
#   scripts/fetch-font.sh newsreader [输出文件名]  默认 newsreader-500
#
# newsreader 依赖 curl、python3 + fontTools + brotli：
#   python3 -m pip install --user fonttools brotli
set -euo pipefail

UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
mkdir -p static/fonts

tmp=""
tmp_output=""
cleanup() {
  [[ -z "$tmp" ]] || rm -f "$tmp"
  [[ -z "$tmp_output" ]] || rm -f "$tmp_output"
}
trap cleanup EXIT

usage() {
  echo "用法：scripts/fetch-font.sh cjk [中文文字] | newsreader [输出文件名]" >&2
}

font_css() {
  curl -fsS --max-time 25 -H "User-Agent: $UA" \
    "https://fonts.googleapis.com/css2?${1}&display=swap"
}

case "${1:-}" in
  cjk)
    shift
    TEXT="${1:-储德明}"
    FAMILY="${FAMILY:-Noto+Serif+SC:wght@700}"
    SLUG="${SLUG:-noto-serif-700}"
    encoded=$(python3 -c 'import sys,urllib.parse; print(urllib.parse.quote(sys.argv[1]))' "$TEXT")
    css=$(font_css "family=${FAMILY}&text=${encoded}")
    url=$(printf '%s' "$css" | grep -o 'https://fonts.gstatic.com[^)]*' | head -1)
    if [[ -z "$url" ]]; then
      echo "拿不到中文字体 URL，检查字体名或网络" >&2
      printf '%s\n' "$css" | head -5 >&2
      exit 1
    fi
    tmp=$(mktemp -t "${SLUG}").woff2
    curl -fsSL --max-time 30 -o "$tmp" "$url"
    mv "$tmp" "static/fonts/${SLUG}.woff2"
    echo "已写入 static/fonts/${SLUG}.woff2（$(wc -c < "static/fonts/${SLUG}.woff2") 字节），字符：${TEXT}"
    ;;
  newsreader)
    shift
    SLUG="${1:-newsreader-500}"
    FAMILY="${FAMILY:-Newsreader:opsz,wght@6..72,500}"
    UNICODES="U+0020-007E,U+00A0,U+2013,U+2014,U+2018-201D,U+2026"
    python3 -c 'import fontTools, brotli' 2>/dev/null || {
      echo "缺少 fontTools 或 brotli，先运行：python3 -m pip install fonttools brotli（PEP 668 环境可用 venv 或 --break-system-packages）" >&2
      exit 1
    }
    css=$(font_css "family=${FAMILY}")
    url=$(printf '%s' "$css" | awk '/\/\* latin \*\//{f=1} f && /src:/{match($0,/https:[^)]+/); print substr($0,RSTART,RLENGTH); exit}')
    if [[ -z "$url" ]]; then
      echo "拿不到 Newsreader 的 latin 分片 URL，检查网络" >&2
      printf '%s\n' "$css" | head -5 >&2
      exit 1
    fi
    tmp=$(mktemp -t newsreader-latin).woff2
    tmp_output=$(mktemp -t "${SLUG}-output").woff2
    curl -fsSL --max-time 30 -o "$tmp" "$url"
    python3 -m fontTools.subset "$tmp" \
      --unicodes="$UNICODES" \
      --layout-features='*' \
      --flavor=woff2 \
      --output-file="$tmp_output"
    mv "$tmp_output" "static/fonts/${SLUG}.woff2"
    echo "已写入 static/fonts/${SLUG}.woff2（$(wc -c < "static/fonts/${SLUG}.woff2") 字节）"
    ;;
  *)
    usage
    exit 2
    ;;
esac
