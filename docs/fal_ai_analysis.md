# Fal.AI Video Generation API: End-to-End Technical and Commercial Analysis

## Executive Summary

Fal.ai provides a unified platform for video generation and related media tasks, exposed through a single set of “Model APIs” that can be called from any language over standard HTTP or via official client SDKs. From a developer’s perspective, there are two key platform facets: Model APIs for calling ready-to-use generative models (including video), and Platform APIs for account-level functions such as usage, pricing, and access. The company’s positioning is anchored in breadth (hundreds of production-ready models), performance (serverless scaling and fast inference), and a straightforward integration experience. The core of the integration is the same across models: submit an input payload to a model-specific endpoint, wait for completion (queue-backed) or stream results in real time, and retrieve outputs. This report focuses on video generation end-to-end, from authentication and endpoints to model catalogs, input/output schemas, formats, pricing, limits, and implementation patterns. It concludes with deployment recommendations and a preview of advanced use cases.

In short, Fal.ai’s video portfolio spans text-to-video and image-to-video across vendors and model families, including Google’s Veo 3, Wan 2.1, PixVerse v3.5, and others. Integration follows a consistent pattern: call a model endpoint via queue, synchronous, or WebSocket interfaces; authenticate with an API key; and handle results with either polling or webhooks. Pricing is model-dependent—some models bill per second of video, others per output unit—and output format is predominantly MP4. The client libraries, status monitoring, and result retrieval mechanisms are well-documented and production-proven. Rate limits are not explicitly published, so plan for adaptive retries and backoff. The documentation is thorough for most flows, though some pages require re-checking in the current build for edge cases.

Key takeaways:
- Endpoints and flow: model invocation through three patterns—Queue API (recommended), synchronous, and WebSockets—plus real-time streaming when supported by the model. [^1]
- Client SDKs: official libraries for JavaScript/TypeScript, Python, Swift, Java, Kotlin, and Dart, each with support for queue management, streaming, and storage upload. [^2]
- Authentication: keys are created in the dashboard with scopes; model invocation typically uses key-based auth; real-time usage of short-lived JWTs is recommended in some flows. [^3]
- Models: a growing catalog of text-to-video and image-to-video models with different resolution and aspect ratio options; see the model catalog table for specifics. [^4]
- Formats: most video endpoints return MP4, commonly H.264-encoded, with resolution tiers that vary by model; 360p–1080p coverage is typical where supported. [^5]
- Pricing: pay-per-use with per-second or per-video billing depending on the model; serverless and dedicated compute options are separately priced by GPU-hour. [^6]

Information gaps and cautions:
- Rate limits are not published in numeric form; treat limits as unspecified and implement adaptive backoff, queuing, and webhooks. [^7]
- Some authentication pages did not extract cleanly; re-check the latest key scopes and JWT guidance before production deployment. [^3]
- Terms of Service references suggest the provider may throttle excessive API calls; monitor for 429/5xx and instrument retries. [^8]
- Pricing pages are dynamic; validate the latest prices and model availability in the dashboard prior to committing to a cost model. [^6]

## Platform Overview and API Architecture

Fal.ai’s “Model APIs” provide a single, consistent way to access hundreds of generative models. The platform abstracts model-specific infrastructure and exposes stable endpoints that scale automatically. Developers can integrate over simple HTTP or use official client libraries to handle queueing, streaming, storage, and error handling. The execution model is asynchronous by default, even when the client experience feels synchronous, because video generation is long-running and costed by output. For production, the recommended path is the Queue API with webhooks for completion, which ensures resilience and cost control. [^9]

The three primary interaction patterns are:

- Queue API: submit a request, get a request_id, then poll status or receive webhook callbacks when done. This is the default choice for reliability and scale. [^1]
- Synchronous execution: call a direct endpoint and await completion in the client connection. Convenient for short or low-throughput flows but not ideal for long-running jobs. [^1]
- WebSockets: submit requests over a persistent connection and receive streamed updates; suitable for real-time or low-latency experiences where the model supports it. [^1]

To orient these options at a glance, Table 1 compares the execution models.

