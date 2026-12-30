#!/bin/bash
set -euo pipefail
export PATH=/usr/bin:/bin:/usr/sbin:/sbin
cd "$(dirname "$0")"
[[ $(uname -s) == Darwin ]] || { echo '仅支持 macOS'; exit 2; }
dest="$HOME/Documents/Codex/price-compare-ego"
if [[ -L "$dest" || ( -e "$dest" && ! -f "$dest/.price-compare-install" ) ]]; then echo '同名目录已存在，未覆盖'; exit 1; fi
case ${1:---ask} in --ask|--install) ;; *) exit 2;; esac
ego="$HOME/.local/bin/ego-browser"
if [[ -x "$ego" ]]; then
  bash setup-ego.command --check
else
  bash setup-ego.command "${1:---ask}"
  for ((i=0;i<40;i++)); do [[ -x "$ego" ]] && break; sleep 1; done
fi
[[ -x "$ego" ]] || { echo '请在 Ego-Lite 完成首次设置后再继续安装'; exit 3; }
mkdir -p "$dest"
stage=$(mktemp -d "$dest/.update.XXXXXXXX")
trap 'rm -rf -- "$stage"' EXIT
cp cli/reader.cjs cli/round.cjs cli/price-compare-ego "$stage/"
chmod +x "$stage/price-compare-ego"
"$stage/price-compare-ego" doctor
touch "$dest/.price-compare-install"
for f in reader.cjs round.cjs price-compare-ego; do mv -f "$stage/$f" "$dest/$f"; done
echo '四平台比价 2.1.0 安装完成'
