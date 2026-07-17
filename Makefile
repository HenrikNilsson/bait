.DEFAULT_GOAL := help

# =============================================================================
# Development
# =============================================================================

help: ## Show available commands
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

dev: install ## Start server in development mode
	cd app && npm start

install: ## Install dependencies
	cd app && npm install

# =============================================================================
# Testing
# =============================================================================

test: test-api test-flows ## Run all tests

test-api: ## Run API tests
	cd app && bash test/test-api.sh

test-flows: ## Run flow tests
	cd app && bash test/test-flows.sh

# =============================================================================
# Docker
# =============================================================================

build: ## Build Docker image
	docker compose build

docker-up: ## Start Docker containers
	docker compose up -d

docker-down: ## Stop Docker containers
	docker compose down

docker-restart: ## Restart Docker containers
	docker compose down && docker compose up -d

docker-logs: ## View Docker logs
	docker compose logs -f

docker-rebuild: ## Rebuild and restart containers
	docker compose down && docker compose build --no-cache && docker compose up -d

# =============================================================================
# Utilities
# =============================================================================

health: ## Check server health
	@curl -s http://localhost:3000/health && echo ""

env: ## Copy .env.example to .env
	@if [ -f app/.env ]; then \
		echo "app/.env already exists. Remove it first or use 'make env-force'."; \
	else \
		cp app/.env.example app/.env; \
		echo "Created app/.env"; \
	fi

env-force: ## Force copy .env.example to .env
	cp app/.env.example app/.env
	@echo "Created app/.env"

# =============================================================================
# Cleanup
# =============================================================================

clean: ## Remove containers, volumes, and node_modules
	docker compose down -v --rmi local 2>/dev/null || true
	rm -rf app/node_modules
	rm -rf app/coverage
	@echo "Cleanup complete"

clean-all: clean ## Remove everything including .env
	rm -f app/.env
	@echo "Full cleanup complete"
