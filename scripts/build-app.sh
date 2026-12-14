#!/bin/bash
# 构建 NetTick.app（只出本机架构）。
#
#   ./scripts/build-app.sh             # 版本号取最近的 git tag，没有就 0.1.0；NETTICK_VERSION=x.y.z 可指定
#   ./scripts/build-app.sh --install   # 构建后替换 /Applications/NetTick.app 并启动
#   ./scripts/build-app.sh --dmg       # 另打 DMG（本机测试更新用；发版的 DMG 由 release.sh 公证后再打）
#
# 产物：build/NetTick.app，加 --dmg 时还有 build/NetTick-<版本>-<架构>.dmg（scripts/make-dmg.sh）
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"

VERSION="${NETTICK_VERSION:-$(git describe --tags --abbrev=0 2>/dev/null | sed 's/^v//' || true)}"
VERSION="${VERSION:-0.1.0}"
BUILD_NUMBER="$(git rev-list --count HEAD 2>/dev/null || echo 1)"
ARCH="$(uname -m)"
APP="$ROOT/build/NetTick.app"

# 开头清干净：cp -R 到已存在的目录是「拷进去」不是「替换」，会把新 app 嵌进旧 app（PasteMemo 踩过）
rm -rf "$ROOT/build"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"

# 签名：钥匙串里有 Developer ID Application（团队 8KAH2JNPQ2）就用它。本机测试装的包和发出去的包必须是同一张证书：
# App 里的更新器只装和当前版本同一张证书签的包。0.2.6 及以前用的是本机自建证书「NetTick Dev」，
# 那些版本没法自动更新到 Developer ID 签的版本，要手动装一次。
# 没有这张证书（别人从源码构建）退回 ad-hoc：能跑，但通知、登录项每次构建都像换了个 App。
# 都开强化运行时（公证要求）；dlopen 系统的私有框架 NetworkStatistics 不需要额外的 entitlements。
TEAM_ID="8KAH2JNPQ2"
# awk 读完全部输出（不提前 exit）：开着 pipefail，提前退出时 security 还在写会被 SIGPIPE，整条判失败
SIGN_ID="$(security find-identity -v -p codesigning | awk -v t="($TEAM_ID)\"" '!found && index($0, "\"Developer ID Application: ") && index($0, t) {print $2; found = 1}')"
if [ -n "$SIGN_ID" ]; then
    SIGN_NAME="Developer ID"
    SIGN_ARGS=(--options runtime --timestamp)   # 公证要求带苹果的时间戳（要联网）
else
    SIGN_ID="-"
    SIGN_NAME="ad-hoc"
    SIGN_ARGS=(--options runtime)
    echo "▸ 钥匙串里没有 Developer ID Application 证书（团队 ${TEAM_ID}），用 ad-hoc 签名"
fi

[ -f assets/NetTick.icns ] || ./scripts/make-icon.sh

# SDK 版本必须显式喂给链接器（TabFlick 2026-09-15 踩）：否则 LC_BUILD_VERSION 的 sdk
# 退成部署目标 14.0，整个 app 拿不到 macOS 26+ 的外观，编译签名全程不报错。
SDK_PATH="$(xcrun --show-sdk-path --sdk macosx)"
SWIFT_SDK_FLAGS=(-Xswiftc -Xclang-linker -Xswiftc -isysroot -Xswiftc -Xclang-linker -Xswiftc "$SDK_PATH")

echo "▸ 编译（${ARCH}）…"
# 产物路径向 SwiftPM 要，不写死（Xcode 27 起老路径还在但不再更新，写死会拷到旧产物）
BIN_DIR="$(swift build -c release --arch "$ARCH" "${SWIFT_SDK_FLAGS[@]}" --show-bin-path | tail -1)"
rm -f "$BIN_DIR/NetTick"
swift build -c release --arch "$ARCH" "${SWIFT_SDK_FLAGS[@]}"
[ -f "$BIN_DIR/NetTick" ] || { echo "✗ 找不到产物：$BIN_DIR/NetTick"; exit 1; }
STALE="$(find Sources -name '*.swift' -newer "$BIN_DIR/NetTick" -print -quit)"
[ -z "$STALE" ] || { echo "✗ 源码比产物新（${STALE}），构建没生效"; exit 1; }
LINKED_SDK="$(otool -l "$BIN_DIR/NetTick" | awk '/LC_BUILD_VERSION/{f=1} f&&/sdk/{print $2; exit}')"
[ "${LINKED_SDK%%.*}" -ge 26 ] 2>/dev/null || { echo "✗ 产物链接的 SDK 是 ${LINKED_SDK:-未知}，不是本机 SDK"; exit 1; }

echo "▸ 组装 bundle…"
cp "$BIN_DIR/NetTick" "$APP/Contents/MacOS/NetTick"
sed -e "s/__VERSION__/$VERSION/" -e "s/__BUILD__/$BUILD_NUMBER/" packaging/Info.plist > "$APP/Contents/Info.plist"
cp assets/NetTick.icns "$APP/Contents/Resources/NetTick.icns"
shopt -s nullglob
for bundle in "$BIN_DIR"/*.bundle; do cp -R "$bundle" "$APP/Contents/Resources/"; done
shopt -u nullglob

# 包里只有一个可执行文件，不用 --deep
codesign --force "${SIGN_ARGS[@]}" --sign "$SIGN_ID" "$APP"
codesign --verify --strict "$APP" && echo "  签名校验通过（${SIGN_NAME}，强化运行时）"

if [[ " $* " == *" --dmg "* ]]; then
    ./scripts/make-dmg.sh "$VERSION" "$SIGN_ID"
fi

if [[ " $* " == *" --install "* ]]; then
    echo "▸ 安装到 /Applications…"
    RUNNING="$(pgrep -f "/Applications/NetTick.app/Contents/MacOS/NetTick" || true)"
    if [ -n "$RUNNING" ]; then
        osascript -e 'tell application "NetTick" to quit' 2>/dev/null || true
        for _ in $(seq 1 20); do pgrep -f "/Applications/NetTick.app/Contents/MacOS/NetTick" >/dev/null || break; sleep 0.25; done
        # 只对刚才那个 PID 发 SIGTERM，不按名字批量杀
        for pid in $RUNNING; do kill "$pid" 2>/dev/null || true; done
        sleep 0.5
    fi
    rm -rf /Applications/NetTick.app
    cp -R "$APP" /Applications/NetTick.app
    xattr -dr com.apple.quarantine /Applications/NetTick.app 2>/dev/null || true
    open -a /Applications/NetTick.app
    echo "  已安装并启动：/Applications/NetTick.app"
fi
echo "✅ ${APP}（${VERSION}，build ${BUILD_NUMBER}）"
