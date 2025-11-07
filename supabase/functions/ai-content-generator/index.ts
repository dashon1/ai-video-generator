Deno.serve(async (req) => {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
        'Access-Control-Max-Age': '86400',
        'Access-Control-Allow-Credentials': 'false'
    };

    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers: corsHeaders });
    }

    try {
        const requestBody = await req.json();
        const { 
            type, 
            prompt, 
            style, 
            openaiApiKey: providedApiKey,
            provider = 'auto',
            videoDuration = 8,
            videoQuality = 'medium',
            videoResolution = '1080p',
            kieAiApiKey,
            falAiApiKey,
            runwayApiKey,
            googleVeoApiKey,
            openaiSoraApiKey
        } = requestBody;
        
        console.log('AI Generation Request:', { 
            type, 
            prompt, 
            style, 
            hasProvidedApiKey: !!providedApiKey,
            videoProvider: provider
        });

        if (!type || !prompt) {
            throw new Error('Type and prompt are required');
        }

        // Get API keys from environment or request parameters
        const openaiApiKey = providedApiKey || Deno.env.get('OPENAI_API_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        console.log('API Key check:', { 
            providedApiKey: !!providedApiKey,
            envApiKey: !!Deno.env.get('OPENAI_API_KEY'),
            finalOpenAIKey: !!openaiApiKey, 
            hasSupabase: !!supabaseUrl, 
            hasServiceKey: !!serviceRoleKey 
        });

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        let result = {
            type,
            prompt,
            status: 'completed',
            result_url: null,
            created_at: new Date().toISOString()
        };

        // Generate content based on type
        console.log(`Generating ${type} content with prompt: "${prompt}"`);
        
        if (type === 'image' && openaiApiKey) {
            // Use DALL-E 3 for image generation
            const imageResponse = await fetch('https://api.openai.com/v1/images/generations', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${openaiApiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'dall-e-3',
                    prompt: prompt,
                    n: 1,
                    size: '1024x1024',
                    quality: style === 'high' ? 'hd' : 'standard'
                })
            });

            if (!imageResponse.ok) {
                const error = await imageResponse.json();
                throw new Error(`Image generation failed: ${error.error?.message || 'Unknown error'}`);
            }

            const imageData = await imageResponse.json();
            result.result_url = imageData.data[0].url;
            console.log('Image generated successfully:', result.result_url);

        } else if (type === 'audio' && openaiApiKey) {
            // Use OpenAI TTS for audio generation
            const audioResponse = await fetch('https://api.openai.com/v1/audio/speech', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${openaiApiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'tts-1',
                    input: prompt,
                    voice: 'alloy'
                })
            });

            if (!audioResponse.ok) {
                throw new Error('Audio generation failed');
            }

            // Get audio as blob and convert to base64
            const audioBlob = await audioResponse.arrayBuffer();
            const timestamp = Date.now();
            const audioPath = `audio/${timestamp}-generated.mp3`;

            // Upload to Supabase Storage using proper API
            const uploadResponse = await fetch(
                `${supabaseUrl}/storage/v1/object/dat4me-assets/${audioPath}`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'Content-Type': 'audio/mpeg',
                        'x-upsert': 'true'
                    },
                    body: audioBlob
                }
            );

            if (!uploadResponse.ok) {
                const errorText = await uploadResponse.text();
                throw new Error(`Audio upload failed: ${errorText}`);
            }

            // Get public URL using proper Supabase method
            const publicUrlResponse = await fetch(
                `${supabaseUrl}/storage/v1/object/public/dat4me-assets/${audioPath}`,
                {
                    method: 'HEAD',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`
                    }
                }
            );

            // Use the constructed public URL
            result.result_url = `${supabaseUrl}/storage/v1/object/public/dat4me-assets/${audioPath}`;
            console.log('Audio generated and uploaded:', result.result_url);

        } else if (type === 'video') {
            // Multi-provider video generation
            console.log('🎬 Starting video generation with multi-provider support');
            
            // Get provider API keys from request parameters
            const providerKeys = {
                'kie-ai': kieAiApiKey || Deno.env.get('KIE_AI_API_KEY'),
                'fal-ai': falAiApiKey || Deno.env.get('FAL_AI_API_KEY'),
                'runway': runwayApiKey || Deno.env.get('RUNWAY_API_KEY'),
                'google-veo': googleVeoApiKey || Deno.env.get('GOOGLE_VEO_API_KEY'),
                'openai-sora': openaiSoraApiKey || Deno.env.get('OPENAI_SORA_API_KEY')
            };
            
            console.log('Provider availability check:', {
                'kie-ai': !!providerKeys['kie-ai'],
                'fal-ai': !!providerKeys['fal-ai'],
                'runway': !!providerKeys['runway'],
                'google-veo': !!providerKeys['google-veo'],
                'openai-sora': !!providerKeys['openai-sora'],
                requestedProvider: provider || 'auto'
            });
            
            try {
                const videoResult = await generateVideo({
                    type: 'video',
                    prompt,
                    style,
                    provider,
                    videoDuration,
                    videoQuality,
                    videoResolution,
                    providerKeys
                });
                
                result = { ...result, ...videoResult };
                console.log('✅ Video generation successful:', result);
                
            } catch (videoError) {
                console.error('❌ Video generation failed:', videoError);
                
                // Fallback to mock mode if all providers fail
                console.log('🔄 Falling back to mock video generation');
                result.status = 'mock';
                const mockText = prompt.substring(0, 30) || 'Video Content';
                const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">
                  <defs>
                    <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
                      <stop offset="0%" stop-color="#4f46e5"/>
                      <stop offset="100%" stop-color="#9333ea"/>
                    </linearGradient>
                    <filter id="f">
                      <feGaussianBlur stdDeviation="4" />
                    </filter>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#g)"/>
                  <circle cx="200" cy="360" r="100" fill="rgba(255,255,255,0.2)" filter="url(#f)"/>
                  <circle cx="400" cy="360" r="80" fill="rgba(255,255,255,0.15)" filter="url(#f)"/>
                  <circle cx="600" cy="360" r="60" fill="rgba(255,255,255,0.1)" filter="url(#f)"/>
                  <text x="50%" y="50%" font-family="system-ui,Segoe UI,Roboto" font-size="48"
                    fill="white" text-anchor="middle" dominant-baseline="middle">${mockText}</text>
                </svg>`;
                result.result_url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
            }
        } else {
            // Mock mode for development - use data URI instead of problematic placeholder
            console.log('Using mock mode (no API key available)');
            result.status = 'mock';
            const mockText = prompt.substring(0, 30) || 'Generated content';
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">
              <defs>
                <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0%" stop-color="#4f46e5"/>
                  <stop offset="100%" stop-color="#9333ea"/>
                </linearGradient>
              </defs>
              <rect width="100%" height="100%" fill="url(#g)"/>
              <text x="50%" y="50%" font-family="system-ui,Segoe UI,Roboto" font-size="64"
                fill="white" text-anchor="middle" dominant-baseline="middle">${mockText}</text>
            </svg>`;
            result.result_url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        }

        // Save generation to database
        const insertResponse = await fetch(`${supabaseUrl}/rest/v1/ai_generations`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify({
                type,
                prompt,
                result_url: result.result_url,
                status: result.status
            })
        });

        if (!insertResponse.ok) {
            const errorText = await insertResponse.text();
            console.error('Database insert failed:', errorText);
            // Continue anyway, generation was successful
        } else {
            console.log('Generation logged to database successfully');
        }

        console.log('Generation completed:', result);
        
        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('AI generation error:', error);

        const errorResponse = {
            error: {
                code: 'AI_GENERATION_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

// Multi-provider video generation function
async function generateVideo(params) {
    const { 
        type, 
        prompt, 
        style, 
        provider = 'auto', 
        videoDuration = 8, 
        videoQuality = 'medium',
        videoResolution = '1080p',
        providerKeys 
    } = params;
    
    const providers = [
        { name: 'kie-ai', func: generateKieAiVideo, key: providerKeys['kie-ai'] },
        { name: 'fal-ai', func: generateFalAiVideo, key: providerKeys['fal-ai'] },
        { name: 'runway', func: generateRunwayVideo, key: providerKeys['runway'] },
        { name: 'google-veo', func: generateGoogleVeoVideo, key: providerKeys['google-veo'] },
        // { name: 'openai-sora', func: generateOpenAiSoraVideo, key: providerKeys['openai-sora'] } // Coming Q2 2026
    ];
    
    // If specific provider requested, try that first
    if (provider !== 'auto') {
        const specificProvider = providers.find(p => p.name === provider);
        if (specificProvider?.key) {
            console.log(`🎯 Using specific provider: ${provider}`);
            return await specificProvider.func(prompt, style, videoDuration, videoQuality, videoResolution);
        } else {
            console.log(`⚠️ Requested provider ${provider} not available, falling back to auto`);
        }
    }
    
    // Auto mode: try providers in order of preference
    for (const p of providers) {
        if (p.key) {
            console.log(`🔄 Trying provider: ${p.name}`);
            try {
                const result = await p.func(prompt, style, videoDuration, videoQuality, videoResolution);
                console.log(`✅ Provider ${p.name} succeeded`);
                return result;
            } catch (error) {
                console.log(`❌ Provider ${p.name} failed: ${error.message}`);
                continue;
            }
        }
    }
    
    throw new Error('No video generation providers available with valid API keys');
}

// Kie.ai video generation
async function generateKieAiVideo(prompt, style, duration, quality, resolution) {
    const apiKey = Deno.env.get('KIE_AI_API_KEY');
    if (!apiKey) throw new Error('Kie.ai API key not found');
    
    const model = quality === 'high' ? 'veo-3-quality' : 'veo-3-fast';
    const url = 'https://api.kie.ai/v1/video/generations';
    
    const payload = {
        model: model,
        prompt: prompt,
        duration: duration,
        resolution: resolution,
        aspect_ratio: '16:9'
    };
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Kie.ai API failed: ${error}`);
    }
    
    const data = await response.json();
    
    // Wait for completion
    let result = await waitForKieAiResult(data.id, apiKey);
    
    return {
        type: 'video',
        prompt: prompt,
        status: 'completed',
        result_url: result.video_url,
        provider: 'kie-ai'
    };
}

