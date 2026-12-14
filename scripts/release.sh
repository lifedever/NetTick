#!/bin/bash
# 发一版：构建（Developer ID 签名）→ 公证 App 并装订 → 打 DMG → 公证 DMG 并装订 → 验包 → 写 latest.json
# → 打 tag → 推 main 和 tag → 建 GitHub Release。App 里的自动更新从 Release 的最新一版取包（UpdateChecker.repo）。
# 公证用钥匙串里存好的配置 AppStoreConnect（xcrun notarytool store-credentials 存的 App Store Connect API 密钥）。
#
#   ./scripts/release.sh 0.2.0              # 更新说明用上一个 tag 以来的提交标题
#   ./scripts/release.sh 0.2.0 notes.md     # 用指定文件当更新说明
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION="${1:?用法：scripts/release.sh <x.y.z> [更新说明文件]}"
NOTES_FILE="${2:-}"
TAG="v$VERSION"
REPO="lifedever/NetTick"   # 和 Sources/NetTick/UpdateChecker.swift 里的 repo 一致
TEAM_ID="8KAH2JNPQ2"
NOTARY_PROFILE="AppStoreConnect"
fail() { echo "✗ $*"; exit 1; }

[[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "版本号要写成 x.y.z"
[ "$(git branch --show-current)" = main ] || fail "不在 main 分支"
[ -z "$(git status --porcelain)" ] || fail "有没提交的改动"
git remote get-url origin >/dev/null 2>&1 || fail "没有 origin 远端"
! git rev-parse -q --verify "refs/tags/$TAG" >/dev/null || fail "tag $TAG 已经有了"
PREV="$(git describe --tags --abbrev=0 2>/dev/null || true)"
if [ -n "$PREV" ]; then
    [ "$(printf '%s\n%s\n' "${PREV#v}" "$VERSION" | sort -V | tail -1)" = "$VERSION" ] && [ "${PREV#v}" != "$VERSION" ] \
        || fail "$VERSION 不比上一版 ${PREV} 新"
fi
# 签名换了的包，已装的版本会拒装（更新器只装同一张证书签的）；通知、登录项也会把它当成另一个 App
IDENTITIES="$(security find-identity -v -p codesigning 2>/dev/null || true)"
grep -q "Developer ID Application: .*(${TEAM_ID})" <<< "$IDENTITIES" || fail "本机没有 Developer ID Application 证书（团队 ${TEAM_ID}）"
xcrun notarytool history --keychain-profile "$NOTARY_PROFILE" >/dev/null 2>&1 \
    || fail "公证配置「${NOTARY_PROFILE}」用不了（没存，或连不上苹果）"
[ -z "$NOTES_FILE" ] || [ -f "$NOTES_FILE" ] || fail "找不到更新说明文件 $NOTES_FILE"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# 公证并等结果，不是 Accepted 就打印苹果给的原因后退出
notarize() {
    local out="$WORK/notary.plist" id status
    echo "  公证 $(basename "$1")（一般几分钟）…"
    xcrun notarytool submit "$1" --keychain-profile "$NOTARY_PROFILE" --wait --output-format plist > "$out" || true
    id="$(/usr/libexec/PlistBuddy -c 'Print :id' "$out" 2>/dev/null || true)"
    status="$(/usr/libexec/PlistBuddy -c 'Print :status' "$out" 2>/dev/null || true)"
    if [ "$status" != "Accepted" ]; then
        [ -z "$id" ] || xcrun notarytool log "$id" --keychain-profile "$NOTARY_PROFILE"
        fail "公证没通过：${status:-没有结果}"
    fi
}

NETTICK_VERSION="$VERSION" ./scripts/build-app.sh

APP="$PWD/build/NetTick.app"
DMG="$PWD/build/NetTick-$VERSION-$(uname -m).dmg"
[ "$(/usr/libexec/PlistBuddy -c 'Print CFBundleShortVersionString' "$APP/Contents/Info.plist")" = "$VERSION" ] || fail "包里的版本号不是 $VERSION"
# 先存下来再 grep：管道里 grep -q 一匹配就退出，codesign 收到 SIGPIPE，pipefail 下整条判失败（0.2.0 发版时踩过）
SIGNINFO="$(codesign -dvv "$APP" 2>&1)"
grep -q "^Authority=Developer ID Application: .*(${TEAM_ID})$" <<< "$SIGNINFO" || fail "包不是用 Developer ID 签的"
grep -q "^CodeDirectory .*flags=.*runtime" <<< "$SIGNINFO" || fail "包没开强化运行时（公证要求）"
SIGN_ID="$(sed -n 's/^Authority=\(Developer ID Application: .*\)$/\1/p' <<< "$SIGNINFO")"

# App 先单独公证、装订：从 DMG 拷出去的、经自动更新换上的 App 都带着票据（自动更新整个换 Contents，票据在里面）
echo "▸ 公证 App…"
ditto -c -k --keepParent "$APP" "$WORK/NetTick.zip"
notarize "$WORK/NetTick.zip"
xcrun stapler staple -q "$APP"
xcrun stapler validate -q "$APP" || fail "App 的公证票据没装订上"

./scripts/make-dmg.sh "$VERSION" "$SIGN_ID"
echo "▸ 公证 DMG…"
notarize "$DMG"
xcrun stapler staple -q "$DMG"

echo "▸ 验包…"
# 这台 Mac 关了 Gatekeeper，spctl 也照样给出来源；要的是「Notarized Developer ID」
grep -q "source=Notarized Developer ID" <<< "$(spctl -a -vv -t exec "$APP" 2>&1)" || fail "App 没认成已公证"
grep -q "source=Notarized Developer ID" <<< "$(spctl -a -vv -t open --context context:primary-signature "$DMG" 2>&1)" || fail "DMG 没认成已公证"
# 先用 diskutil，老系统退回 hdiutil（macOS 27 上 hdiutil attach -nobrowse / detach 已弃用）
ATTACH="$(diskutil image attach --nobrowse --readOnly "$DMG" 2>/dev/null || hdiutil attach "$DMG" -nobrowse -noverify 2>/dev/null)"
MNT="$(grep -m1 -o '/Volumes/.*' <<< "$ATTACH")"
OK=1
[ -d "$MNT/NetTick.app" ] || OK=0
[ -e "$MNT/NetTick.app/Contents/NetTick.app" ] && OK=0   # 嵌套 .app（cp -R 拷进已存在目录）
codesign --verify --strict "$MNT/NetTick.app" 2>/dev/null || OK=0
xcrun stapler validate -q "$MNT/NetTick.app" 2>/dev/null || OK=0
diskutil eject "$MNT" >/dev/null 2>&1 || hdiutil detach "$MNT" -quiet
[ "$OK" = 1 ] || fail "DMG 里的 NetTick.app 不对"
echo "  ${VERSION}，$(uname -m)，${SIGN_ID}，已公证，DMG 正常"

NOTES="$WORK/notes.md"
if [ -n "$NOTES_FILE" ]; then
    cp "$NOTES_FILE" "$NOTES"
else
    git log --format='- %s' ${PREV:+"$PREV"..HEAD} > "$NOTES"
fi

# App 检查更新读的版本信息（UpdateChecker.fetchFeed），和 DMG 一起传：从 github.com 的
# releases/latest/download/latest.json 取，不占 api.github.com 每个出口 IP 每小时 60 次的额度。
# 文件名就是资产名，别改。大小、SHA-256 在装订之后算（装订会改 DMG）
FEED="$WORK/latest.json"
ARCH="$(uname -m)"
jq -n --arg version "$VERSION" --rawfile notes "$NOTES" --arg arch "$ARCH" \
    --arg url "https://github.com/$REPO/releases/download/$TAG/$(basename "$DMG")" \
    --argjson size "$(stat -f%z "$DMG")" --arg sha256 "$(shasum -a 256 "$DMG" | cut -d' ' -f1)" \
    '{version: $version, notes: $notes, assets: {($arch): {url: $url, size: $size, sha256: $sha256}}}' > "$FEED"
jq -e --arg v "$VERSION" '.version == $v and (.assets | length) == 1' "$FEED" >/dev/null || fail "latest.json 不对"

echo "▸ 打 tag ${TAG}，推送，建 Release…"
git tag -a "$TAG" -m "$TAG"
git push origin main
git push origin "$TAG"
gh release create "$TAG" "$DMG" "$FEED" --repo "$REPO" --title "$TAG" --notes-file "$NOTES"
echo "✅ 已发布 https://github.com/$REPO/releases/tag/$TAG"
