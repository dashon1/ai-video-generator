# RunwayML Video Generation API: Comprehensive Technical and Commercial Analysis

## Executive Summary

Runway provides a production-grade API for generative video, images, and audio that is accessible to teams building creative automation and content generation features. The API exposes modern model families including Gen‑4 Turbo and Gen‑4 Aleph for video, Gen‑4 Image for images, and ElevenLabs-powered endpoints for text-to-speech (TTS), voice dubbing, speech-to-speech, and sound effects. Integrations authenticate with a bearer API secret, specify a pinned API version via header, and create tasks that are polled via a task resource. Concurrency and daily generation limits are enforced per model at the organization level and scale with purchase-based tiers; pricing is credit-based at a transparent USD $0.01 per credit with model-specific consumption rates. Together, these characteristics make the API a practical building block for applications that need reliable, controllable media generation at scale.[^1][^3][^5][^6]

A few operational realities are central to designing a robust integration. First, requests are queued when model concurrency is reached; tasks may be marked as throttled and should be treated as pending work rather than failed jobs. Second, the API enforces daily generation limits per model with a rolling 24-hour window; exceeding these returns HTTP 429. Third, the API does not enforce a requests-per-minute limit; the service buffers and processes jobs in order, so clients generally do not need to implement client-side rate limiting. Finally, usage tiers are purchase- and time-gated, with autobilling to maintain continuity, and can be raised through exception requests for sustained or bursty workloads.[^5][^18][^19]

To ground these points, Table 1 summarizes the core API capabilities and cost landscape that matter to engineering leaders and product teams.

To illustrate the breadth and cost profile of the API at a glance, the following table consolidates the primary modalities, models, and pricing units.

Table 1. API capabilities at a glance

| Modality | Core models | Primary inputs | Primary outputs | Pricing unit |
|---|---|---|---|---|
| Video generation | gen4_turbo (image→video), gen4_aleph (video→video), veo3/veo3.1/veo3.1_fast (text/image→video), act_two (character performance) | Image, video, text prompts; performance video for act_two | Video | Credits per second (varies by model) |
| Image generation | gen4_image, gen4_image_turbo, gemini_2.5_flash | Text; optional reference images | Image | gen4_image: 5 credits/720p, 8 credits/1080p; gen4_image_turbo: 2 credits per image; gemini_2.5_flash: 5 credits per image |
| Audio generation | TTS, sound effects, voice dubbing, voice isolation, speech-to-speech | Text; audio; optional video for speech-to-speech | Audio | TTS: 1 credit/50 chars; sound effects: 1 credit/6 sec; dubbing/STS: 1 credit/2 sec output; isolation: 1 credit/6 sec |

Source: Runway API docs and pricing guides.[^1][^3][^6][^7]

The remainder of this report details authentication, endpoints, request parameters, error handling, rate limits and tiers, pricing math, SDK usage, moderation, security, and implementation patterns. Where the official documentation leaves ambiguity—such as media container specifications, retention details, and webhook availability—we call out the gaps and recommend pragmatic mitigations.

## API Overview, Availability, and Access

Runway positions its API as a straightforward way to embed state-of-the-art generative models into applications. The developer portal is the starting point for access, billing, and usage management, and the documentation hub aggregates the API reference, getting started guides, pricing, and error references.[^1][^2][^16]

A few prerequisites are material before integration:

- Account creation and an organization: the API bills and enforces limits per organization, so decide early how you will partition teams and workloads.
- API secrets: the bearer token must be stored securely and rotated periodically; the production launch checklist prescribes secrets management and monitoring practices as part of go-live readiness.[^2][^18]
- Version pinning: all calls must include X‑Runway‑Version set to a specific date (e.g., 2024‑11‑06). This requires a deliberate versioning strategy and change control as the API evolves.[^3][^17]
- Branding: if you make Runway capabilities available to end users, you must display “Powered by Runway” prominently and link to the Runway website where applicable.[^1]

The official Gen‑2 research page provides context for the evolution of Runway’s video generation capabilities; while it is not an API specification, it helps frame product decisions about model selection and expected output styles.[^26]

## Authentication and Security Best Practices

Runway authenticates with a bearer token supplied in the Authorization header. The getting started guide illustrates using an environment variable (e.g., RUNWAYML_API_SECRET) and shows the header form: Authorization: Bearer $RUNWAYML_API_SECRET. The SDKs abstract much of this, but the same security principles apply whether you use HTTP directly or through an SDK.[^4][^11][^12]

Security posture and operational discipline are crucial. The production launch checklist emphasizes three areas:[^18]

- Key storage and rotation: store secrets in a dedicated secrets manager (e.g., cloud-native services or HashiCorp Vault), scope environment variables through your hosting provider, and rotate keys on a cadence and on demand.
- Least privilege and isolation: segregate staging and production keys and organizations; avoid embedding end-user credentials in client-side code.
- Monitoring: track error rates, throttled tasks, request counts, and spend. These are your early warning indicators for integration drift and cost anomalies.

To make these requirements concrete, Table 2 summarizes an operational checklist with recommended tools.

Table 2. Security and secrets management checklist

