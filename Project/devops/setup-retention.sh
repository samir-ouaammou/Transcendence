#!/bin/sh
# Log Retention Policy Setup Script
# Run after ELK container starts

ES_HOST="${ES_HOST:-http://localhost:9200}"
KIBANA_HOST="${KIBANA_HOST:-http://localhost:5601}"

# Wait for Elasticsearch
until curl -s "$ES_HOST" > /dev/null; do
  echo "Waiting for Elasticsearch..."
  sleep 5
done

# Create ILM Policy (Index Lifecycle Management)
# - Hot: 7 days (active logs)
# - Delete: after 30 days
curl -X PUT "$ES_HOST/_ilm/policy/logs-policy" -H 'Content-Type: application/json' -d '
{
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
}'

echo ""

# Create Index Template with ILM policy
curl -X PUT "$ES_HOST/_index_template/logs-template" -H 'Content-Type: application/json' -d '
{
  "index_patterns": ["logs-*"],
  "template": {
    "settings": {
      "number_of_shards": 1,
      "number_of_replicas": 0,
      "index.lifecycle.name": "logs-policy",
      "index.lifecycle.rollover_alias": "logs"
    }
  }
}'

echo ""
echo "Log retention policy configured:"
echo "- Rollover: every 7 days or 5GB"
echo "- Delete: after 30 days"

echo ""
echo "Waiting for Kibana to be ready..."
until curl -s "$KIBANA_HOST/api/status" > /dev/null; do
  echo "Waiting for Kibana..."
  sleep 5
done

echo ""
echo "Creating Kibana Data View (logs-*)..."
curl -s -X POST "$KIBANA_HOST/api/data_views/data_view" \
  -H 'kbn-xsrf: true' \
  -H 'Content-Type: application/json' \
  -d '{
    "data_view": {
      "title": "logs-*",
      "name": "Application Logs",
      "id": "logs-view-id",
      "timeFieldName": "@timestamp"
    }
  }' > /dev/null

echo ""
echo "Setup complete! You can now access your logs directly in Kibana without manual configuration."
