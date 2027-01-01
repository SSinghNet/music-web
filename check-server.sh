#!/bin/sh
base=${1:-http://localhost:8000}
failed=0

expect() {
	path=$1 status=$2 header=$3
	response=$(curl -sS -i -H 'Accept-Encoding: gzip' "$base$path" | LC_ALL=C tr -d '\000')
	if ! printf '%s' "$response" | head -n 1 | grep -q " $status "; then
		echo "$path: expected status $status"
		failed=1
	fi
	if [ -n "$header" ] && ! printf '%s' "$response" | grep -qi "^$header"; then
		echo "$path: expected header $header"
		failed=1
	fi
}

expect_app() {
	expect "$1" 200 'cache-control: no-cache'
	expect "$1" 200 'content-encoding: gzip'
	expect "$1" 200 'x-content-type-options: nosniff'
	expect "$1" 200 "content-security-policy: frame-ancestors 'none'"
	expect "$1" 200 'strict-transport-security: max-age=[1-9]'
	if ! curl -sS "$base$1" | grep -q '/_app/immutable/entry/start'; then
		echo "$1: expected the app"
		failed=1
	fi
}

expect_app /
expect_app /releases/x
expect /favicon.ico 200 'content-type: image/'
expect /_app/immutable/missing.js 404
expect /_app/missing 404
script=$(curl -sS "$base/" | grep -o '/_app/immutable/entry/start[^"]*' | head -n 1)
expect "$script" 200 'cache-control: public, max-age=31536000, immutable'
expect "$script" 200 'content-encoding: gzip'

exit $failed