| Area | What to do | Recommended tools | Why it matters |
|---|---|---|---|
| Secret storage | Store API keys in a centralized secrets manager | AWS Secrets Manager, GCP Secret Manager, Azure Key Vault, HashiCorp Vault | Prevents accidental exposure; enables audit and rotation |
| Environment isolation | Separate staging and prod secrets and orgs | Render, Heroku, or equivalent env variable tooling | Reduces blast radius and misbilling |
| Rotation | Rotate keys periodically and on incident | Managed rotation features or runbooks | Limits exposure window |
| Monitoring | Track errors, throttling, spend | Application monitoring + API usage dashboards | Proactive issue detection and cost control |
| Access control | Enforce least-privilege access | IAM, repo protections, reviewer gates | Minimizes insider risk |

Source: Runway production launch checklist and vendor documentation.[^18][^19][^20][^21][^22][^23][^24][^25]

## Available Models and Capabilities

Runway’s API spans video, image, and audio generation, with model families optimized for speed, quality, or specialized control. The “Available AI Models” and API reference documentation provide authoritative parameter sets and credit costs.[^3][^7]

Video models:

- gen4_turbo (image→video): turn a still image into a short video, guided by a text prompt and aspect ratio; optimized for speed and cost efficiency.
- gen4_aleph (video→video): transform or restyle an input video with text guidance and optional references; higher credit rate reflects heavier compute.
- veo3/veo3.1/veo3.1_fast (text/image→video): generate videos directly from prompts or images; veo3.1_fast offers lower cost per second for time-sensitive use cases.
- act_two (character performance): drive facial expressions and body movements on a character from a reference performance video.

Image models:

- gen4_image (text+references→image): supports ratio presets up to 1080p; uses credit tiers by output resolution.
- gen4_image_turbo (text+references→image): flat 2 credits per image regardless of resolution; requires at least one reference image.
- gemini_2.5_flash (text+references→image): an alternative image model priced per image.

Audio models:

- TTS (eleven_multilingual_v2): generate speech from text using a runway-preset voice, priced per 50 characters.
- Sound effects (eleven_text_to_sound_v2): generate effects from text, priced per 6 seconds.
- Voice dubbing (eleven_voice_dubbing): dub audio to a target language; priced per 2 seconds of output audio.
- Voice isolation (eleven_voice_isolation): isolate speech from background audio; priced per 6 seconds of input audio.
- Speech-to-speech (eleven_multilingual_sts_v2): transfer speech to a new voice; priced per 2 seconds of output.

To compare options, Table 3 consolidates inputs, outputs, and costs.

Table 3. Model capability matrix

| Model | Task | Input | Output | Credit cost (pricing unit) |
|---|---|---|---|---|
| gen4_turbo | Image→Video | Image + text prompt | Video | 5 credits/sec |
| gen4_aleph | Video→Video | Video (+ text, optional refs) | Video | 15 credits/sec |
| veo3 | Text/Image→Video | Text or image | Video | 40 credits/sec |
| veo3.1 | Text/Image→Video | Text or image | Video | 40 credits/sec |
| veo3.1_fast | Text/Image→Video | Text or image | Video | 20 credits/sec |
| act_two | Character performance | Image or video of character + performance video | Video | 5 credits/sec |
| upscale_v1 | Video upscaling | Video | Video (4×, up to 4096px) | 2 credits/sec |
| gen4_image | Text/Image→Image | Text + optional refs | Image | 5 credits/720p; 8 credits/1080p |
| gen4_image_turbo | Text+Image→Image | Text + ≥1 refs | Image | 2 credits per image |
| gemini_2.5_flash | Text/Image→Image | Text + optional refs | Image | 5 credits per image |
| eleven_multilingual_v2 | TTS | Text (+ preset voice) | Audio | 1 credit/50 chars |
| eleven_text_to_sound_v2 | Sound effects | Text | Audio | 1 credit/6 sec |
| eleven_voice_dubbing | Dubbing | Audio + target language | Audio | 1 credit/2 sec output |
| eleven_voice_isolation | Voice isolation | Audio | Audio | 1 credit/6 sec input |
| eleven_multilingual_sts_v2 | Speech-to-speech | Audio or video + voice | Audio | 1 credit/2 sec output |

Sources: Runway models and pricing documentation.[^3][^6][^7]

## Endpoints and HTTP API

Runway’s API is RESTful, versioned via the X‑Runway‑Version header, and organized around task creation and polling. The request-response cycle is consistent: submit a generation task, receive a task id, poll the task resource until completion, and then fetch or otherwise process the output. The pinned date-based version (for example, 2024‑11‑06) is required on all calls and should be managed as part of your release process.[^3][^17]

Core endpoints include:

- POST /v1/image_to_video — create a video from an image, guided by a prompt and ratio.
- POST /v1/text_to_video — create a video from a text prompt.
- POST /v1/video_to_video — transform a video with gen4_aleph.
- POST /v1/video_upscale — upscale a video 4×, capped at 4096px per side.
- POST /v1/character_performance — control a character’s performance (act_two).
- POST /v1/text_to_image — generate an image from text and optional references.
- POST /v1/sound_effect — generate sound effects from text.
- POST /v1/text_to_speech — generate speech from text.
- POST /v1/voice_dubbing — dub audio to a target language.
- POST /v1/voice_isolation — isolate the voice in audio.
- POST /v1/speech_to_speech — convert speech to a new voice.
- GET /v1/tasks/{id} — poll task status and details.
- DELETE /v1/tasks/{id} — cancel running/pending/throttled tasks or delete completed ones and their outputs.
- GET /v1/organization — fetch organization usage tier and credit balance.

