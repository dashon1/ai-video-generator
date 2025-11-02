#!/usr/bin/env python3
import subprocess
import json
import requests
import os
from datetime import datetime

# Supabase configuration
SUPABASE_URL = "https://kcnczikreywcnyxjsriu.supabase.co"
SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtjbmN6aWtyZXl3Y255eGpzcml1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIwNDI5MDMsImV4cCI6MjA3NzYxODkwM30.6tPT7_9C3OeuQ5c-46zczhaLg3rzZq3lnNPayb_B0Fo"
SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtjbmN6aWtyZXl3Y255eGpzcml1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MjA0MjkwMywiZXhwIjoyMDc3NjE4OTAzfQ.kS8ZYMNt1IxNUMiS9sdN-X4nhrj_bCkkPWSPnHQ1ey8"

def upload_image_to_storage(image_path, storage_path):
    """Upload image to Supabase storage"""
    try:
        url = f"{SUPABASE_URL}/storage/v1/object/images/{storage_path}"
        
        with open(image_path, 'rb') as f:
            files = {'file': f}
            headers = {
                'Authorization': f'Bearer {SUPABASE_SERVICE_KEY}',
                'Content-Type': 'image/png'
            }
            
            response = requests.post(url, headers=headers, files=files)
            
        if response.status_code in [200, 201]:
            print(f"✅ Uploaded {image_path} to images/{storage_path}")
            return True
        else:
            print(f"❌ Failed to upload {image_path}: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Error uploading {image_path}: {str(e)}")
        return False

def create_asset_record(name, file_path, asset_type='image'):
    """Create asset record in database"""
    try:
        url = f"{SUPABASE_URL}/rest/v1/assets"
        headers = {
            'Authorization': f'Bearer {SUPABASE_SERVICE_KEY}',
            'apikey': SUPABASE_SERVICE_KEY,
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal'
        }
        
        # Parse creation date - use today's date for demo
        created_date = "2025-11-02"
        
        payload = {
            "name": name,
            "description": f"AI Generated: {name}",
            "asset_type": asset_type,
            "file_path": file_path,
            "original_filename": f"{name.lower().replace(' ', '_')}.png",
            "file_size": 1024 * 1024 * 2,  # 2MB estimate
            "created_at": f"{created_date}T10:00:00.000Z",
            "user_id": "00000000-0000-0000-0000-000000000000"
        }
        
        response = requests.post(url, headers=headers, json=payload)
        
        if response.status_code in [200, 201]:
            print(f"✅ Created asset record: {name}")
            return True
        else:
            print(f"❌ Failed to create asset record for {name}: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Error creating asset record for {name}: {str(e)}")
        return False

def main():
    """Upload demo images and create database records"""
    
    # Demo images to upload
    demo_images = [
        {
            "local_path": "/workspace/create-dat-4me/public/ai-content/ai-awakening-1.png",
            "storage_path": "ai-generated/ai-awakening-1.png",
            "name": "AI robot awakening in a futuristic lab",
            "display_name": "AI Awakening - Robot Vision"
        },
        {
            "local_path": "/workspace/create-dat-4me/public/ai-content/neural-consciousness-1.png", 
            "storage_path": "ai-generated/neural-consciousness-1.png",
            "name": "Neural network visualization",
            "display_name": "Neural Consciousness - Data View"
        },
        {
            "local_path": "/workspace/create-dat-4me/public/ai-content/digital-consciousness-1.png",
            "storage_path": "ai-generated/digital-consciousness-1.png", 
            "name": "Digital consciousness emerging",
            "display_name": "Digital Consciousness - AI Mind"
        },
        {
            "local_path": "/workspace/create-dat-4me/public/ai-content/cyborg-portrait-1.png",
            "storage_path": "ai-generated/cyborg-portrait-1.png",
            "name": "Cyborg character portrait",
            "display_name": "Cyborg Portrait - Human Interface"
        }
    ]
    
    print("🚀 Starting demo assets setup...")
    
    # Upload images and create database records
    for img in demo_images:
        print(f"\n📁 Processing: {img['display_name']}")
        
        # Check if local file exists
        if not os.path.exists(img['local_path']):
            print(f"❌ Local file not found: {img['local_path']}")
            continue
            
        # Upload to storage
        if upload_image_to_storage(img['local_path'], img['storage_path']):
            # Create database record
            create_asset_record(img['display_name'], img['storage_path'])
        else:
            print(f"⚠️  Skipping database record creation due to upload failure")
    
    print("\n✨ Demo assets setup complete!")

if __name__ == "__main__":
    main()