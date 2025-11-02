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
        const { action, projectId, assetType, limit } = await req.json();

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

        let result;

        if (action === 'get_recent_content') {
            // Fetch recent AI-generated assets
            let url = `${supabaseUrl}/rest/v1/assets?created_by=eq.${dbUserId}&source_type=eq.ai_generated&order=created_at.desc`;
            
            if (assetType) {
                url += `&asset_type=eq.${assetType}`;
            }
            
            if (projectId) {
                url += `&project_id=eq.${projectId}`;
            }
            
            if (limit) {
                url += `&limit=${limit}`;
            } else {
                url += `&limit=20`;
            }

            const assetsResponse = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });

            if (!assetsResponse.ok) {
                throw new Error('Failed to fetch assets');
            }

            const assets = await assetsResponse.json();
            result = assets;

        } else if (action === 'get_generation_status') {
            // Fetch generation jobs status
            let url = `${supabaseUrl}/rest/v1/generation_jobs?created_by=eq.${dbUserId}&order=created_at.desc&limit=10`;
            
            if (projectId) {
                url += `&project_id=eq.${projectId}`;
            }

            const jobsResponse = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });

            if (!jobsResponse.ok) {
                throw new Error('Failed to fetch generation jobs');
            }

            const jobs = await jobsResponse.json();
            result = jobs;

        } else if (action === 'get_project_stats') {
            // Get project statistics
            if (!projectId) {
                throw new Error('Project ID required for stats');
            }

            // Fetch assets count
            const assetsCountResponse = await fetch(
                `${supabaseUrl}/rest/v1/assets?project_id=eq.${projectId}&select=asset_type`,
                {
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey
                    }
                }
            );

            const assets = await assetsCountResponse.json();

            // Count by type
            const stats = {
                total: assets.length,
                images: assets.filter(a => a.asset_type === 'image').length,
                videos: assets.filter(a => a.asset_type === 'video').length,
                audio: assets.filter(a => a.asset_type === 'audio').length
            };

            // Fetch generation jobs stats
            const jobsResponse = await fetch(
                `${supabaseUrl}/rest/v1/generation_jobs?project_id=eq.${projectId}&select=status,job_type`,
                {
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey
                    }
                }
            );

            const jobs = await jobsResponse.json();

            stats.generationJobs = {
                total: jobs.length,
                completed: jobs.filter(j => j.status === 'completed').length,
                processing: jobs.filter(j => j.status === 'processing').length,
                failed: jobs.filter(j => j.status === 'failed').length
            };

            result = stats;

        } else {
            throw new Error('Invalid action');
        }

        return new Response(JSON.stringify({
            data: result
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Content management error:', error);

        const errorResponse = {
            error: {
                code: 'CONTENT_MANAGEMENT_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});