Table 4 maps the endpoints, required headers, and key request fields.

Table 4. Endpoint map (selected)

| Endpoint | Method | Purpose | Required headers | Key request fields |
|---|---|---|---|---|
| /v1/image_to_video | POST | Generate video from image | Authorization: Bearer; X‑Runway‑Version | model, promptImage (URL or data URI), ratio, promptText (optional), duration (2–10s), seed (optional), contentModeration (optional) |
| /v1/text_to_video | POST | Generate video from text | Authorization: Bearer; X‑Runway‑Version | model (veo3/veo3.1/veo3.1_fast), promptText, ratio, duration (4/6/8s) |
| /v1/video_to_video | POST | Transform video | Authorization: Bearer; X‑Runway‑Version | model=gen4_aleph, videoUri, promptText, ratio, seed, references (optional), contentModeration |
| /v1/video_upscale | POST | Upscale video 4× | Authorization: Bearer; X‑Runway‑Version | model=upscale_v1, videoUri |
| /v1/character_performance | POST | Control character | Authorization: Bearer; X‑Runway‑Version | model=act_two, character (image or video), reference (video 3–30s), ratio (optional), bodyControl, expressionIntensity, seed, contentModeration |
| /v1/text_to_image | POST | Generate image | Authorization: Bearer; X‑Runway‑Version | model, ratio, promptText, referenceImages (up to 3), seed, contentModeration |
| /v1/sound_effect | POST | Sound effects | Authorization: Bearer; X‑Runway‑Version | model=eleven_text_to_sound_v2, promptText, duration, loop |
| /v1/text_to_speech | POST | Text-to-speech | Authorization: Bearer; X‑Runway‑Version | model=eleven_multilingual_v2, promptText, voice (runway-preset presetId) |
| /v1/voice_dubbing | POST | Dub audio | Authorization: Bearer; X‑Runway‑Version | model=eleven_voice_dubbing, audioUri, targetLang, disableVoiceCloning, dropBackgroundAudio, numSpeakers |
| /v1/voice_isolation | POST | Isolate voice | Authorization: Bearer; X‑Runway‑Version | model=eleven_voice_isolation, audioUri |
| /v1/speech_to_speech | POST | Speech-to-speech | Authorization: Bearer; X‑Runway‑Version | model=eleven_multilingual_sts_v2, media (audio or video), voice (runway-preset), removeBackgroundNoise |
| /v1/tasks/{id} | GET | Poll task | Authorization: Bearer; X‑Runway‑Version | path id |
| /v1/tasks/{id} | DELETE | Cancel/delete | Authorization: Bearer; X‑Runway‑Version | path id |
| /v1/organization | GET | Org info | Authorization: Bearer; X‑Runway‑Version | — |

Source: Runway API reference.[^3]

Task lifecycle and polling: after creation, a task proceeds through PENDING, RUNNING, and either SUCCEEDED or FAILED. Polling more frequently than about five seconds provides no benefit, as update frequency is throttled server-side. Deleting a task removes both the task and its output artifacts from persistent storage, so download and archive outputs before deletion if you need to retain them.[^3]

### Video Generation: Image-to-Video (gen4_turbo)

The image-to-video endpoint accepts a model, a promptImage provided as an HTTPS URL or data URI, an aspect ratio, and optional promptText, seed, and duration. gen4_turbo offers a cost/performance balance well suited for user-facing features and rapid iteration.

To make the contract explicit, Table 5 details the main parameters and constraints.

Table 5. Image-to-video parameters (gen4_turbo)

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| model | string | Yes | Must be gen4_turbo | Selects the model variant |
| promptImage | string or array | Yes | HTTPS URL or data URI; data URI up to ~5 MB; URL up to 2048 chars; or array with uri+position=first | Source image for generation |
| ratio | string | Yes | One of: 1280:720, 720:1280, 1104:832, 832:1104, 960:960, 1584:672 | Output resolution by aspect |
| promptText | string | No | 1–1000 chars | Optional textual guidance |
| seed | integer | No | 0–4294967295 | Reproducibility and variability control |
| duration | integer | No | 2–10 seconds | Output length |
| contentModeration | object | No | publicFigureThreshold: auto or low | Moderation behavior tuning |

Source: Runway API reference.[^3]

Practical guidance: when using data URIs, include the correct MIME type (e.g., data:image/png;base64,...) and keep the total size within the documented cap. For hosted assets, ensure the server responds with 200 OK, a valid Content-Type, and an accurate Content-Length; do not rely on HTTP redirects.[^4][^8][^9][^10]

### Video Generation: Text-to-Video (veo3 family)

Text-to-video supports veo3, veo3.1, and veo3.1_fast. The request requires a model, promptText, ratio, and duration set to 4, 6, or 8 seconds. This path is well suited to ideation and storyboard generation when no source image is available.

