#!/bin/bash

KIBANA_HOST=${KIBANA_HOST:-"http://kibana:5601"}

# Wait for Kibana to be ready
echo "Waiting for Kibana..."
until curl -s "$KIBANA_HOST/api/status" > /dev/null 2>&1; do
  echo "Kibana not ready, retrying..."
  sleep 5
done

echo "Kibana is ready"

# Create index pattern for logs
echo "Creating Kibana index pattern for logs-*..."
curl -X POST "$KIBANA_HOST/api/index_patterns/index_pattern" \
  -H "Content-Type: application/json" \
  -H "kbn-xsrf: true" \
  -d '{
    "index_pattern": {
      "title": "logs-*",
      "timeFieldName": "@timestamp"
    }
  }' 2>/dev/null

echo ""
echo "Kibana setup complete"
