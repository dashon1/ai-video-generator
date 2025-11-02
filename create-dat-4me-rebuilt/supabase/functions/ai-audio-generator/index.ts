Deno.serve(async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Max-Age': '86400',
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { text, voice = 'alloy', type = 'voiceover', projectId, sceneId } = await req.json();

    if (!text) {
      return new Response(
        JSON.stringify({ error: { message: 'Text is required for audio generation' } }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!openaiApiKey) {
      console.warn('OPENAI_API_KEY not configured - using mock mode');
      
      // Mock response when API key is not configured
      const timestamp = Date.now();
      const filename = `audio-${type}-${timestamp}.mp3`;
      const assetName = `${type.replace('_', ' ')} - ${text.substring(0, 50)}`;

      return new Response(
        JSON.stringify({
          data: {
            success: true,
            message: 'Audio generation initiated (mock mode - configure OPENAI_API_KEY for real TTS)',
            metadata: {
              name: assetName,
              asset_type: 'audio',
              file_path: `assets/${filename}`,
              mime_type: 'audio/mpeg',
              description: text,
              source_type: 'ai_generated',
              source_metadata: {
                voice,
                type,
                text,
                generated_at: new Date().toISOString(),
                mode: 'mock'
              },
              project_id: projectId || null,
              duration: Math.ceil(text.split(' ').length / 2.5)
            }
          }
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Real OpenAI TTS implementation
    console.log('Generating audio with OpenAI TTS...');
    
    // Call OpenAI TTS API
    const ttsResponse = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'tts-1',
        input: text,
        voice: voice,
      }),
    });

    if (!ttsResponse.ok) {
      const error = await ttsResponse.text();
      throw new Error(`OpenAI TTS API error: ${error}`);
    }

    // Get audio buffer
    const audioBuffer = await ttsResponse.arrayBuffer();
    
    // Create filename
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(7);
    const filename = `audio-${type}-${timestamp}-${random}.mp3`;
    const filePath = `audio/${filename}`;

    // Upload to Supabase Storage
    const uploadResponse = await fetch(
      `${supabaseUrl}/storage/v1/object/assets/${filePath}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseServiceKey}`,
          'Content-Type': 'audio/mpeg',
        },
        body: audioBuffer,
      }
    );

    if (!uploadResponse.ok) {
      const error = await uploadResponse.text();
      throw new Error(`Storage upload failed: ${error}`);
    }

    // Calculate approximate duration (rough estimate: ~150 words per minute = 2.5 words per second)
    const wordCount = text.split(/\s+/).length;
    const estimatedDuration = Math.ceil(wordCount / 2.5);

    // Insert into database
    const assetName = `${type.replace('_', ' ')} - ${text.substring(0, 50)}${text.length > 50 ? '...' : ''}`;
    
    const dbResponse = await fetch(
      `${supabaseUrl}/rest/v1/assets`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseServiceKey}`,
          'apikey': supabaseServiceKey,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({
          project_id: projectId || null,
          name: assetName,
          original_filename: filename,
          description: text,
          asset_type: 'audio',
          file_path: `assets/${filePath}`,
          mime_type: 'audio/mpeg',
          duration: estimatedDuration,
          source_type: 'ai_generated',
          source_metadata: {
            voice,
            type,
            text_length: text.length,
            word_count: wordCount,
            generated_at: new Date().toISOString(),
            model: 'tts-1'
          }
        })
      }
    );

    if (!dbResponse.ok) {
      const error = await dbResponse.text();
      console.error('Database insert failed:', error);
      // Continue even if DB insert fails - file is already uploaded
    }

    const dbData = dbResponse.ok ? await dbResponse.json() : null;

    return new Response(
      JSON.stringify({
        data: {
          success: true,
          message: 'Audio generated successfully',
          asset: dbData?.[0] || {
            name: assetName,
            file_path: `assets/${filePath}`,
            asset_type: 'audio',
            duration: estimatedDuration
          },
          audioUrl: `${supabaseUrl}/storage/v1/object/public/assets/${filePath}`
        }
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Audio generation error:', error);
    return new Response(
      JSON.stringify({
        error: {
          code: 'AUDIO_GENERATION_ERROR',
          message: error.message || 'Failed to generate audio'
        }
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
