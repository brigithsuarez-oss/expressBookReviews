#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p evidence
jar=$(mktemp)
trap 'rm -f "$jar"' EXIT
base=http://127.0.0.1:5000
record() {
  local name=$1; shift
  { printf '$ curl'; printf ' %q' "$@"; printf '\n'; curl --fail-with-body "$@" -w '\nHTTP %{http_code}\n'; } | tee "evidence/$name"
}
record getallbooks -sS "$base/"
record getbooksbyISBN -sS "$base/isbn/1"
record getbooksbyauthor -sS "$base/author/Unknown"
record getbooksbytitle -sS "$base/title/Things%20Fall%20Apart"
record getbookreview -sS "$base/review/1"
record register -sS -X POST -H 'Content-Type: application/json' -d '{"username":"course_demo","password":"DemoOnly123!"}' "$base/register"
record login -sS -c "$jar" -X POST -H 'Content-Type: application/json' -d '{"username":"course_demo","password":"DemoOnly123!"}' "$base/customer/login"
record reviewadded -sS -b "$jar" -X PUT -H 'Content-Type: application/json' -d '{"review":"An excellent novel."}' "$base/customer/auth/review/1"
record deletereview -sS -b "$jar" -X DELETE "$base/customer/auth/review/1"