Table 1 — Endpoint options and when to use them
| Option            | Interface            | How it works                                                                 | Best for                                             | Pros                                                                 | Cons                                                                                         |
|-------------------|----------------------|-------------------------------------------------------------------------------|------------------------------------------------------|----------------------------------------------------------------------|----------------------------------------------------------------------------------------------|
| Queue API         | HTTP (queue.fal.run) | Submit, receive request_id, poll status/result or register a webhook          | Production, long-running tasks, at-scale workloads   | Reliable, decouples client, webhook-friendly, observable queue state | Requires state management (request_id), more infra for webhooks                              |
| Synchronous       | HTTP (fal.run)       | Submit and block until result                                                | Prototyping, short jobs                              | Simple to reason about                                               | Client must hold connection; risk of timeouts/lost requests                                  |
| WebSockets        | wss (ws.fal.run)     | Persistent connection; stream progress and results                            | Real-time UX, low-latency updates                    | Interactive, granular updates                                        | Requires connection management; model support varies                                         |

The Model APIs page emphasizes simplicity: one endpoint per model, one consistent input schema, and consistent patterns for status, logs, and result retrieval. In practice, you will choose the interaction pattern per model capability and your UX constraints. [^1] [^9] [^10]

## Authentication and Security

Authentication centers on API keys created in the dashboard, with optional scopes for fine-grained control. For Model API calls, you configure the client with your key. The Platform APIs, which expose usage analytics, pricing, and model discovery, require admin-scope keys. For real-time inference, the platform suggests short-lived JWTs rather than long-lived keys; this reduces risk in interactive scenarios. Store keys in a secrets manager, rotate regularly, and avoid embedding them in client-side code or version control. [^3] [^11] [^12] [^13]

Table 2 summarizes the main authentication methods and where they fit.

Table 2 — Authentication methods and where to use them
| Method                 | How it works                                                                 | Where to use it                                | Notes                                                                                              |
|------------------------|-------------------------------------------------------------------------------|------------------------------------------------|----------------------------------------------------------------------------------------------------|
| API key (scoped)       | Create in dashboard; configure client or pass in headers                      | Model APIs; Platform APIs (admin scope)        | Prefer server-side usage; scope keys to least privilege; rotate on schedule                        |
| Short-lived JWT        | Issued for real-time sessions; used instead of static keys                    | Real-time/WebSocket flows                      | Reduces exposure window; pair with server-side key issuance and strict expirations                 |
| Proxy/server-side only | Keep keys only on the server; clients call your proxy                         | Any client-facing app                          | Eliminates key leakage; enables rate control and request signing; see Next.js/Vercel patterns      |

For web and mobile clients, use a server-side proxy so that only your server holds the key. The Next.js and Vercel integration guides outline this pattern, including environment variable setup and deployment practices. In a Next.js app, you typically add an API route that forwards calls to fal.ai after validating the user request; you never expose the fal.ai key to the browser. [^14] [^15]

### Key Creation and Scopes

Create keys in the dashboard and select the appropriate scope. Admin-scope keys unlock access to platform endpoints such as usage, analytics, and pricing estimation, in addition to full model access. For production, maintain separate keys per environment and per client type, and implement least-privilege policies. [^3]

### Secure Delivery Patterns

Never ship keys in mobile or web clients. Route all calls through your server, use short-lived JWTs where applicable, and keep keys in a secrets manager with periodic rotation. In CI/CD, prefer deployment-time secret injection and avoid persisting keys in logs or build artifacts. [^13]

## Endpoints and Interaction Models

Across models, the interaction model is consistent. You call a model endpoint, the platform enqueues the request, and your code tracks status and retrieves results when ready. The recommended default for production is the Queue API with webhooks. The Synchronous interface is convenient for short tasks during development. If the model supports it, WebSockets enable a highly interactive experience, including streaming logs and partial results. [^16] [^17] [^18] [^19] [^20]

Table 3 breaks down the lifecycle operations for each pattern.

Table 3 — Request lifecycle by interaction model
| Stage              | Queue API (submit → status → result → webhook)                | Synchronous (direct call)                                  | WebSockets (streamed)                                         |
|--------------------|----------------------------------------------------------------|-------------------------------------------------------------|----------------------------------------------------------------|
| Submit             | POST to model endpoint; receive request_id                     | POST; client blocks                                          | Send message; connection remains open                          |
| Track              | Poll status; stream logs if available                          | N/A                                                         | Receive events as execution progresses                         |
| Result             | Retrieve result by request_id; or receive webhook              | Result returned upon completion                              | Result events delivered on the socket                          |
| Reliability        | High; decouples client and server                              | Medium; dependent on connection stability                    | High with reconnection; depends on model support               |
| Best for           | Production workloads and long-running jobs                     | Prototyping and short tasks                                  | Real-time UX and low-latency updates                           |