Table 6. Text-to-video parameters (veo3/veo3.1/veo3.1_fast)

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| model | string | Yes | One of: veo3, veo3.1, veo3.1_fast | Selects the model variant |
| promptText | string | Yes | 1–1000 chars | Describes the scene/action |
| ratio | string | Yes | One of: 1280:720, 720:1280, 1080:1920, 1920:1080 | Output aspect ratio |
| duration | number | No | 4, 6, or 8 seconds | Output length |

Source: Runway API reference.[^3]

### Video Transformation: Video-to-Video (gen4_aleph)

gen4_aleph transforms an input video with a prompt and optional image references. It supports a broader set of ratios, including legacy 4:3 and 480p presets. Up to one image reference is currently supported. Costs are higher per second than gen4_turbo due to the added complexity of video-to-video modeling.

Table 7. Video-to-video parameters (gen4_aleph)

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| model | string | Yes | Must be gen4_aleph | Selects the model |
| videoUri | string | Yes | HTTPS URL or data URI; up to ~16 MB | Input video |
| promptText | string | Yes | 1–1000 chars | Transformation intent |
| ratio | string | Yes | One of: 1280:720, 720:1280, 1104:832, 960:960, 832:1104, 1584:672, 848:480, 640:480 | Output aspect ratio |
| seed | integer | No | 0–4294967295 | Control variability |
| references | array | No | Up to one image reference | Optional style/content refs |
| contentModeration | object | No | publicFigureThreshold: auto or low | Moderation tuning |

Source: Runway API reference.[^3]

### Video Upscale

The video_upscale endpoint upscales a video by 4×, capped at a maximum of 4096 pixels on any side. Input is a videoUri; output is a higher-resolution video. Credit cost is 2 credits per second, which is generally economical relative to regenerating at higher ratios with base models.[^3][^6]

### Character Performance (act_two)

act_two controls a character’s facial expressions and body movements using a performance video. The character can be an image or a video; a visible, in-frame face is required. The reference performance video must be 3–30 seconds. You can optionally enable body control, tune expression intensity, and set output ratio.

Table 8. Character performance parameters (act_two)

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| model | string | Yes | Must be act_two | Selects the model |
| character | object | Yes | Image or video with HTTPS URL or data URI; image data URI up to ~5 MB; video data URI up to ~16 MB | Subject to animate |
| reference | object | Yes | Video 3–30s; HTTPS URL or data URI | Performance driver |
| bodyControl | boolean | No | — | Enable full-body gestures |
| expressionIntensity | integer | No | 1–5 (default 3) | Movement strength |
| ratio | string | No | One of: 1280:720, 720:1280, 960:960, 1104:832, 832:1104, 1584:672 | Output aspect ratio |
| seed | integer | No | 0–4294967295 | Control variability |
| contentModeration | object | No | publicFigureThreshold: auto or low | Moderation tuning |

Source: Runway API reference.[^3]

### Image Generation (gen4_image, gen4_image_turbo, gemini_2.5_flash)

The text-to-image endpoint accepts a model, ratio, promptText, and optional referenceImages (up to three). gen4_image_turbo requires at least one reference image. Ratios differ by model; 1080p images cost more for gen4_image, while gen4_image_turbo has a flat per-image price. Reference images support @tag syntax in promptText to guide composition or style.[^3][^7]

Table 9. Image generation parameters (selected)

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| model | string | Yes | One of: gen4_image_turbo, gen4_image, gemini_2.5_flash | Selects the model |
| ratio | string | Yes | Model-specific sets (e.g., 1920:1080, 1080:1920, 1024:1024 for gen4_image) | Output size |
| promptText | string | Yes | 1–1000 chars | Describe content/style |
| referenceImages | array | gen4_image_turbo: Yes; others: No | Up to 3 images; uri + optional tag | @tag usage in promptText |
| seed | integer | No | 0–4294967295 | Control variability |
| contentModeration | object | No | publicFigureThreshold: auto or low | Moderation tuning |

Sources: Runway API reference and models overview.[^3][^7]

### Audio and Speech (TTS, Sound Effects, Dubbing, Isolation, Speech-to-Speech)

Runway’s audio endpoints cover the full range of voice and sound workflows. TTS uses runway-preset voices; sound effects are text-to-audio; dubbing translates to a target language; isolation extracts voice; and speech-to-speech transforms to a new voice. The API prices these operations either per character (TTS) or per seconds of output/input, making cost predictable at design time.[^3][^6][^7]

Table 10. Audio models and parameters (selected)

| Endpoint | model | Required fields | Optional fields | Pricing unit |
|---|---|---|---|---|
| /v1/text_to_speech | eleven_multilingual_v2 | promptText, voice (runway-preset presetId) | — | 1 credit/50 chars |
| /v1/sound_effect | eleven_text_to_sound_v2 | promptText | duration, loop | 1 credit/6 sec |
| /v1/voice_dubbing | eleven_voice_dubbing | audioUri, targetLang | disableVoiceCloning, dropBackgroundAudio, numSpeakers | 1 credit/2 sec output |
| /v1/voice_isolation | eleven_voice_isolation | audioUri | — | 1 credit/6 sec input |
| /v1/speech_to_speech | eleven_multilingual_sts_v2 | media (audio or video), voice (runway-preset) | removeBackgroundNoise | 1 credit/2 sec output |

