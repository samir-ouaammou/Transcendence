#!/bin/sh
# Consolidated ELK Stack Setup Script
# Handles all setup for Elasticsearch, Logstash, and Kibana

set -e

ES_HOST="${ES_HOST:-http://elasticsearch:9200}"
KIBANA_HOST="${KIBANA_HOST:-http://kibana:5601}"

echo "================================"
echo "ELK Stack Setup"
echo "================================"
echo ""

# ===== ELASTICSEARCH SETUP =====
echo "[1/3] Setting up Elasticsearch..."
echo ""

# Wait for Elasticsearch to be ready
echo "Waiting for Elasticsearch..."
until curl -s "$ES_HOST" > /dev/null 2>&1; do
  echo "Elasticsearch not ready, retrying..."
  sleep 5
done

echo "✓ Elasticsearch is ready"
echo ""

# Configure single-node setup
echo "Configuring Elasticsearch for single-node setup..."
curl -X PUT "$ES_HOST/_settings" \
  -H "Content-Type: application/json" \
  -d '{
    "index": {
      "number_of_replicas": 0
    }
  }' 2>/dev/null
echo "✓ Single-node configuration applied"
echo ""

# Set cluster settings for single-node
echo "Adjusting cluster settings for single-node setup..."
curl -X PUT "$ES_HOST/_cluster/settings" \
  -H "Content-Type: application/json" \
  -d '{
    "transient": {
      "cluster.max_shards_per_node": 10000,
      "cluster.routing.allocation.disk.threshold_enabled": false
    }
  }' 2>/dev/null
echo "✓ Cluster settings applied"
echo ""

# Create index template for logs
echo "Creating logs index template..."
curl -X PUT "$ES_HOST/_index_template/logs" \
  -H "Content-Type: application/json" \
  -d '{
    "index_patterns": ["logs-*"],
    "template": {
      "settings": {
        "number_of_shards": 1,
        "number_of_replicas": 0
      },
      "mappings": {
        "properties": {
          "message": {"type": "text"},
          "level": {"type": "keyword"},
          "timestamp": {"type": "date"},
          "@timestamp": {"type": "date"}
        }
      }
    }
  }' 2>/dev/null
echo "✓ Index template created"
echo ""

echo "[1/3] Elasticsearch setup complete"
echo ""

# ===== LOG RETENTION SETUP =====
echo "[2/3] Setting up Log Retention..."
echo ""

# Create ILM Policy (Index Lifecycle Management)
echo "Creating ILM policy (7 day rollover, 30 day delete)..."
curl -X PUT "$ES_HOST/_ilm/policy/logs-policy" \
  -H 'Content-Type: application/json' \
  -d '{
    "policy": {
      "phases": {
        "hot": {
          "min_age": "0ms",
          "actions": {
            "rollover": {
              "max_age": "7d",
              "max_size": "5gb"
            }
          }
        },
        "delete": {
          "min_age": "30d",
          "actions": {
            "delete": {}
          }
        }
      }
    }
  }' 2>/dev/null
echo "✓ ILM policy created"
echo ""

# Create Index Template with ILM policy
echo "Applying ILM policy to index template..."
curl -X PUT "$ES_HOST/_index_template/logs-template" \
  -H 'Content-Type: application/json' \
  -d '{
    "index_patterns": ["logs-*"],
    "template": {
      "settings": {
        "number_of_shards": 1,
        "number_of_replicas": 0,
        "index.lifecycle.name": "logs-policy",
        "index.lifecycle.rollover_alias": "logs"
      }
    }
  }' 2>/dev/null
echo "✓ Index template with ILM policy applied"
echo ""

echo "[2/3] Log retention setup complete"
echo ""

# ===== KIBANA SETUP =====
echo "[3/3] Setting up Kibana..."
echo ""

# Wait for Kibana to be ready (with timeout of 5 minutes)
echo "Waiting for Kibana (max 5 minutes)..."
KIBANA_WAIT_COUNTER=0
KIBANA_WAIT_MAX=60  # 60 * 5 seconds = 5 minutes

until curl -s "$KIBANA_HOST/api/status" > /dev/null 2>&1; do
  KIBANA_WAIT_COUNTER=$((KIBANA_WAIT_COUNTER + 1))
  if [ $KIBANA_WAIT_COUNTER -ge $KIBANA_WAIT_MAX ]; then
    echo "⚠ Kibana took too long to start (> 5 minutes)"
    echo "Continuing with setup anyway..."
    break
  fi
  echo "Kibana not ready, retrying... ($KIBANA_WAIT_COUNTER/$KIBANA_WAIT_MAX)"
  sleep 5
done

if [ $KIBANA_WAIT_COUNTER -lt $KIBANA_WAIT_MAX ]; then
  echo "✓ Kibana is ready"
else
  echo "✓ Kibana is starting (may not be fully ready)"
fi
echo ""

# Create index pattern for logs
echo "Creating Kibana index pattern for logs-*..."
RESPONSE=$(curl -s -X POST "$KIBANA_HOST/api/index_patterns/index_pattern" \
  -H "Content-Type: application/json" \
  -H "kbn-xsrf: true" \
  -d '{
    "index_pattern": {
      "title": "logs-*",
      "timeFieldName": "@timestamp"
    }
  }' 2>/dev/null)

if echo "$RESPONSE" | grep -q '"id"'; then
  echo "✓ Index pattern created"
else
  echo "⚠ Index pattern creation may have failed or was already created"
  echo "  Response: $RESPONSE"
fi
echo ""

echo "[3/3] Kibana setup complete"
echo ""

echo "================================"
echo "ELK Stack setup completed!"
echo "================================"
echo ""
echo "Services are available at:"
echo "  - Elasticsearch: $ES_HOST"
echo "  - Kibana: $KIBANA_HOST"
echo ""
echo "Note: Kibana may take several minutes to fully initialize on first start."
echo ""
