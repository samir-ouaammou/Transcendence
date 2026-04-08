all: down up

install:
	@echo "Installing dependencies..."
	npm install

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

down:
	@echo "Stopping docker compose..."
	docker compose down -v

up:
	@echo "Starting docker compose..."
	docker compose up -d

up-build:
	@echo "Building and starting docker compose..."
	docker compose up -d --build

reset: install clean up-build
	@echo "Full reset completed successfully."

.PHONY: all install clean docker-clean down up up-build reset
