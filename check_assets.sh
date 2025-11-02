#!/bin/bash

# Get environment variables
SUPABASE_URL="https://kcnczikreywcnyxjsriu.supabase.co"
SERVICE_ROLE_KEY=$(grep SUPABASE_SERVICE_ROLE_KEY .env 2>/dev/null | cut -d'=' -f2)

if [ -z "$SERVICE_ROLE_KEY" ]; then
  echo "Service role key not found in .env, checking supabase directory..."
  SERVICE_ROLE_KEY=$(grep SUPABASE_SERVICE_ROLE_KEY supabase/.env 2>/dev/null | cut -d'=' -f2)
fi

if [ -z "$SERVICE_ROLE_KEY" ]; then
  echo "ERROR: SUPABASE_SERVICE_ROLE_KEY not found"
  exit 1
fi

echo "Checking assets table..."
curl -s "${SUPABASE_URL}/rest/v1/assets?select=*&limit=10" \
  -H "apikey: ${SERVICE_ROLE_KEY}" \
  -H "Authorization: Bearer ${SERVICE_ROLE_KEY}" | jq '.'

echo ""
echo "Checking storage buckets..."
curl -s "${SUPABASE_URL}/storage/v1/bucket" \
  -H "apikey: ${SERVICE_ROLE_KEY}" \
  -H "Authorization: Bearer ${SERVICE_ROLE_KEY}" | jq '.'

