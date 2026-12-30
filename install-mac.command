#!/bin/bash
set -euo pipefail
export PATH=/usr/bin:/bin:/usr/sbin:/sbin
fail(){ echo "$1" >&2; exit 1; }
[[ $(uname -s) == Darwin ]] || fail '此入口仅适用于 macOS。'
[[ $# == 1 || $# == 2 ]] || fail '需要指定 workbuddy 或 doubao。'
host=$1
mode=${2:---install}
case "$mode" in --install|--check|--local-only) ;; *) exit 2;; esac
base=https://raw.githubusercontent.com/jeffal20261001-create/price-compare-skill
share=https://www.doubao.com/share-plugin/qf1jonkv0kwibs19iroeyhh481vztr74
case "$host" in
  workbuddy)
    url="$base/30f8315c3e90a3944b7b05197447bed5e4588650/price-compare.zip"
    hash=42beb06f477b39105c98352c61ca021761d5272890f3048ad52c33d3db97b487
    dest="$HOME/.workbuddy/skills/price-compare"
    ;;
  doubao)
    url="$base/22846970c25c882930784513932f35bbc5551121/doubao-desktop/price-compare-mac-2.1.0.zip"
    hash=83da21baa6f87432015e4fe383e82cef06439975ed0cd2d251e5c48721165de7
    dest="$HOME/Documents/Codex/price-compare-ego"
    ;;
  *) fail '无法识别客户端，停止安装。';;
esac
tmp=$(mktemp -d)
stage=''
cleanup(){ rm -rf -- "$tmp"; if [[ -n "$stage" ]]; then rm -rf -- "$stage"; fi; }
trap cleanup EXIT
curl -fsSL --proto '=https' --proto-redir '=https' --retry 2 --connect-timeout 15 --max-time 120 "$url" -o "$tmp/package.zip"
echo "$hash  $tmp/package.zip" | shasum -a 256 -c -
ditto -x -k "$tmp/package.zip" "$tmp/source"
cd "$tmp/source"
[[ ! -L "$dest" ]] || fail '目标是链接，未覆盖。'
ego="$HOME/.local/bin/ego-browser"
if [[ "$host" == workbuddy ]]; then
  if [[ -e "$dest" ]]; then
    for f in SKILL.md SETUP.md scripts/setup-mac.command scripts/setup-windows.ps1; do
      cmp -s "$f" "$dest/$f" || fail '已有不同版本或自定义技能，已保留原文件。'
    done
  elif [[ "$mode" == --check ]]; then
    fail '尚未安装 WorkBuddy 技能。'
  fi
  if [[ "$mode" == --check || -x "$ego" ]]; then
    bash scripts/setup-mac.command --check
  else
    bash scripts/setup-mac.command --install
    for ((i=0;i<40;i++)); do [[ -x "$ego" ]] && break; sleep 1; done
  fi
  [[ -x "$ego" ]] || fail '请本人完成 Ego-Lite 首次设置，再继续原任务。'
  "$ego" --version
  if [[ ! -e "$dest" ]]; then
    mkdir -p "$(dirname "$dest")"
    stage=$(mktemp -d "$(dirname "$dest")/.compare.XXXXXXXX")
    ditto "$tmp/source" "$stage"
    mv -n "$stage" "$dest"
    stage=''
  fi
  cmp -s SKILL.md "$dest/SKILL.md" || fail '技能校验失败。'
  echo 'WorkBuddy 本地技能已就绪。如列表尚未刷新，请新建任务。'
else
  if [[ "$mode" != --check ]]; then bash install-mac.command --install; fi
  bash setup-ego.command --check
  for f in reader.cjs round.cjs price-compare-ego; do
    cmp -s "cli/$f" "$dest/$f" || fail '豆包本地配套工具缺失或版本不一致。'
  done
  "$dest/price-compare-ego" doctor
  echo '豆包本地工具已就绪。尚未核实账号中的插件状态。'
  if [[ "$mode" == --install ]]; then
    echo "请在豆包确认添加「四平台比价助手」。已添加可跳过。$share"
    open "$share" || fail '分享页未能打开，请使用上方官方链接。'
  fi
fi