### Queue API

Use queue.submit to send the request and capture request_id. Use queue.status and queue.result to track progress and fetch the final output. For long-running video generation, register a webhook to receive the completion callback, which reduces polling and keeps client resources free. Webhooks are signed and should be verified server-side. [^17] [^19]

### Synchronous Execution

Use fal.run when you want a one-call experience. This is best for short durations or low throughput and in development. If your connection drops, the request may be lost, and you will have to handle timeouts and retries. [^18]

### HTTP over WebSockets

The WebSocket interface provides an event-driven experience. You can stream intermediate logs and partial results to power a responsive UI. Ensure reconnection logic and backoff, and confirm that your target model supports WebSocket invocation. [^20]

## Supported Video Models and Capabilities

Fal.ai’s video page organizes capabilities by workflow:
- Text-to-video: generate videos from text prompts.
- Image-to-video: animate a still image with motion such as pans, zooms, and object movement.
- Video-to-video and upscaling: transform or enhance existing videos, including frame-by-frame upscaling. [^4]

The catalog is broad and evolving. Table 4 highlights representative models and capabilities.

Table 4 — Representative video models and capabilities
| Model family/version                 | Mode(s)                   | Highlights and typical usage                                                                 |
|-------------------------------------|---------------------------|----------------------------------------------------------------------------------------------|
| Veo 3 (Google)                      | Text-to-video             | High-fidelity, supports audio generation; strong prompt adherence; 720p/1080p; 4–8s clips   |
| Wan 2.1                             | Text-to-video             | Coherent motion, 5–6s clips, 480p–720p; configurable FPS and frames                          |
| PixVerse v3.5                       | Image-to-video            | 360p–1080p; fast/normal motion modes; style presets; MP4 output                              |
| Seedance 1.0 Pro (ByteDance)        | Image-to-video            | Up to 1080p; quality-tiered (Pro vs Lite)                                                    |
| Vidu Q1                             | Text-to-video, image-to-video | 360p–1080p; supports data URI inputs                                                         |
| Hunyuan Video (Tencent)             | Text-to-video             | High visual quality, motion diversity, alignment                                             |
| Luma Dream Machine v1.5             | Image-to-video            | Natural motion from still images                                                             |
| Kling 1.6/2.0                       | Image-to-video            | Stylized motion and transform capabilities                                                   |
| Video Upscaler (RealESRGAN-based)   | Video-to-video            | Per-frame upscaling to higher resolution                                                     |

Notes: capabilities and parameter ranges vary by endpoint; see each model’s API page for definitive input/output specifications. [^4] [^21] [^22] [^23] [^24] [^25]

## Video Formats, Resolutions, and Output Specifications

Most video endpoints return MP4. A commonly observed container/codec pairing is MP4 with H.264, but confirm per model. Resolution tiers vary; 360p, 540p, 720p, and 1080p are standard where supported. Aspect ratios differ by model family: 16:9 and 9:16 are common, and some models support 1:1. Typical durations range from short (4–8 seconds) clips to approximately five to six seconds at a given frame rate; again, confirm per endpoint. Some models support data URI inputs for files, but prefer upload to storage and passing URLs for large assets. [^22] [^25] [^26] [^27]

Table 5 distills output characteristics for selected endpoints.

Table 5 — Output formats and resolution options (selected models)
| Model                           | Output format | Resolution options           | Aspect ratio options     | Notes                                                                                  |
|---------------------------------|---------------|------------------------------|--------------------------|----------------------------------------------------------------------------------------|
| Wan 2.1 (Text-to-Video)         | MP4           | 480p, 580p, 720p             | 16:9, 9:16               | ~5–6s clips; configurable frames (81–100) and FPS (5–24)                              |
| PixVerse v3.5 (Image-to-Video)  | MP4 (H.264)   | 360p, 540p, 720p, 1080p      | Model-specific           | Fast/normal motion modes; video_length 5s/8s; supports data URI inputs                |
| Seedance 1.0 Pro (I2V)          | MP4           | Up to 1080p (Pro), 720p (Lite) | Model-specific           | Tiered quality/performance; standard frame rates                                      |
| Veo 3.1 Fast (I2V, FLF2V)       | MP4           | 720p, 1080p                  | 16:9, 9:16               | First-last-frame-to-video; input images up to ~8MB                                    |
| Vidu Start-End to Video (I2V)   | MP4           | 360p, 520p, 720p, 1080p      | Model-specific           | Default 720p; supports data URI/file URL inputs                                       |
| Luma Ray 2 Modify (V2V)         | MP4           | 540p (default), 720p (2×), 1080p (4×) | Model-specific           | Resolution cost multipliers (e.g., 720p costs 2×, 1080p costs 4×)                      |

