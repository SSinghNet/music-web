#!/bin/sh
cd "$(dirname "$0")" || exit 2

slash_comments='(^|[[:space:];{}(])(//|/\*)|<!--'
hash_comments='(^|[[:space:]])#([^!]|$)'

search() {
	git grep --untracked -nE "$@" ':!src/lib/api/schema.d.ts'
	[ $? -eq 1 ] || found=1
}

found=0
search "$slash_comments" -- '*.ts' '*.js' '*.svelte' '*.html' '*.css'
search "$hash_comments" -- Dockerfile '*.sh' '*.yml' '*.conf' '.npmrc' '.*ignore' '*.htaccess'
exit $found
