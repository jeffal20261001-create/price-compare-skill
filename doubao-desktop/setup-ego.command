#!/bin/bash
set -eu
export PATH="/usr/bin:/bin:/usr/sbin:/sbin"
fail(){ echo "$1  官方下载 https://www.egolite.ai/zh-cn/download" >&2; exit 1; }
[[ "$(uname -s)" == Darwin ]] || fail "仅支持 macOS。"
mode=${1:---ask}
case "$mode" in --check|--install|--ask) ;; *) fail "只接受 --check 或 --install。" ;; esac
verify(){
  local target="$1"; shift
  codesign --verify "$@" --deep -R='anchor apple generic and identifier "com.citrolabs.ego.lite" and certificate leaf[subject.OU] = "JGQLC6YQYJ"' "$target" || fail "签名与预期不符，已停止。"
}
launch(){
  verify "$1" --strict
  echo "已找到官方签名的 ego lite。"
  if [[ "$mode" != --check ]]; then
    open "$1"
    echo "请本人完成首次设置，在此浏览器登录所需购物平台。完成后回到助手说“继续比价”。"
  fi
  exit 0
}
for base in /Applications "$HOME/Applications"; do
  app="$base/ego lite.app"
  if [[ -d "$app" ]]; then launch "$app"; fi
done
if [[ "$mode" == --check ]]; then echo '常用路径未发现 ego lite。'; exit 3; fi
if [[ "$mode" == --ask ]]; then
  read -r -p '从 cdn.ego.app 下载、验证并安装 ego lite 到个人应用目录，随后启动？[y/N] ' answer
  [[ "$answer" == y || "$answer" == Y ]] || exit 0
fi
case "$(uname -m)" in arm64) arch=arm64;; x86_64) arch=x64;; *) fail '不支持此架构。';; esac
if [[ "$(sysctl -in sysctl.proc_translated 2>/dev/null || true)" == 1 ]]; then arch=arm64; fi
tmp=$(mktemp -d)
stage=''
cleanup(){
  if [[ -d "$tmp/mount" ]]; then
    hdiutil detach "$tmp/mount" -quiet || { echo "请手动推出 $tmp/mount"; return; }
  fi
  if [[ -n "$stage" ]]; then rm -rf -- "$stage"; fi
  rm -rf -- "$tmp"
}
trap cleanup EXIT
curl --proto '=https' --proto-redir '=https' --connect-timeout 20 --max-time 900 --retry 1 -fL "https://cdn.ego.app/setup/macos/$arch/egolite-fHoqgZ74bOEM.dmg" -o "$tmp/ego.dmg" || fail '下载失败。'
hdiutil attach -readonly -nobrowse -mountpoint "$tmp/mount" "$tmp/ego.dmg" || fail '无法打开磁盘映像。'
src="$tmp/mount/ego lite.app"
[[ -d "$src" && ! -L "$src" ]] || fail '安装包布局变化。'
verify "$src"

mkdir -p "$HOME/Applications"
stage=$(mktemp -d "$HOME/Applications/.price-compare.XXXXXX")
# Ignore Finder metadata from the image, preserve quarantine, then verify strictly.
ditto --norsrc --qtn "$src" "$stage/ego lite.app"
verify "$stage/ego lite.app" --strict
spctl --assess --type execute "$stage/ego lite.app" || fail '未通过系统评估。'
dest="$HOME/Applications/ego lite.app"
[[ ! -e "$dest" && ! -L "$dest" ]] || fail '目标已存在，未覆盖。'
mv -n "$stage/ego lite.app" "$dest"
launch "$dest"
