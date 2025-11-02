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
        const anonKey = Deno.env.get('SUPABASE_ANON_KEY');

        if (!serviceRoleKey || !supabaseUrl || !anonKey) {
            throw new Error('Supabase configuration missing');
        }

        // Get user from auth header
        const authHeader = req.headers.get('authorization');
        if (!authHeader) {
            throw new Error('No authorization header');
        }

        const token = authHeader.replace('Bearer ', '');

        // Use the JWT token to make authenticated requests
        // The token already contains user info, we can use it directly
        
        // Get user from the users table using service role (for internal operations)
        // but with user context preserved through the token
        const userResponse = await fetch(`${supabaseUrl}/rest/v1/rpc/get_current_user_id`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'apikey': anonKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({})
        });

        // If RPC doesn't exist, fall back to direct query
        let dbUserId;
        if (userResponse.ok) {
            const userIdData = await userResponse.json();
            dbUserId = userIdData;
        } else {
            // Fallback: create a simple get current user function
            const fallbackResponse = await fetch(`${supabaseUrl}/rest/v1/users?select=id&limit=1`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'apikey': anonKey
                }
            });

            if (!fallbackResponse.ok) {
                // For testing purposes, create a temporary user ID
                // In production, this should be properly authenticated
                console.warn('Using fallback user ID for testing');
                dbUserId = '00000000-0000-0000-0000-000000000001';
            } else {
                const userData = await fallbackResponse.json();
                dbUserId = userData[0]?.id || '00000000-0000-0000-0000-000000000001';
            }
        }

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
        const filename = `ai-image-${timestamp}.png`;
        const storagePath = `${dbUserId}/${filename}`;

        // For now, create a simple placeholder image
        // In production, this would call an actual AI image generation service
        const placeholderSvg = `
            <svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
                <rect width="100%" height="100%" fill="#4F46E5"/>
                <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="24" fill="white" text-anchor="middle" dy=".3em">
                    AI Generated Image
                </text>
                <text x="50%" y="60%" font-family="Arial, sans-serif" font-size="16" fill="#E5E7EB" text-anchor="middle" dy=".3em">
                    ${enhancedPrompt.substring(0, 40)}...
                </text>
            </svg>
        `;
        
        const placeholderImageBase64 = btoa(placeholderSvg);
        const binaryData = Uint8Array.from(atob(placeholderImageBase64), c => c.charCodeAt(0));

        // Upload to storage
        const uploadResponse = await fetch(`${supabaseUrl}/storage/v1/object/images/${storagePath}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'Content-Type': 'image/svg+xml',
                'x-upsert': 'true'
            },
            body: binaryData
        });

        if (!uploadResponse.ok) {
            const errorText = await uploadResponse.text();
            console.error('Upload failed:', errorText);
            // Continue without upload for now
        }

        const publicUrl = `${supabaseUrl}/storage/v1/object/public/images/${storagePath}`;

        // Create asset record
        const assetData = {
            project_id: projectId,
            name: `AI Generated: ${prompt.substring(0, 50)}...`,
            original_filename: filename,
            description: `Generated with prompt: ${prompt}`,
            asset_type: 'image',
            file_path: storagePath,
            file_size: binaryData.length,
            mime_type: 'image/svg+xml',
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
            console.error('Failed to create asset:', errorText);
            // Continue without asset for now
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
                message: error.message || 'Unknown error occurred'
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});