Sources: Runway API reference and models overview.[^3][^6][^7]

## Inputs, Media Constraints, and Content Moderation

Two input forms are supported across endpoints: publicly accessible HTTPS URLs and data URIs. Data URIs are convenient for local development and avoiding extra network round trips but must be correctly encoded with a MIME type and kept within size limits. Hosted assets must return a 200 OK status, a valid Content-Type, and a Content-Length; streaming responses of unknown length are not supported, and HTTP redirects are not followed. A fetch timeout of 10 seconds applies.[^4][^8]

Dimension and size constraints matter for reliability. The API rejects assets whose height or width exceeds 8000 pixels. For data URIs, typical caps are ~5 MB for images and ~16 MB for videos. When a server returns Content-Length that does not match actual bytes, or when the response is not 200 OK, tasks fail fast with a 400 Bad Request and a diagnostic error field.[^3][^8]

Table 11 consolidates the most relevant constraints for planning.

Table 11. Media constraints summary

| Constraint | Value | Applies to | Notes |
|---|---|---|---|
| URL scheme | HTTPS only | All hosted assets | http:// and other schemes rejected |
| Response status | 200 OK | Hosted assets | Redirects not followed |
| Content-Type | Must be a supported type | Hosted assets | application/octet-stream is not allowed |
| Content-Length | Required and accurate | Hosted assets | No streaming of unknown length |
| Fetch timeout | 10 seconds | Hosted assets | Slow hosts cause timeouts |
| Max dimension | 8000 px per side | Images/Videos | Oversized assets rejected |
| Data URI size (image) | ~5 MB cap | Images | Include MIME type |
| Data URI size (video) | ~16 MB cap | Videos | Include MIME type |
| Non-standard URLs | Rejected | Hosted assets | IP address URLs rejected |

Sources: Runway troubleshooting and API references.[^3][^8][^10]

Content moderation can be tuned via contentModeration.publicFigureThreshold, with values auto (default) and low. Lowering the threshold reduces strictness around public figure detection but does not bypass other safety checks. The specific moderated categories are referenced in the go-live checklist, but a complete enumeration is not provided in the public docs and remains an information gap.[^3][^18]

## Pricing and Cost Modeling

Runway’s API uses credits priced at USD $0.01 per credit. Each model consumes credits at a fixed rate, making it straightforward to forecast cost per output. Autobilling can be enabled in the developer portal to keep balances above a configured threshold and avoid interruptions.[^6][^19]

From a cost perspective, the most important levers are model choice, duration, resolution (for images), and audio length. The following table compiles the per-unit rates.

Table 12. Credit cost by model and unit

| Category | Model | Unit | Cost |
|---|---|---|---|
| Video | gen4_turbo | Second | 5 credits/sec |
| Video | gen4_aleph | Second | 15 credits/sec |
| Video | veo3 | Second | 40 credits/sec |
| Video | veo3.1 | Second | 40 credits/sec |
| Video | veo3.1_fast | Second | 20 credits/sec |
| Video | act_two | Second | 5 credits/sec |
| Video | upscale_v1 | Second | 2 credits/sec |
| Image | gen4_image | Image | 5 credits (720p); 8 credits (1080p) |
| Image | gen4_image_turbo | Image | 2 credits per image |
| Image | gemini_2.5_flash | Image | 5 credits per image |
| Audio | TTS (eleven_multilingual_v2) | 50 characters | 1 credit |
| Audio | Sound effects (eleven_text_to_sound_v2) | 6 seconds | 1 credit |
| Audio | Dubbing (eleven_voice_dubbing) | 2 seconds output | 1 credit |
| Audio | Isolation (eleven_voice_isolation) | 6 seconds input | 1 credit |
| Audio | Speech-to-speech (eleven_multilingual_sts_v2) | 2 seconds output | 1 credit |

Sources: Runway pricing and models documentation.[^6][^7]

Scenario modeling is essential for scoping product feasibility and unit economics. The examples below estimate credits and USD for typical runs. Where durations are user-configurable, we present two cases.

Table 13. Cost scenario examples

| Scenario | Model | Assumptions | Credits | USD |
|---|---|---|---|---|
| 5s image→video | gen4_turbo | 5 sec @ 5/sec | 25 | $0.25 |
| 10s text→video | veo3.1 | 10 sec @ 40/sec | 400 | $4.00 |
| 10s text→video (fast) | veo3.1_fast | 10 sec @ 20/sec | 200 | $2.00 |
| 5s video restyle | gen4_aleph | 5 sec @ 15/sec | 75 | $0.75 |
| 4× upscale | upscale_v1 | 10 sec @ 2/sec | 20 | $0.20 |
| 1080p image | gen4_image | Single 1080p image | 8 | $0.08 |
| 720p image | gen4_image | Single 720p image | 5 | $0.05 |
| Fast image | gen4_image_turbo | Single image (any res) | 2 | $0.02 |
| 10s TTS | eleven_multilingual_v2 | ~200 chars @ 1/50 chars | 4 | $0.04 |
| 10s sound effect | eleven_text_to_sound_v2 | 10 sec @ 1/6 sec | 2 | $0.02 |
| 30s dubbing output | eleven_voice_dubbing | 30 sec @ 1/2 sec | 15 | $0.15 |

