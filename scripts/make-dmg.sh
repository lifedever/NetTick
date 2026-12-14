#!/bin/bash
# 把 build/NetTick.app 打成 build/NetTick-<版本>-<架构>.dmg；给了签名身份就给 DMG 签名（发版时还要公证，见 release.sh）。
# DMG 的名字是和 App 里自动更新的约定：按名字里的架构找包，改名 = 已装的版本找不到更新。
#
#   ./scripts/make-dmg.sh <版本> [签名身份]
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION="${1:?用法：scripts/make-dmg.sh <版本> [签名身份]}"
SIGN_ID="${2:-}"
APP="$PWD/build/NetTick.app"
DMG="$PWD/build/NetTick-$VERSION-$(uname -m).dmg"
[ -d "$APP" ] || { echo "✗ 没有 ${APP}，先跑 scripts/build-app.sh"; exit 1; }

echo "▸ 打包 DMG…"
STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT
ditto "$APP" "$STAGE/NetTick.app"
ln -s /Applications "$STAGE/Applications"
rm -f "$DMG"
hdiutil create -volname "NetTick $VERSION" -srcfolder "$STAGE" -ov -format UDZO -quiet "$DMG"
if [ -n "$SIGN_ID" ] && [ "$SIGN_ID" != "-" ]; then
    codesign --force --timestamp --sign "$SIGN_ID" "$DMG"
fi
echo "  ${DMG}（$(du -h "$DMG" | cut -f1)）"
