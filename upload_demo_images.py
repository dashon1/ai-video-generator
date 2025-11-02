import requests
import os

SUPABASE_URL = "https://kcnczikreywcnyxjsriu.supabase.co"
SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtjbmN6aWtyZXl3Y255eGpzcml1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MjA0MjkwMywiZXhwIjoyMDc3NjE4OTAzfQ.kS8ZYMNt1IxNUMiS9sdN-X4nhrj_bCkkPWSPnHQ1ey8"

images = [
    "ai-awakening-1.png",
    "cyborg-portrait-1.png",
    "digital-consciousness-1.png",
    "neural-consciousness-1.png"
]

for img_name in images:
    local_path = f"/workspace/create-dat-4me/public/ai-content/{img_name}"
    storage_path = f"ai-generated/demo/{img_name}"
    
    print(f"Uploading {img_name}...")
    
    with open(local_path, 'rb') as f:
        file_data = f.read()
    
    url = f"{SUPABASE_URL}/storage/v1/object/images/{storage_path}"
    headers = {
        "apikey": SERVICE_ROLE_KEY,
        "Authorization": f"Bearer {SERVICE_ROLE_KEY}",
        "Content-Type": "image/png",
        "x-upsert": "true"
    }
    
    response = requests.post(url, headers=headers, data=file_data)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.text}")
    print(f"File size uploaded: {len(file_data)} bytes")
    print("---")

print("Upload complete!")