Source: Runway pricing and models documentation.[^6][^7]

Teams should track the mix of model usage and average durations to monitor cost per feature and per active user. Autobilling prevents service interruptions due to low balance, but governance is still necessary to avoid runaway spend from misconfigurations or user behavior changes.[^19]

## Rate Limits, Concurrency, and Usage Tiers

Runway enforces limits to protect service stability and allocate capacity fairly. The system is designed around queues rather than fixed per-minute quotas: if you stay within daily generation limits, your requests are accepted and processed in order even if you submit at high burst rates. Throttling appears at the task level when concurrency is reached; throttled tasks are stored and enqueued approximately in submission order. This is a critical distinction: do not treat a throttled status as a failure—your job is queued for execution.[^5]

Two types of hard limits matter:

- Concurrency per model: the maximum number of tasks that can run concurrently for a model. When you hit this, new tasks become throttled and wait their turn.
- Daily generations per model: the number of tasks allowed in a rolling 24-hour window per model; exceeding this returns HTTP 429. There is no documented requests-per-minute limit; the service queues work within your daily allowance.[^5]

Usage tiers gate both concurrency and daily generations and scale with cumulative purchases and elapsed time. Table 14 summarizes the tier matrix.

Table 14. Usage tiers (summary)

| Tier | Concurrency per model | Daily generations per model | Monthly spend cap | Criteria |
|---|---|---|---|---|
| 1 | 1–2 (varies by model) | 50–200 (varies) | $100 | Base tier |
| 2 | 3 | up to 500–1000 (varies) | $500 | 1 day after $50 purchased |
| 3 | 5 | up to 1000–2000 (varies) | $2,000 | 7 days after $100 purchased |
| 4 | 10 | up to 5000–10000 (varies) | $20,000 | 14 days after $1000 purchased |
| 5 | 20 | up to 25000–30000 (varies) | $100,000 | 7 days after $5000 purchased |

Notes: Per‑model concurrency and daily generation caps vary by model (e.g., Gen‑4 Image & Turbo may be higher). The 24‑hour window is rolling; the monthly window is 30 days. Guaranteed concurrency is available via exception requests or enterprise arrangements.[^5]

Tasks that exceed concurrency are marked throttled; those that exceed daily generations receive HTTP 429. The go-live checklist directs teams to monitor both and to design queues and user experiences that reflect queued work rather than retries or errors.[^5][^18]

## SDKs and Implementation Examples

Runway publishes official SDKs for Python and Node.js that map directly to the REST endpoints and handle authentication via environment variables. The “wait for task output” pattern is exposed as a convenience method in both SDKs, which also define a TaskFailedError exception for transparent error handling. The Node SDK’s error handling guide and the Python SDK’s equivalent README section provide specifics and best practices.[^4][^11][^12][^13][^14]

A typical flow is:

1) Create a task with a model and required parameters.
2) Await waitForTaskOutput (Node) or call wait_for_task_output (Python).
3) On success, process the returned outputs (e.g., URLs).
4) On TaskFailedError, inspect taskDetails and decide whether to retry or to present an actionable error to the user.

The getting started guide also includes cURL examples and shows how to pass data URIs for images to avoid extra round trips during development or testing.[^4]

Table 15 illustrates the endpoint-to-SDK method mapping.

Table 15. Endpoint-to-SDK method mapping (illustrative)

| REST endpoint | Node SDK method | Python SDK method |
|---|---|---|
| POST /v1/image_to_video | imageToVideo.create(...).waitForTaskOutput() | client.image_to_video.create(...).wait_for_task_output() |
| POST /v1/text_to_video | textToVideo.create(...).waitForTaskOutput() | client.text_to_video.create(...).wait_for_task_output() |
| POST /v1/text_to_image | textToImage.create(...).waitForTaskOutput() | client.text_to_image.create(...).wait_for_task_output() |
| GET /v1/tasks/{id} | tasks.get(id) | client.tasks.get(id) |
| DELETE /v1/tasks/{id} | tasks.delete(id) | client.tasks.delete(id) |

Sources: Runway getting started and SDK repositories.[^4][^11][^12][^13][^14]

Where to find code: the Runway GitHub organization hosts the Node and Python SDKs, and the public docs embed concise examples for image-to-video, text-to-image, and data URI usage. These examples are sufficient to bootstrap most integrations, with the troubleshooting guide providing guardrails for input validation and error handling.[^4][^8][^11][^12][^13][^14]

## Error Handling and Troubleshooting

Runway’s error model is explicit and retry guidance is consistent with modern API best practices. Non-retriable errors (400, 401, 404, 405) require input correction or configuration changes before resubmission. Retriable errors (429, 502, 503, 504) should employ exponential backoff with jitter to prevent synchronized retries. The SDKs can perform automatic retries, but you should still wrap calls in your own retry/queue logic to present predictable user experiences.[^9][^11][^13]

Table 16. HTTP error code matrix

| Status | Meaning | May retry? | Client action |
|---|---|---|---|
| 400 | Bad input (e.g., invalid URL, unsupported type) | No | Fix request and resubmit |
| 401 | Invalid API key | No | Rotate/verify key |
| 404 | Resource not available (e.g., task deleted) | No | Ensure resource exists |
| 405 | Unsupported HTTP method | No | Use correct method |
| 429 | Daily generations exceeded or integration limit reached | Yes | Backoff and queue; wait for rolling window to reset |
| 502/503 | Load shedding by Runway | Yes | Exponential backoff with jitter |
| 504 | Overloaded service | Yes | Exponential backoff with jitter |

