SHELL := bash
.SHELLFLAGS := -eu -o pipefail -c
.DELETE_ON_ERROR:
.DEFAULT_GOAL := help

PNPM       ?= pnpm
CLEAN_DIRS := dist .output .wxt

.PHONY: help install dev build lint fmt clean typecheck zip

help: ## List available targets
	@if [ -t 1 ] && [ -z "$${CI-}" ] && [ -z "$${NO_COLOR-}" ]; then C=$$(printf '\033[36m'); R=$$(printf '\033[0m'); else C=''; R=''; fi; \
	grep -E '^[a-zA-Z0-9_-]+:.*?## ' $(MAKEFILE_LIST) \
		| awk -v c="$$C" -v r="$$R" 'BEGIN { FS = ":.*?## " } { printf "  %s%-14s%s %s\n", c, $$1, r, $$2 }'

install: ## Install dependencies (the only network step)
	$(PNPM) install

dev: ## Start the dev server
	$(PNPM) dev

build: ## Production build
	$(PNPM) build

lint: ## Lint
	$(PNPM) lint

fmt: ## Format
	$(PNPM) format

clean: ## Remove build artifacts
	rm -rf $(CLEAN_DIRS)

typecheck: ## Type-check
	$(PNPM) typecheck

zip: ## Package the extension for store upload
	$(PNPM) zip