As always, verify codec and metadata on the returned asset, and consider normalizing codecs and containers in your pipeline for cross-model consistency. [^22] [^25] [^26] [^27]

## Input Parameters and Request Schemas

The input schema is model-specific but shares common controls:
- Prompt and negative_prompt guide content and suppress unwanted artifacts.
- Resolution and aspect_ratio determine output dimensions and framing.
- Duration or video_length defines how long the clip runs; ranges are model-specific.
- seed enables reproducibility; set to a fixed value for A/B testing and deterministic retries.
- advanced options include motion_mode (normal/fast), style_preset, and prompt enhancement flags.

File inputs accept URLs, and many endpoints also accept Base64 data URIs. For large files, prefer uploading to storage and passing a URL to avoid payload size limits. [^22] [^23] [^25] [^28]

Table 6 offers a parameter cheat sheet for representative models.

Table 6 — Input parameter cheat sheet (selected models)
| Parameter           | Type     | Allowed values (examples)                             | Default (examples)     | Notes                                                                                   |
|---------------------|----------|-------------------------------------------------------|------------------------|-----------------------------------------------------------------------------------------|
| prompt              | string   | Free text                                             | —                      | Required                                                                                |
| negative_prompt     | string   | Free text                                             | —                      | Optional; improves quality/consistency                                                  |
| resolution          | enum     | 360p, 540p, 720p, 1080p (varies by model)            | 720p (common)          | 1080p support varies; may cost more                                                     |
| aspect_ratio        | enum     | 16:9, 9:16; sometimes 1:1                            | 16:9 (common)          | 1:1 may trigger outpainting on some models                                             |
| duration            | enum     | 4s, 6s, 8s (Veo 3); 5s/8s (PixVerse)                 | 8s (Veo 3)             | Enumerations differ by model                                                            |
| video_length        | enum     | 5s, 8s (PixVerse)                                    | 5s                     | Applies to PixVerse; fast mode limited to 5s                                            |
| num_frames          | integer  | 81–100 (Wan)                                         | Model-dependent        | Controls clip length indirectly via frames and FPS                                      |
| frames_per_second   | integer  | 5–24 (Wan)                                           | Model-dependent        | Impacts motion smoothness and duration                                                  |
| seed                | integer  | Any                                                   | —                      | Reproducibility                                                                         |
| motion_mode         | enum     | normal, fast (PixVerse)                              | normal                 | fast mode typically shorter (5s)                                                        |
| style_preset        | string   | Model-defined                                         | auto                   | Optional styling                                                                        |
| add_watermark       | boolean  | true/false                                            | false                  | Optional; model-specific                                                                 |
| generate_audio      | boolean  | true/false (Veo 3)                                   | true                   | Audio generation support varies; may affect credits                                     |
| enhance_prompt      | boolean  | true/false                                            | true                   | Optional prompt enhancement                                                             |
| auto_fix            | boolean  | true/false                                            | true                   | Rewrites prompts that fail content validation                                           |

For each model, consult the API tab to confirm the exact input schema, including enums, defaults, and any conditional dependencies (e.g., fast modes that only support 5-second videos). [^22] [^23] [^25] [^28]

## Pricing and Rate Limits

Fal.ai offers a pay-per-use pricing model for video models and separate GPU pricing for serverless and dedicated deployments. Output-based pricing for video models is either per second or per video, depending on the model. GPU pricing is hourly, with published rates for H100, H200, and A100; contact sales for B200 pricing or dedicated cluster quotes. For budgeting, use the platform’s cost estimation endpoint to calculate expected spend based on historical pricing. [^6] [^29] [^30]

