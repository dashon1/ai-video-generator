Deno.serve(async (req) => {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
        'Access-Control-Allow-Credentials': 'false'
    };

    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers: corsHeaders });
    }

    try {
        const { prompt, style, quality, projectId, sceneId } = await req.json();

        if (!prompt) {
            throw new Error('Prompt is required');
        }

        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        // Get user from auth header
        const authHeader = req.headers.get('authorization');
        if (!authHeader) {
            throw new Error('No authorization header');
        }

        const token = authHeader.replace('Bearer ', '');

        // Verify token and get user
        const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'apikey': serviceRoleKey
            }
        });

        if (!userResponse.ok) {
            throw new Error('Invalid token');
        }

        const userData = await userResponse.json();
        const userId = userData.id;

        // Get user ID from public.users table
        const { data: userRecord, error: userError } = await (await fetch(`${supabaseUrl}/rest/v1/users?auth_user_id=eq.${userId}`, {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey
            }
        })).json();

        if (userError || !userRecord || userRecord.length === 0) {
            throw new Error('User not found in database');
        }

        const dbUserId = userRecord[0].id;

        // Create generation job record
        const jobData = {
            project_id: projectId,
            scene_id: sceneId,
            job_type: 'image',
            status: 'processing',
            prompt: prompt,
            generation_params: {
                style: style || 'cinematic',
                quality: quality || 'standard'
            },
            started_at: new Date().toISOString(),
            created_by: dbUserId
        };

        const jobResponse = await fetch(`${supabaseUrl}/rest/v1/generation_jobs`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(jobData)
        });

        if (!jobResponse.ok) {
            const errorText = await jobResponse.text();
            throw new Error(`Failed to create generation job: ${errorText}`);
        }

        const jobs = await jobResponse.json();
        const job = jobs[0];

        // Generate image using the image generation API
        // This would normally call an external AI service
        // For now, we'll use a placeholder response
        
        // Enhanced prompt based on style
        let enhancedPrompt = prompt;
        if (style === 'cinematic') {
            enhancedPrompt = `Cinematic, high quality, professional lighting, ${prompt}`;
        } else if (style === 'artistic') {
            enhancedPrompt = `Artistic, creative, visually striking, ${prompt}`;
        } else if (style === 'realistic') {
            enhancedPrompt = `Photorealistic, detailed, natural lighting, ${prompt}`;
        }

        // Generate a unique filename
        const timestamp = Date.now();
        const filename = `generated-${timestamp}.png`;
        const storagePath = `ai-generated/${projectId || 'general'}/${filename}`;

        // Since we can't actually generate images here, we'll create a placeholder
        // In a real implementation, you would call an AI image generation service
        // and then upload the result to storage
        
        // For demonstration, we'll create a simple colored rectangle as a placeholder
        const placeholderImageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
        const binaryData = Uint8Array.from(atob(placeholderImageBase64), c => c.charCodeAt(0));

        // Upload to storage
        const uploadResponse = await fetch(`${supabaseUrl}/storage/v1/object/images/${storagePath}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'Content-Type': 'image/png',
                'x-upsert': 'true'
            },
            body: binaryData
        });

        if (!uploadResponse.ok) {
            const errorText = await uploadResponse.text();
            throw new Error(`Upload failed: ${errorText}`);
        }

        const publicUrl = `${supabaseUrl}/storage/v1/object/public/images/${storagePath}`;

        // Create asset record
        const assetData = {
            project_id: projectId,
            name: `AI Generated: ${prompt.substring(0, 50)}`,
            original_filename: filename,
            description: `Generated with prompt: ${prompt}`,
            asset_type: 'image',
            file_path: storagePath,
            file_size: binaryData.length,
            mime_type: 'image/png',
            status: 'active',
            source_type: 'ai_generated',
            source_metadata: {
                prompt: enhancedPrompt,
                style: style,
                quality: quality,
                generation_job_id: job.id
            },
            created_by: dbUserId
        };

        const assetResponse = await fetch(`${supabaseUrl}/rest/v1/assets`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(assetData)
        });

        if (!assetResponse.ok) {
            const errorText = await assetResponse.text();
            throw new Error(`Failed to create asset: ${errorText}`);
        }

        const assets = await assetResponse.json();
        const asset = assets[0];

        // Update generation job with results
        const updateJobResponse = await fetch(`${supabaseUrl}/rest/v1/generation_jobs?id=eq.${job.id}`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                status: 'completed',
                result_url: publicUrl,
                asset_id: asset.id,
                completed_at: new Date().toISOString(),
                processing_time_seconds: Math.floor((Date.now() - timestamp) / 1000)
            })
        });

        if (!updateJobResponse.ok) {
            console.error('Failed to update job status');
        }

        return new Response(JSON.stringify({
            data: {
                jobId: job.id,
                assetId: asset.id,
                publicUrl: publicUrl,
                status: 'completed'
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Image generation error:', error);

        const errorResponse = {
            error: {
                code: 'IMAGE_GENERATION_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});
