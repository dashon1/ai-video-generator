#!/bin/bash

SUPABASE_URL="https://kcnczikreywcnyxjsriu.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtjbmN6aWtyZXl3Y255eGpzcml1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MjA0MjkwMywiZXhwIjoyMDc3NjE4OTAzfQ.kS8ZYMNt1IxNUMiS9sdN-X4nhrj_bCkkPWSPnHQ1ey8"

echo "Uploading demo images to Supabase Storage..."

for img in ai-awakening-1.png cyborg-portrait-1.png digital-consciousness-1.png neural-consciousness-1.png; do
    echo "Uploading $img..."
    curl -X POST "${SUPABASE_URL}/storage/v1/object/images/ai-generated/demo/${img}" \
      -H "apikey: ${SUPABASE_SERVICE_ROLE_KEY}" \
      -H "Authorization: Bearer ${SUPABASE_SERVICE_ROLE_KEY}" \
      -H "Content-Type: image/png" \
      -H "x-upsert: true" \
      --data-binary "@/workspace/create-dat-4me/public/ai-content/${img}"
    echo ""
    echo "---"
done

echo "Upload complete!"