Table 7 lists sample video model pricing.

Table 7 — Video models: sample pricing (verify in dashboard)
| Model                 | Unit         | Example price     | Notes                                                                                  |
|-----------------------|--------------|-------------------|----------------------------------------------------------------------------------------|
| Wan 2.5               | per second   | ~$0.05            | Normalized output per $1 guidance (e.g., ~20s at 720p as a baseline)                   |
| Kling 2.5 Turbo Pro   | per second   | ~$0.07            |                                                                                        |
| Veo 3                 | per second   | ~$0.40            | Higher fidelity and audio support; plan for resolution/duration trade-offs             |
| Ovi                   | per video    | ~$0.20            | Simple per-output billing                                                              |

For serverless compute, indicative GPU-hourly rates are shown in Table 8.

Table 8 — Serverless compute pricing (indicative; contact for B200)
| GPU   | Hourly rate (starting) | Per-second equivalent | Notes                      |
|-------|-------------------------|------------------------|----------------------------|
| H100  | ~$1.89/h               | ~$0.0005/s            | 80GB VRAM                  |
| H200  | ~$2.10/h               | ~$0.0006/s            | 141GB VRAM                 |
| A100  | ~$0.99/h               | ~$0.0003/s            | 40GB VRAM                  |
| B200  | Contact us              | —                      | Dedicated pricing only     |

Rate limits are not explicitly documented. The platform’s Terms allow throttling when calls are deemed excessive. Architect your application with queueing, idempotency keys, exponential backoff, and circuit breakers. When the model supports webhooks, prefer them over polling to reduce call volume. For high-throughput applications, contact sales to discuss capacity planning. [^8]

## SDKs, Code Examples, and Integration Patterns

Fal.ai offers official client libraries across major languages and platforms. The JavaScript/TypeScript SDK is a good default for web and Node.js, with Python for backend services, and mobile SDKs for Swift, Kotlin, and Flutter. The SDKs support all major interaction patterns: queue.subscribe, queue.submit/status/result, fal.run for synchronous, fal.stream for streaming, and fal.realtime for WebSocket-based real-time inference. The SDKs also include storage upload helpers. [^2] [^31] [^32] [^33] [^34] [^35] [^36] [^37]

A reference JavaScript integration typically looks like:

- Configure the client with your API key:
  - fal.config({ credentials: process.env.FAL_KEY });
- Subscribe to a model endpoint and handle progress:
  - const { data, requestId } = await fal.subscribe("fal-ai/veo3", { input: { ... }, logs: true, onQueueUpdate: (u) => { ... } });
- For production, submit to the queue with a webhook:
  - const { request_id } = await fal.queue.submit("fal-ai/pixverse/v3.5/image-to-video", { input: { ... }, webhookUrl: "https://your.app/webhooks/fal" });

For a Next.js app, create a server-side proxy route to protect your key and to centralize request validation. A community demo illustrates queue management and proxy patterns for animating static images. [^14] [^15] [^38] [^31] [^32]

Table 9 summarizes SDK coverage.

Table 9 — SDK languages and typical use
| Language/Platform | Primary package              | What it covers                                           | Typical use cases                                |
|-------------------|------------------------------|----------------------------------------------------------|--------------------------------------------------|
| JavaScript/TS     | @fal-ai/client               | Queue, sync, streaming, realtime, storage                | Web apps, Node.js services                       |
| Python            | fal (pip)                    | Queue, sync, streaming                                   | Backends, data pipelines                         |
| Swift (iOS)       | fal-swift                    | Core client                                              | iOS apps                                         |
| Java/Kotlin       | fal-java                     | Async client, coroutines                                 | Android/JVM apps                                 |
| Dart (Flutter)    | fal_client                   | Core client                                              | Flutter mobile/desktop                           |

For additional language coverage and deeper API references, see the SDK repositories and language-specific API references. [^31] [^32] [^33] [^34] [^35] [^36] [^37]

## Availability, Access, and Operational Considerations

Most video models are generally available, but availability and parameters can change. Validate access, scopes, and quotas in your account dashboard and confirm that the model you need supports your target resolution and duration. If you need dedicated capacity or early access to the latest GPUs (e.g., B200), contact sales. The platform’s status page is the canonical place to check for incidents and planned maintenance. [^3] [^6] [^39]

