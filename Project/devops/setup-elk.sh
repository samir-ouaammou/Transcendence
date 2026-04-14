#!/bin/bash

# Master setup script for ELK stack
# Runs all individual setup scripts in the correct order

set -e  # Exit on error

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "================================"
echo "ELK Stack Setup"
echo "================================"
echo ""

# Export environment variables for all subscripts
export ES_HOST=${ES_HOST:-"http://elasticsearch:9200"}
export KIBANA_HOST=${KIBANA_HOST:-"http://kibana:5601"}

# Run setup scripts in order
echo "[1/3] Setting up Elasticsearch..."
echo ""
bash "$SCRIPT_DIR/setup-elasticsearch.sh"
echo ""

echo "[2/3] Setting up Retention policies..."
echo ""
bash "$SCRIPT_DIR/setup-retention.sh"
echo ""

echo "[3/3] Setting up Kibana..."
echo ""
bash "$SCRIPT_DIR/setup-kibana.sh"
echo ""

echo "================================"
echo "ELK Stack setup completed!"
echo "================================"
echo ""
echo "Services are available at:"
echo "  - Elasticsearch: $ES_HOST"
echo "  - Kibana: $KIBANA_HOST"
