#!/usr/bin/env bash
# 重新生成首页名字的 Newsreader 子集。
# 取 Google Fonts 的 latin 分片（约 60KB），再用 fontTools 收到基本拉丁字符，
# 产物约 37KB，自托管在 static/fonts/，不依赖外部 CDN。
#
# 依赖：curl、python3 + fontTools + brotli
#   python3 -m pip install --user fonttools brotli
#
# 用法：scripts/fetch-newsreader.sh [输出文件名]   默认 newsreader-500
set -euo pipefail

SLUG="${1:-newsreader-500}"
FAMILY="${FAMILY:-Newsreader:opsz,wght@6..72,500}"
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"
# 名字只需要 ASCII 可见字符加少量标点；role/contact 不走这个字体。
UNICODES="U+0020-007E,U+00A0,U+2013,U+2014,U+2018-201D,U+2026"

cd "$(dirname "$0")/.."
mkdir -p static/fonts

python3 -c 'import fontTools, brotli' 2>/dev/null || {
  echo "缺少 fontTools 或 brotli，先运行：python3 -m pip install fonttools brotli（PEP 668 环境可用 venv 或 --break-system-packages）" >&2
  exit 1
}

css=$(curl -s --max-time 25 -H "User-Agent: $UA" \
  "https://fonts.googleapis.com/css2?family=${FAMILY}&display=swap")
# 只取 /* latin */ 块里的 woff2；latin-ext / vietnamese 不需要。
url=$(printf '%s' "$css" | awk '/\/\* latin \*\//{f=1} f && /src:/{match($0,/https:[^)]+/); print substr($0,RSTART,RLENGTH); exit}')

if [ -z "$url" ]; then
  echo "拿不到 Newsreader 的 latin 分片 URL，检查网络" >&2
  printf '%s\n' "$css" | head -5 >&2
  exit 1
fi

tmp=$(mktemp -t newsreader-latin).woff2
curl -s --max-time 30 -o "$tmp" "$url"
python3 -m fontTools.subset "$tmp" \
  --unicodes="$UNICODES" \
  --layout-features='*' \
  --flavor=woff2 \
  --output-file="static/fonts/${SLUG}.woff2"
rm -f "$tmp"

echo "已写入 static/fonts/${SLUG}.woff2（$(wc -c < "static/fonts/${SLUG}.woff2") 字节）"
