all: up

up:
	@echo "Starting docker compose..."
	docker compose up -d

up-build:
	@echo "Building and starting docker compose..."
	docker compose up -d --build

down:
	@echo "Stopping docker compose..."
	docker compose down -v

install:
	@echo "Installing dependencies..."
	npm install

restart:
	@echo "Restarting docker compose..."
	$(MAKE) down
	$(MAKE) up

force-restart:
	@echo "Force restarting all containers..."
	@echo "Stopping all containers..."
	docker stop $$(docker ps -aq) || true
	@echo "Removing all containers..."
	docker rm $$(docker ps -aq) || true
	@echo "Starting docker compose..."
	docker compose up -d

logs:
	@echo "Showing all logs..."
	docker compose logs -f

logs-app:
	@echo "Showing app logs..."
	docker compose logs -f app

logs-db:
	@echo "Showing database logs..."
	docker compose logs -f postgres-db

ps:
	@echo "Listing running containers..."
	docker compose ps

exec-app:
	@echo "Accessing app container..."
	docker compose exec app sh

exec-db:
	@echo "Accessing database container..."
	docker compose exec postgres-db sh

docker-clean:
	@echo "Stopping all containers..."
	docker stop $$(docker ps -aq) || true
	@echo "Removing all containers..."
	docker rm $$(docker ps -aq) || true
	@echo "Removing all volumes..."
	docker volume rm $$(docker volume ls -q) || true
	@echo "Removing all images..."
	docker rmi $$(docker images -aq) || true

clean:
	@echo "Running full system prune..."
	docker system prune -a --volumes -f

reset: install clean up-build
	@echo "Full reset completed successfully."

.PHONY: all install clean docker-clean down up up-build restart force-restart logs logs-app logs-db ps exec-app exec-db reset