// Fal.AI video generation
async function generateFalAiVideo(prompt, style, duration, quality, resolution) {
    const apiKey = Deno.env.get('FAL_AI_API_KEY');
    if (!apiKey) throw new Error('Fal.AI API key not found');
    
    const model = quality === 'high' ? 'fal-ai/veo3' : 'fal-ai/hunyuan';
    const url = 'https://queue.fal.run/fal-ai/veo';
    
    const payload = {
        prompt: prompt,
        model: model,
        video_size: resolution === '1080p' ? '1920x1080' : '1280x720',
        num_frames: duration === 8 ? 121 : 61
    };
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Key ${apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Fal.AI API failed: ${error}`);
    }
    
    const data = await response.json();
    
    // Wait for completion
    let result = await waitForFalAiResult(data.request_id, apiKey);
    
    return {
        type: 'video',
        prompt: prompt,
        status: 'completed',
        result_url: result.video.url,
        provider: 'fal-ai'
    };
}

// RunwayML video generation
async function generateRunwayVideo(prompt, style, duration, quality, resolution) {
    const apiKey = Deno.env.get('RUNWAY_API_KEY');
    if (!apiKey) throw new Error('RunwayML API key not found');
    
    const model = quality === 'high' ? 'gen4_turbo_hd' : 'gen4_turbo';
    const url = 'https://api.runwayml.com/v1/video/generations';
    
    const payload = {
        model: model,
        prompt: prompt,
        duration: duration === 8 ? 8 : 4,
        ratio: '16:9',
        resolution: resolution
    };
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
        const error = await response.text();
        throw new Error(`RunwayML API failed: ${error}`);
    }
    
    const data = await response.json();
    
    // Wait for completion
    let result = await waitForRunwayResult(data.id, apiKey);
    
    // Download and upload to Supabase storage
    const videoBlob = await downloadVideo(result.url);
    const videoPath = `video/${Date.now()}-runway-generated.mp4`;
    
    const uploadResponse = await uploadToSupabase(videoBlob, videoPath, 'video/mp4');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    return {
        type: 'video',
        prompt: prompt,
        status: 'completed',
        result_url: `${supabaseUrl}/storage/v1/object/public/dat4me-assets/${videoPath}`,
        provider: 'runway'
    };
}

// Google Veo video generation
async function generateGoogleVeoVideo(prompt, style, duration, quality, resolution) {
    const apiKey = Deno.env.get('GOOGLE_VEO_API_KEY');
    if (!apiKey) throw new Error('Google Veo API key not found');
    
    const url = `https://generativelanguage.googleapis.com/v1beta/models/veo-3:generateVideo?key=${apiKey}`;
    
    const payload = {
        prompt: prompt,
        videoOptions: {
            duration: duration,
            resolution: resolution,
            quality: quality
        }
    };
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Google Veo API failed: ${error}`);
    }
    
    const data = await response.json();
    
    // Download and upload to Supabase storage
    const videoBlob = await downloadVideo(data.videoUrl);
    const videoPath = `video/${Date.now()}-veo-generated.mp4`;
    
    await uploadToSupabase(videoBlob, videoPath, 'video/mp4');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    
    return {
        type: 'video',
        prompt: prompt,
        status: 'completed',
        result_url: `${supabaseUrl}/storage/v1/object/public/dat4me-assets/${videoPath}`,
        provider: 'google-veo'
    };
}

// Helper functions
async function waitForKieAiResult(id, apiKey) {
    const url = `https://api.kie.ai/v1/video/generations/${id}`;
    
    for (let i = 0; i < 60; i++) { // 60 attempts (2 minutes)
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${apiKey}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            if (data.status === 'completed') {
                return data;
            } else if (data.status === 'failed') {
                throw new Error(data.error || 'Kie.ai generation failed');
            }
        }
        
        await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    throw new Error('Kie.ai generation timeout');
}

async function waitForFalAiResult(requestId, apiKey) {
    const url = `https://queue.fal.run/fal-ai/veo/requests/${requestId}`;
    
    for (let i = 0; i < 60; i++) { // 60 attempts
        const response = await fetch(url, {
            headers: { 'Authorization': `Key ${apiKey}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            if (data.status === 'IN_PROGRESS') {
                await new Promise(resolve => setTimeout(resolve, 2000));
            } else if (data.status === 'COMPLETED') {
                return data;
            } else {
                throw new Error('Fal.AI generation failed');
            }
        } else {
            throw new Error('Failed to check Fal.AI status');
        }
    }
    
    throw new Error('Fal.AI generation timeout');
}

async function waitForRunwayResult(id, apiKey) {
    const url = `https://api.runwayml.com/v1/video/generations/${id}`;
    
    for (let i = 0; i < 60; i++) { // 60 attempts
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${apiKey}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            if (data.status === 'completed') {
                return data;
            } else if (data.status === 'failed') {
                throw new Error(data.error || 'RunwayML generation failed');
            }
        }
        
        await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    throw new Error('RunwayML generation timeout');
}

async function downloadVideo(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Failed to download video');
    }
    return await response.arrayBuffer();
}

async function uploadToSupabase(videoBlob, path, contentType) {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    const response = await fetch(
        `${supabaseUrl}/storage/v1/object/dat4me-assets/${path}`,
        {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'Content-Type': contentType,
                'x-upsert': 'true'
            },
            body: videoBlob
        }
    );
    
    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Video upload failed: ${error}`);
    }
    
    return response;
}
