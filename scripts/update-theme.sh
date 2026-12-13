#!/usr/bin/env bash
# 更新 themes/blowfish 到指定版本。
#
# 用法：scripts/update-theme.sh [tag]       默认 v3.12.0
#
# 为什么要走镜像：GitHub 直连慢、GitHub 仓库带完整历史约 583MB；
# 而 goproxy.cn 提供的 module zip 只是 HEAD 快照（约 104MB），
# 本机实测 10MB/s，十几秒即可下完。
set -euo pipefail

VERSION="${1:-v3.12.0}"
MIRROR="${GOPROXY_MIRROR:-https://goproxy.cn}"
URL="${MIRROR}/github.com/nunocoracao/blowfish/v3/@v/${VERSION}.zip"

cd "$(dirname "$0")/.."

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
scripts/prune-theme.sh "$STAGED"

rm -rf themes/blowfish
mv "$STAGED" themes/blowfish
printf '%s\n' "$VERSION" > themes/blowfish/VERSION

echo "已安装 $VERSION："
du -sh themes/blowfish