Operationally, plan for:
- Resilience: retries with exponential backoff and idempotency to prevent duplicate jobs.
- Observability: log request_id, status transitions, and latency; alert on error rates and timeouts.
- Cost control: estimate costs via the platform API, set budgets/alerts, and pick resolution/duration that match your UX.

## Advanced Topics and Use Cases

A growing set of utilities and workflows complement basic text-to-video and image-to-video generation:

- Video as Prompt: supply a reference video to guide content and motion; useful for style transfer or motion templates. [^40]
- Video Upscaler: apply RealESRGAN per frame to increase resolution; pair with denoising and deinterlacing as needed. [^41]
- Video Understanding: analyze generated or source videos to answer questions or extract metadata, enabling feedback loops. [^42]
- End-to-end text-to-video deployment: serverless tutorial demonstrates operationalizing a custom text-to-video service with safety controls and scaling. [^43]

Table 10 lists a subset of utility endpoints relevant to video pipelines.

Table 10 — Video utility endpoints
| Endpoint                      | Purpose                                 | Typical place in pipeline                         |
|------------------------------|------------------------------------------|---------------------------------------------------|
| Video as Prompt              | Use a video to guide generation          | Pre-processing or conditioning                    |
| Video Upscaler (RealESRGAN)  | Increase resolution, improve quality     | Post-processing                                   |
| Video Understanding          | Analyze content and extract insights     | Post-processing, QA, and moderation               |

These utilities help you standardize outputs, enforce quality bars, and add guardrails (e.g., understanding-based checks before publishing). [^40] [^41] [^42] [^43]

## Appendices

Glossary
- Queue API: Asynchronous request model with submit/status/result and optional webhooks.
- Synchronous: One-shot request that blocks until completion; simplest for short tasks.
- WebSockets: Persistent connection for streaming events and results in real time.
- request_id: Identifier returned on queue submission; used for status and result retrieval.
- Webhook: HTTP callback from fal.ai to your server with completion events; verify signatures server-side.
- Idempotency: Property of an operation to produce the same result if retried; implement on your side to avoid duplicates.
- Resolution tiers: 360p, 540p, 720p, 1080p; costs often increase at higher resolutions.
- Aspect ratio: Width-to-height ratio, e.g., 16:9, 9:16, and sometimes 1:1.

Reference index
- Endpoints and interaction patterns: Model Endpoints and subpages. [^1] [^16] [^17] [^18] [^19] [^20]
- Authentication: Platform authentication, key-based auth, and secrets management. [^3] [^11] [^13]
- Models and parameters: Representative model API pages (Veo 3, Wan 2.1, PixVerse v3.5, Vidu, Seedance, Veo 3.1 Fast, Luma Ray 2). [^22] [^23] [^25] [^26] [^27] [^28]
- Pricing: Public pricing, serverless compute, and cost estimation API. [^6] [^29] [^30]
- Client libraries: SDK docs and repositories. [^2] [^31] [^32] [^33] [^34] [^35] [^36] [^37]
- Integrations: Next.js and Vercel integration guides. [^14] [^15]

Versioning and changelog
- Consult the changelog for updates to models, parameters, and pricing. Treat price and parameter pages as dynamic; verify in dashboard before launch. [^44]

---

## References

