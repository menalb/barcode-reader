build-ChatProxyFunction:
	npm ci
	npx tsc -p tsconfig.json
	cp -r dist/. "$(ARTIFACTS_DIR)/"
	cp package.json package-lock.json "$(ARTIFACTS_DIR)/"
	cd "$(ARTIFACTS_DIR)" && npm ci --omit=dev
