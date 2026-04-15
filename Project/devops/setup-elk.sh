#!/bin/sh

set -e

ELASTICSEARCH_HOSTS="${ELASTICSEARCH_HOSTS}"
KIBANA_HOST="${KIBANA_HOST}"

until curl -s "$ELASTICSEARCH_HOSTS" > /dev/null 2>&1; do
  sleep 5
done

curl -X PUT "$ELASTICSEARCH_HOSTS/_settings" \
  -H "Content-Type: application/json" \
  -d '{
    "index": {
      "number_of_replicas": 0
    }
  }' 2>/dev/null

curl -X PUT "$ELASTICSEARCH_HOSTS/_cluster/settings" \
  -H "Content-Type: application/json" \
  -d '{
    "transient": {
      "cluster.max_shards_per_node": 10000,
      "cluster.routing.allocation.disk.threshold_enabled": false,
      "action.auto_create_index": ".watches,.triggered_watches,.watcher-history-*,.logstash*,logs-*"
    }
  }' 2>/dev/null

curl -X PUT "$ELASTICSEARCH_HOSTS/_ilm/policy/logs-policy" \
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

curl -X PUT "$ELASTICSEARCH_HOSTS/_index_template/logs" \
  -H 'Content-Type: application/json' \
  -d '{
    "index_patterns": ["logs-*"],
    "priority": 1,
    "template": {
      "settings": {
        "number_of_shards": 1,
        "number_of_replicas": 0,
        "index.lifecycle.name": "logs-policy",
        "index.lifecycle.rollover_alias": "logs"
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

KIBANA_WAIT_COUNTER=0
KIBANA_WAIT_MAX=60

until curl -s "$KIBANA_HOST/api/status" > /dev/null 2>&1; do
  KIBANA_WAIT_COUNTER=$((KIBANA_WAIT_COUNTER + 1))
  if [ $KIBANA_WAIT_COUNTER -ge $KIBANA_WAIT_MAX ]; then
    break
  fi
  sleep 5
done

if [ $KIBANA_WAIT_COUNTER -lt $KIBANA_WAIT_MAX ]; then
  :
else
  :
fi

RESPONSE=$(curl -s -X POST "$KIBANA_HOST/api/data_views/data_view" \
  -H "Content-Type: application/json" \
  -H "kbn-xsrf: true" \
  -d '{
    "data_view": {
      "title": "logs-*",
      "timeFieldName": "@timestamp",
      "name": "Application Logs"
    }
  }' 2>/dev/null)

if echo "$RESPONSE" | grep -q '"id"'; then
  :
else
  :
fi

