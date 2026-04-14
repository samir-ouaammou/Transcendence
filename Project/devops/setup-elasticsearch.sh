#!/bin/bash

ES_HOST=${ES_HOST:-"http://elasticsearch:9200"}

# Wait for Elasticsearch to be ready
echo "Waiting for Elasticsearch..."
until curl -s "$ES_HOST" > /dev/null 2>&1; do
  echo "Elasticsearch not ready, retrying..."
  sleep 5
done

echo "Elasticsearch is ready"

# Update cluster settings for single-node
echo "Configuring Elasticsearch for single-node setup..."
curl -X PUT "$ES_HOST/_settings" \
  -H "Content-Type: application/json" \
  -d '{
    "index": {
      "number_of_replicas": 0
    }
  }'

# Create index template for logs with 0 replicas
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
  }'

echo "Elasticsearch setup complete"
