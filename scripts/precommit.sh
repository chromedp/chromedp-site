#!/usr/bin/env bash
# The local check. It runs every check of the repository and prints one
# verdict on its last line. Run it in the repository root:
#
#   bash scripts/precommit.sh
#
# With CHROMEDP_SITE_BROWSER_TEST=1, it also runs each tutorial in Chrome and
# compares its output with its expected.txt, as the workflow does.

set -uo pipefail
cd "$(dirname "$0")/.."

failed=()

step() {
  local name=$1
  shift
  echo "== $name"
  if ! "$@"; then
    failed+=("$name")
  fi
}

gofmt_clean() {
  local files
  files=$(gofmt -l cmd internal tutorials)
  if [ -n "$files" ]; then
    echo "gofmt would change:"
    echo "$files"
    return 1
  fi
}

# go.mod sits next to node_modules, which can hold Go files, so the packages
# are named and never ./...
step gofmt gofmt_clean
step "go vet" go vet ./cmd/... ./internal/... ./tutorials/...
step "go test" go test ./cmd/... ./internal/... ./tutorials/...
step "node test" node --test "src/lib/*.test.mjs"
step prettier pnpm exec prettier --check .
step "astro check" pnpm exec astro check
step build pnpm --silent run build
step "third-party loads" node scripts/check-dist.mjs

echo
if [ ${#failed[@]} -eq 0 ]; then
  echo "PASS"
else
  echo "FAIL: ${failed[*]}"
  exit 1
fi
