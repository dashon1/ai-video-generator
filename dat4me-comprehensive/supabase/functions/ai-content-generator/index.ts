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
        const { type, prompt, style } = await req.json();

        if (!type || !prompt) {
            throw new Error('Type and prompt are required');
        }

        // Get API keys from environment
        const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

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

            // Upload to Supabase Storage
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

            result.result_url = `${supabaseUrl}/storage/v1/object/public/dat4me-assets/${audioPath}`;

        } else if (type === 'video') {
            // Video generation requires external services (not implemented in this demo)
            // Return placeholder for now
            result.status = 'processing';
            result.result_url = null;
        } else {
            // Mock mode for development
            result.status = 'mock';
            result.result_url = 'https://via.placeholder.com/1024x1024?text=' + encodeURIComponent(prompt.substring(0, 30));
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
        }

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
