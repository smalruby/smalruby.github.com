#!/usr/bin/env bash
# 作り直す前の smalruby.jp のファイル（トップの index.html を除く全部）が、
# 同じ場所に同じ中身で残っているかを確かめる。
# 一覧は _tools/preserved-files.sha256（作り直す前の master から作った）。
# _ で始まるディレクトリは GitHub Pages（Jekyll）が公開しないので、ここに置く。
set -euo pipefail
cd "$(dirname "$0")/.."
if shasum -a 256 --check --quiet _tools/preserved-files.sha256; then
  echo "OK: $(wc -l < _tools/preserved-files.sha256 | tr -d ' ') files are unchanged."
else
  echo "NG: some preserved files were changed or removed (see above)." >&2
  exit 1
fi
