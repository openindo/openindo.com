.PHONY: install dev test check audit build

install:
	npm install

dev:
	npm run dev

test:
	npm test

check:
	node scripts/check-catalog.mjs
	node scripts/check-wall.mjs
	node scripts/check-open-source.mjs

audit:
	node examples/catalog-verifier/verify-freshness.mjs --max-age=60

build:
	NEXT_PUBLIC_REPO_PUBLIC=1 npm run build