Sources: Runway HTTP error codes and SDK error guides.[^9][^11][^13]

The troubleshooting guide isolates a particularly common class of failures: asset submission errors. Table 17 summarizes the symptoms, causes, and fixes.

Table 17. Common asset errors and remediation

| Symptom/Message | Likely cause | Fix |
|---|---|---|
| Invalid data URI | Missing or wrong MIME type; malformed | Encode with correct data:<mime>;base64,... |
| Only HTTPS URLs allowed | http:// or other scheme | Use https:// URLs |
| URLs must be hosted on a domain | IP address URLs rejected | Map domain via A/AAAA; enable TLS |
| Failed to fetch asset (non-HTTP) | DNS/TCP/TLS issues | Fix hosting; verify connectivity |
| Failed to fetch asset (non-200) | Server returned error/redirects | Serve 200 OK; avoid redirects |
| Timeout while fetching asset | >10s fetch time | Optimize hosting; reduce size/distance |
| Unsupported Content-Type | octet-stream or unknown | Return supported Content-Type |
| Content-Length not provided | Streaming of unknown length | Provide Content-Length header |
| Asset size exceeds maximum | Content-Length mismatch or too large | Resize/compress; verify headers |
| Invalid asset dimensions | >8000 px on a side | Resize before upload |
| Invalid asset aspect ratio | Outside allowed ranges | Adjust to accepted ratios |

Source: Runway troubleshooting guide.[^8][^10]

## Operational Best Practices for Production

A reliable production integration begins with disciplined request design and ends with proactive monitoring. The production launch checklist prescribes a clear sequence: validate inputs, test error tolerance, secure secrets, and instrument your system to catch problems early. Specifically, you should:

- Queue and schedule: because the API queues work and returns throttled status when concurrency is reached, treat task creation as enqueuing and surface state in your UI. Do not retry 429s blindly; respect daily windows and build an internal queue that aligns with your tier.[^5][^18]
- Version pinning: set X‑Runway‑Version explicitly and keep it in configuration. Establish a cadence to evaluate new versions and test in staging before upgrading.[^3][^17]
- Error handling: implement exponential backoff with jitter for 5xx and 429; log task ids and request ids for correlation; and surface actionable messages for 400-class errors.[^9][^18]
- Observability: monitor error rates, throttled counts, request volumes, and credit balance. These metrics signal both integration bugs and demand spikes that may require tier upgrades or autobilling adjustments.[^18][^19]
- Moderation: use contentModeration settings responsibly and review product surfaces for potential misuse; consult the moderated categories referenced in the go-live checklist to inform policy and UX.[^18]
- Asset hosting: ensure HTTPS, correct headers, fast download times, and stable URLs; avoid redirects. If users upload content, pre-validate dimensions and sizes before calling the API to minimize 400s.[^8][^10]

Table 18 offers a concise operational checklist.

Table 18. Production readiness checklist

| Area | Checks |
|---|---|
| Request design | Validate ratios, durations, data URIs; enforce asset pre-checks |
| Queueing | Treat task creation as enqueue; surface throttled/pending states |
| Retries | Backoff with jitter for 429/5xx; no retries for 400/401/404/405 |
| Versioning | Pin X‑Runway‑Version; test upgrades in staging |
| Security | Store secrets in manager; rotate keys; separate staging/prod |
| Monitoring | Error rate, throttled tasks, request count, credit balance |
| Cost control | Autobilling thresholds; budget alerts; usage reviews |
| Moderation | Configure publicFigureThreshold appropriately; review policy |
| Asset hosting | HTTPS, 200 OK, correct Content-Type and Content-Length; avoid redirects |

Sources: Runway go-live, tiers, and errors documentation.[^5][^9][^18]

## Compliance and Branding Requirements

Runway’s API terms require that applications made available to end users prominently display “Powered by Runway” and link to the Runway website on the relevant user interfaces. This branding should be placed where end users will see it, typically in product footers, “About” dialogs, or near generated content. Teams should also establish a process to review and update this attribution as models or branding guidelines evolve.[^1]

## Information Gaps and Open Questions

While the official documentation is extensive, several topics are either high-level or not documented in the public materials:

- Media container and codec specifications: accepted containers (MP4/WEBM), codecs (H.264/VP9/ProRes), and audio bitrate details are not listed in the public API reference.
- Task output schema details: the structure and fields of output payloads are referenced but not fully described in the public extract.
- Webhooks: the documentation emphasizes polling; webhook availability is not explicitly documented.
- Data retention and deletion: beyond task deletion semantics, the long-term retention and regional storage policies are not covered.
- Rate limiting internals: request-per-minute limits are stated as not enforced, but the precise internal scheduling or fairness mechanisms are not described.
- Moderation categories: the complete list of moderated content categories is referenced but not fully enumerated.
- SLAs and support tiers: the self-serve and enterprise support SLAs and incident status page are not specified.
- Autobilling edge cases: recharge thresholds, failure handling, and dunning process details are not described.

