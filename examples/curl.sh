#!/usr/bin/env bash
# Funded Startup Tracker — curl examples
# Replace APIFY_TOKEN with your token from https://console.apify.com/account/integrations

URL="https://george-the-developer--funded-startup-tracker.apify.actor"
TOKEN="${APIFY_TOKEN:-your_token_here}"

echo "=== Service info ==="
curl -s "${URL}/" -H "Authorization: Bearer ${TOKEN}"

echo
echo "=== Recent Series A in last 30 days ==="
curl -s "${URL}/recent?days=30&min_amount=1000000&stage=seriesA&limit=20" \
  -H "Authorization: Bearer ${TOKEN}"

echo
echo "=== Single-company enrichment ==="
curl -s "${URL}/enrich?company=stripe.com&days=365" \
  -H "Authorization: Bearer ${TOKEN}"

echo
echo "=== Bulk enrichment ==="
curl -s -X POST "${URL}/enrich/bulk" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"companies": ["stripe.com", "anthropic.com", "elevenlabs.io"]}'
