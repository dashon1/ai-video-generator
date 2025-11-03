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
        const { prompt, style } = await req.json();

        if (!prompt) {
            throw new Error('Prompt is required');
        }

        // Get environment variables
        const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!openaiApiKey || !supabaseUrl || !serviceRoleKey) {
            throw new Error('Missing required environment variables');
        }

        // Combine style with prompt for better generation
        const fullPrompt = `${style} style: ${prompt}`;

        // Call OpenAI DALL-E API to generate image
        const dalleResponse = await fetch('https://api.openai.com/v1/images/generations', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${openaiApiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'dall-e-3',
                prompt: fullPrompt,
                n: 1,
                size: '1024x1024',
                quality: 'standard',
                response_format: 'url'
            })
        });

        if (!dalleResponse.ok) {
            const errorText = await dalleResponse.text();
            throw new Error(`DALL-E API error: ${errorText}`);
        }

        const dalleData = await dalleResponse.json();
        const imageUrl = dalleData.data[0].url;

        // Download the generated image
        const imageResponse = await fetch(imageUrl);
        if (!imageResponse.ok) {
            throw new Error('Failed to download generated image');
        }

        const imageBlob = await imageResponse.blob();
        const imageBuffer = await imageBlob.arrayBuffer();

        // Generate unique filename
        const timestamp = Date.now();
        const filename = `ai-generated-${timestamp}.png`;
        const storagePath = `ai-images/${filename}`;

        // Upload to Supabase Storage
        const uploadResponse = await fetch(`${supabaseUrl}/storage/v1/object/ai-images/${storagePath}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'Content-Type': 'image/png',
                'x-upsert': 'true'
            },
            body: imageBuffer
        });

        if (!uploadResponse.ok) {
            const errorText = await uploadResponse.text();
            throw new Error(`Upload failed: ${errorText}`);
        }

        // Get public URL
        const publicUrl = `${supabaseUrl}/storage/v1/object/public/ai-images/${storagePath}`;

        return new Response(JSON.stringify({
            data: {
                imageUrl: publicUrl,
                prompt: prompt,
                style: style,
                fullPrompt: fullPrompt
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('AI image generation error:', error);

        const errorResponse = {
            error: {
                code: 'AI_IMAGE_GENERATION_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});