Engineering leaders should engage Runway through the developer portal to clarify these points for their use cases and compliance requirements.[^2][^18]

## Appendix: Endpoint and Parameter Reference

This appendix consolidates the endpoint methods, headers, and key parameters for quick reference.

Table 19. Endpoint quick reference

| Endpoint | Method | Required headers | Core parameters |
|---|---|---|---|
| /v1/image_to_video | POST | Authorization, X‑Runway‑Version | model=gen4_turbo; promptImage (URL or data URI); ratio; promptText (optional); duration (2–10s); seed; contentModeration |
| /v1/text_to_video | POST | Authorization, X‑Runway‑Version | model=veo3/veo3.1/veo3.1_fast; promptText; ratio; duration (4/6/8s) |
| /v1/video_to_video | POST | Authorization, X‑Runway‑Version | model=gen4_aleph; videoUri; promptText; ratio; seed; references (≤1 image); contentModeration |
| /v1/video_upscale | POST | Authorization, X‑Runway‑Version | model=upscale_v1; videoUri |
| /v1/character_performance | POST | Authorization, X‑Runway‑Version | model=act_two; character (image/video); reference (3–30s video); ratio; bodyControl; expressionIntensity; seed; contentModeration |
| /v1/text_to_image | POST | Authorization, X‑Runway‑Version | model; ratio; promptText; referenceImages (≤3); seed; contentModeration |
| /v1/sound_effect | POST | Authorization, X‑Runway‑Version | model=eleven_text_to_sound_v2; promptText; duration; loop |
| /v1/text_to_speech | POST | Authorization, X‑Runway‑Version | model=eleven_multilingual_v2; promptText; voice (runway-preset) |
| /v1/voice_dubbing | POST | Authorization, X‑Runway‑Version | model=eleven_voice_dubbing; audioUri; targetLang; disableVoiceCloning; dropBackgroundAudio; numSpeakers |
| /v1/voice_isolation | POST | Authorization, X‑Runway‑Version | model=eleven_voice_isolation; audioUri |
| /v1/speech_to_speech | POST | Authorization, X‑Runway‑Version | model=eleven_multilingual_sts_v2; media (audio/video); voice (runway-preset); removeBackgroundNoise |
| /v1/tasks/{id} | GET | Authorization, X‑Runway‑Version | path id |
| /v1/tasks/{id} | DELETE | Authorization, X‑Runway‑Version | path id |
| /v1/organization | GET | Authorization, X‑Runway‑Version | — |

Source: Runway API reference.[^3]

## References

[^1]: AI Video Generation API for Developers - Runway. https://runwayml.com/api  
[^2]: Runway Developer Portal. https://dev.runwayml.com/  
[^3]: API Reference | Runway API. https://docs.dev.runwayml.com/api  
[^4]: API Getting Started Guide | Runway Developers. https://docs.dev.runwayml.com/guides/using-the-api/  
[^5]: API Usage Tiers & Limits | Runway Developers. https://docs.dev.runwayml.com/usage/tiers/  
[^6]: API Pricing & Costs | Runway Developers. https://docs.dev.runwayml.com/guides/pricing/  
[^7]: Available AI Models | Runway Developers. https://docs.dev.runwayml.com/guides/models  
[^8]: API Troubleshooting Guide | Runway Developers. https://docs.dev.runwayml.com/errors/troubleshooting/  
[^9]: HTTP Error Codes | Runway Developers. https://docs.dev.runwayml.com/errors/errors/  
[^10]: Inputs and Media Requirements | Runway Developers. https://docs.dev.runwayml.com/assets/inputs  
[^11]: runwayml/sdk-node - GitHub. https://github.com/runwayml/sdk-node  
[^12]: runwayml/sdk-python - GitHub. https://github.com/runwayml/sdk-python  
[^13]: Node SDK Error Handling - GitHub. https://github.com/runwayml/sdk-node?tab=readme-ov-file#handling-errors  
[^14]: Python SDK Error Handling - GitHub. https://github.com/runwayml/sdk-python?tab=readme-ov-file#handling-errors  
[^15]: Runway | AI Image and Video Generator. https://runwayml.com/  
[^16]: Runway API: API Documentation | Runway Developers. https://docs.dev.runwayml.com/  
[^17]: API Versioning Policy | Runway Developers. https://docs.dev.runwayml.com/api-details/versioning/  
[^18]: Production Launch Checklist | Runway Developers. https://docs.dev.runwayml.com/guides/go-live  
[^19]: Autobilling | Runway Developers. https://docs.dev.runwayml.com/usage/autobilling/  
[^20]: HashiCorp Vault. https://www.hashicorp.com/products/vault  
[^21]: AWS Secrets Manager. https://aws.amazon.com/secrets-manager/  
[^22]: Google Cloud Secret Manager. https://cloud.google.com/secret-manager  
[^23]: Azure Key Vault. https://azure.microsoft.com/en-us/services/key-vault/  
[^24]: Render environment variables. https://docs.render.com/configure-environment-variables  
[^25]: Heroku config vars. https://devcenter.heroku.com/articles/config-vars  
[^26]: Gen-2: Generate novel videos with text, images or video clips - Runway. https://runwayml.com/research/gen-2