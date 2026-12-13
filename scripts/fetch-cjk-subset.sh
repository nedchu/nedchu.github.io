#!/usr/bin/env bash
# 重新生成首页中文名的字体子集。
# 用 Google Fonts 的 text= 接口，只下载用到的那几个字（约 1-3KB）。
#
# 用法：scripts/fetch-cjk-subset.sh [中文名]      默认「储德明」
set -euo pipefail

TEXT="${1:-储德明}"
FAMILY="${FAMILY:-Noto+Serif+SC:wght@700}"
SLUG="${SLUG:-noto-serif-700}"
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"

cd "$(dirname "$0")/.."
mkdir -p static/fonts

encoded=$(python3 -c 'import sys,urllib.parse; print(urllib.parse.quote(sys.argv[1]))' "$TEXT")
css=$(curl -s --max-time 25 -H "User-Agent: $UA" \
  "https://fonts.googleapis.com/css2?family=${FAMILY}&text=${encoded}&display=swap")
url=$(printf '%s' "$css" | grep -o 'https://fonts.gstatic.com[^)]*' | head -1)

if [ -z "$url" ]; then
  echo "拿不到字体 URL，检查字体名或网络" >&2
  printf '%s\n' "$css" | head -5 >&2
  exit 1
fi

curl -s --max-time 30 -o "static/fonts/${SLUG}.woff2" "$url"
echo "已写入 static/fonts/${SLUG}.woff2（$(wc -c < "static/fonts/${SLUG}.woff2") 字节），字符：${TEXT}"