[^1]: Model Endpoints API - Fal.ai Docs. https://docs.fal.ai/model-apis/model-endpoints  
[^2]: Client Libraries - Fal.ai Docs. https://docs.fal.ai/model-apis/client  
[^3]: Authentication - Fal.ai Docs. https://docs.fal.ai/platform-apis/authentication  
[^4]: AI Video APIs for Developers - Fal.ai. https://fal.ai/video  
[^5]: Fal.ai Homepage. https://fal.ai/  
[^6]: GenAI API Pricing - Fal.ai. https://fal.ai/pricing  
[^7]: Terms of Service - Fal.ai. https://fal.ai/terms  
[^8]: Quickstart - Fal.ai Docs. https://docs.fal.ai/model-apis/quickstart  
[^9]: Introduction to Model APIs - Fal.ai Docs. https://docs.fal.ai/model-apis  
[^10]: Model search - Fal.ai Docs. https://docs.fal.ai/platform-apis/v1/models  
[^11]: Key-Based Authentication - Fal.ai Docs. https://docs.fal.ai/model-apis/authentication/key-based  
[^12]: Keeping fal API Secrets Safe - Fal.ai Docs. https://docs.fal.ai/model-apis/real-time/secrets  
[^13]: Manage Secrets Securely - Fal.ai Docs. https://docs.fal.ai/serverless/deployment-operations/manage-secrets-securely  
[^14]: Add fal.ai to your Next.js app - Fal.ai Docs. https://docs.fal.ai/model-apis/integrations/nextjs  
[^15]: Add fal.ai to your Next.js app (Vercel) - Fal.ai Docs. https://docs.fal.ai/model-apis/integrations/vercel  
[^16]: Queue API - Fal.ai Docs. https://docs.fal.ai/model-apis/model-endpoints/queue  
[^17]: Webhooks - Fal.ai Docs. https://docs.fal.ai/model-apis/model-endpoints/webhooks  
[^18]: Synchronous Requests - Fal.ai Docs. https://docs.fal.ai/model-apis/model-endpoints/synchronous-requests  
[^19]: WebSockets - Fal.ai Docs. https://docs.fal.ai/model-apis/model-endpoints/websockets  
[^20]: Server-side integration API - Fal.ai Docs. https://docs.fal.ai/model-apis/model-endpoints/server-side  
[^21]: Google Veo 3 API - Fal.ai. https://fal.ai/models/fal-ai/veo3/api  
[^22]: Wan-2.1 Text-to-Video API - Fal.ai. https://fal.ai/models/fal-ai/wan-t2v/api  
[^23]: Image to Video - PixVerse v3.5 - Fal.ai. https://fal.ai/models/fal-ai/pixverse/v3.5/image-to-video  
[^24]: Seedance 1.0 Pro - Fal.ai. https://fal.ai/models/fal-ai/bytedance/seedance/v1/pro/image-to-video  
[^25]: Vidu Start End to Video API - Fal.ai. https://fal.ai/models/fal-ai/vidu/start-end-to-video/api  
[^26]: Veo 3.1 Fast - First-Last-Frame-to-Video API - Fal.ai. https://fal.ai/models/fal-ai/veo3.1/fast/first-last-frame-to-video/api  
[^27]: Luma Ray 2 Modify - Video to Video API - Fal.ai. https://fal.ai/models/fal-ai/luma-dream-machine/ray-2/modify/api  
[^28]: Vidu Q1 Text-to-Video API - Fal.ai. https://fal.ai/models/fal-ai/vidu/q1/text-to-video/api  
[^29]: Pricing - Fal.ai Docs. https://docs.fal.ai/platform-apis/v1/models/pricing  
[^30]: Estimate cost - Fal.ai Docs. https://docs.fal.ai/platform-apis/v1/models/pricing/estimate  
[^31]: fal-js GitHub. https://github.com/fal-ai/fal-js  
[^32]: fal JavaScript API Reference. https://fal-ai.github.io/fal-js/reference  
[^33]: fal Python Client API Reference. https://fal-ai.github.io/fal/client  
[^34]: fal-swift Swift Package Index. https://swiftpackageindex.com/fal-ai/fal-swift/documentation/falclient  
[^35]: fal-java API Reference. https://fal-ai.github.io/fal-java/fal-client/index.html  
[^36]: fal-client Kotlin API Reference. https://fal-ai.github.io/fal-java/fal-client-kotlin/fal-client-kotlin/ai.fal.client.kt/index.html  
[^37]: fal_client Dart/Flutter API Reference. https://pub.dev/documentation/fal_client/latest  
[^38]: fal-ai-community/video-generator-demo (GitHub). https://github.com/fal-ai-community/video-generator-demo  
[^39]: Fal.ai Status. https://status.fal.ai/  
[^40]: Video As Prompt API - Fal.ai. https://fal.ai/models/fal-ai/video-as-prompt/api  
[^41]: Video Upscaler API - Fal.ai. https://fal.ai/models/fal-ai/video-upscaler/api  
[^42]: Video Understanding API - Fal.ai. https://fal.ai/models/fal-ai/video-understanding/api  
[^43]: Deploy a Text-to-Video Model - Fal.ai Docs. https://docs.fal.ai/serverless/tutorials/deploy-text-to-video-model  
[^44]: Changelog - Fal.ai Docs. https://docs.fal.ai/changelog