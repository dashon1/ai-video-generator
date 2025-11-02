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
        const { prompt, imageUrl, duration, projectId, sceneId } = await req.json();

        if (!prompt && !imageUrl) {
            throw new Error('Either prompt or imageUrl is required');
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
        const userRecordResponse = await fetch(`${supabaseUrl}/rest/v1/users?auth_user_id=eq.${userId}`, {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey
            }
        });

        if (!userRecordResponse.ok) {
            throw new Error('Failed to fetch user record');
        }

        const userRecord = await userRecordResponse.json();
        if (!userRecord || userRecord.length === 0) {
            throw new Error('User not found in database');
        }

        const dbUserId = userRecord[0].id;

        // Determine job type
        const jobType = imageUrl ? 'image_to_video' : 'video';

        // Create generation job record
        const jobData = {
            project_id: projectId,
            scene_id: sceneId,
            job_type: jobType,
            status: 'processing',
            prompt: prompt || `Generate video from image`,
            generation_params: {
                imageUrl: imageUrl,
                duration: duration || 5,
                fps: 24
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

        // Generate video
        // In a real implementation, this would call an AI video generation service
        // For now, we'll simulate the process
        
        const timestamp = Date.now();
        const filename = `generated-video-${timestamp}.mp4`;
        const storagePath = `ai-generated-videos/${projectId || 'general'}/${filename}`;

        // Create a minimal MP4 file (placeholder)
        // In production, this would be actual video generation
        const placeholderVideoBase64 = 'AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAAIZnJlZQAAAAhtZGF0AAAA';
        const binaryData = Uint8Array.from(atob(placeholderVideoBase64), c => c.charCodeAt(0));

        // Upload to storage
        const uploadResponse = await fetch(`${supabaseUrl}/storage/v1/object/videos/${storagePath}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'Content-Type': 'video/mp4',
                'x-upsert': 'true'
            },
            body: binaryData
        });

        if (!uploadResponse.ok) {
            const errorText = await uploadResponse.text();
            throw new Error(`Upload failed: ${errorText}`);
        }

        const publicUrl = `${supabaseUrl}/storage/v1/object/public/videos/${storagePath}`;

        // Create asset record
        const assetData = {
            project_id: projectId,
            name: `AI Generated Video: ${prompt?.substring(0, 50) || 'From Image'}`,
            original_filename: filename,
            description: imageUrl ? `Video generated from image` : `Generated with prompt: ${prompt}`,
            asset_type: 'video',
            file_path: storagePath,
            file_size: binaryData.length,
            mime_type: 'video/mp4',
            duration: duration || 5,
            status: 'active',
            source_type: 'ai_generated',
            source_metadata: {
                prompt: prompt,
                imageUrl: imageUrl,
                duration: duration,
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
        await fetch(`${supabaseUrl}/rest/v1/generation_jobs?id=eq.${job.id}`, {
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
        console.error('Video generation error:', error);

        const errorResponse = {
            error: {
                code: 'VIDEO_GENERATION_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});
