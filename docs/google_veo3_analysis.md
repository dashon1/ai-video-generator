# Google Veo 3 Video Generation API: End-to-End Technical Analysis, Access, Pricing, and Implementation Guide

## Executive Summary

Google’s Veo family is a set of video generation models accessible via two first-party developer surfaces: the Gemini Developer API (Gemini API) and Google Cloud Vertex AI. As of November 2025, Veo 3.1 (preview) and Veo 3 are available for programmatic use, with Veo 3 Fast positioned for speed- and cost-sensitive applications. The models produce up to 8-second clips at 24 frames per second with native audio generation, support 16:9 and 9:16 aspect ratios, and offer advanced features such as video extension, frame interpolation, and image-based direction in Veo 3.1. Pricing is charged per second of output, with lower rates for Fast variants. Billing applies only to successful generations. Rate limits are tiered by project usage and are more restrictive for preview models. Access is available through paid tiers, and certain preview or region-specific configurations may require allowlisting or elevated quotas. All generated videos include an imperceptible SynthID watermark, and generated content is retained for a limited window (e.g., two days) for download by clients.

Actionable takeaways for engineering leaders and developers:
- Choose Veo 3.1 when you need the highest fidelity, better prompt adherence, and richer native audio/dialogue. Choose Veo 3 for stable, production-grade generation. Use Veo 3 Fast when throughput and cost matter more than marginal quality.
- Architect for asynchronous operations: submit jobs, poll operation status, and download assets within the retention window. Use storage URIs for scalable delivery and cost control.
- Plan budgets and throughput around per-second pricing and tiered rate limits. Request higher tiers early if your workload demands it.
- Enforce safety policies, including person generation controls by region, and be prepared for safety-related blocks and non-billed failures.

To orient quickly across model variants, the following snapshot captures availability, expected quality/control, and indicative pricing per second.

Table 1. At-a-glance model snapshot
| Model | Availability (Nov 2025) | Audio support | Typical resolution options | Indicative quality/control | Indicative price (USD/sec) |
|---|---|---|---|---|---|
| Veo 3.1 (preview) | Paid tier, preview; Gemini API | Native audio and dialogue | 720p, 1080p (8s only) | Highest realism, prompt adherence; extension, interpolation, up to 3 reference images | 0.40 (Standard), 0.15 (Fast) |
| Veo 3 | Stable in Gemini API; available in Vertex AI | Native audio | 720p, 1080p (configurable) | High quality; production-grade | 0.40 (Standard), 0.15 (Fast) |
| Veo 3 Fast | Stable in Gemini API; available in Vertex AI | Native audio | 720p, 1080p (configurable) | Faster, cost-efficient; slightly lower fidelity vs Veo 3 | 0.10 (video), 0.15 (video+audio) |
| Veo 2 | Available via Vertex AI | Silent (no audio) | Typically 720p | Baseline generation; interpolation in some variants | Not covered in this guide |

The pricing figures for Veo 3/3 Fast in the table reflect Vertex AI’s current published rates; the Gemini API’s paid tier lists Veo 3.1 and Veo 3 rates per second with billing only on success.[^7][^8][^1][^2]

## Model Landscape and Capabilities

The Veo lineup now spans Veo 3.1 (preview), Veo 3, Veo 3 Fast, and Veo 2. Veo 3.1 introduces more realistic visuals, tighter prompt adherence, and richer native audio and dialogue compared to Veo 3, alongside advanced creative controls such as image-based direction with up to three reference images, clip extension, and interpolation between a provided first and last frame. Veo 3 Fast prioritizes speed and cost-efficiency, while Veo 2 provides a baseline generation capability in Vertex AI with no native audio. Across all Veo 3 models, output is generated at 24 frames per second.[^2][^6][^4]

The models support text-to-video and image-to-video modalities, with Veo 3.1 adding video-to-video extension and frame-specific generation. Veo 3 models can generate videos with native audio; Veo 2 does not. Duration support typically includes 4, 6, and 8 seconds; for advanced features in Veo 3.1 (extension, interpolation, reference images), 8 seconds is required, and 1080p is available for 8-second clips. Extension inputs must be Veo-generated, with length and resolution constraints.[^2][^3]

To clarify the differences, the following matrix summarizes capabilities, duration options, audio support, and resolution by model.

Table 2. Capabilities matrix across Veo models
| Capability | Veo 3.1 (preview) | Veo 3 | Veo 3 Fast | Veo 2 |
|---|---|---|---|---|
| Text-to-video | Yes | Yes | Yes | Yes |
| Image-to-video | Yes | Yes | Yes | Yes |
| Video-to-video (extension) | Yes (Veo-generated inputs) | Limited by model/version | Limited by model/version | Limited by model/version |
| Interpolation (first/last frame) | Yes | Supported in some variants | Supported in some variants | Supported in some variants |
| Reference images (up to 3) | Yes | Not in 3.0; check variant | Not in 3.0; check variant | Style/asset images in exp/preview |
| Native audio (dialogue, SFX) | Yes | Yes | Yes | No |
| Frame rate | 24 fps | 24 fps | 24 fps | 24 fps |
| Duration options | 4, 6, 8 s (8 s for extension/interpolation/references) | 4, 6, 8 s | 4, 6, 8 s | Typically 5–8 s |
| Resolution options | 720p; 1080p (8 s only) | 720p; 1080p (16:9) | 720p; 1080p (16:9) | Typically 720p |

As shown above, Veo 3.1’s advanced features are optimized for narrative control, character consistency, and scene continuity. The need to set 8 seconds for those features is an important constraint that affects both cost and rate-limit planning.[^2][^3]

### Model Variants and When to Use Them

Use Veo 3.1 (preview) when you need maximum realism, better prompt adherence, or advanced creative tools such as reference image guidance, interpolation, or video extension with native audio and dialogue. Choose Veo 3 for stable, production-grade generation with high visual fidelity and audio. Use Veo 3 Fast when you need faster turnaround and lower cost, and you can tolerate minor trade-offs in quality or control. Veo 2 remains relevant for Vertex AI-only use cases that do not require native audio.[^2][^4]

## Access, Availability, and Regional Considerations

Veo 3.1 (preview) is available through the Gemini API’s paid tier, while Veo 3 and Veo 3 Fast are stable in the Gemini API and available in Vertex AI. Veo 2 is accessible via Vertex AI. Some preview models or configurations may require allowlisting; developers have reported an application process through Google Cloud Console for certain preview entries. For person generation, regional policies apply: in the European Union, United Kingdom, Switzerland, and MENA regions, Veo 3 enforces “allow_adult” only, and Veo 2 defaults to “dont_allow.”[^2][^5][^3][^10]

Before building, confirm your project’s eligibility and tier status, especially for preview variants. The following checklist can accelerate onboarding.

Table 3. Access checklist
| Surface | Prerequisites | Required steps |
|---|---|---|
| Gemini API (Veo 3.1/3/3 Fast) | Paid tier, project with billing | Obtain API key; verify tier; set usage monitoring; test with minimal job |
| Vertex AI (Veo 3/3 Fast, Veo 2) | Google Cloud project, IAM roles, regional endpoint | Configure Application Default Credentials; request allowlist if applicable; test LRO flow |
| Regional person generation | Project region selection | Apply personGeneration defaults by region; review compliance with local policy |

### Gemini API (Veo 3.1/3/3 Fast)

For the Gemini API, create a paid-tier API key and verify project tier eligibility. Preview models may carry more restrictive rate limits and evolving behaviors. Plan to poll operation status for asynchronous jobs and to download outputs within the documented retention window.[^2][^7][^8]

### Vertex AI (Veo 3/3 Fast, Veo 2)

On Vertex AI, use Application Default Credentials (ADC) and bearer tokens. Calls target region-specific endpoints and follow a long-running operation pattern. Confirm the region and model version in your project, and adhere to Vertex AI quotas and system limits.[^3][^11]

## Authentication and Security

Gemini API supports API key–based authentication and OAuth, with guidance to store secrets securely, restrict keys, and monitor usage. Vertex AI uses ADC and bearer tokens obtained via standard Google Cloud auth flows. For enterprise environments, apply least-privilege IAM roles, key restrictions, secret management, and audit trails.[^2][^3][^11]

Table 4. Auth methods by platform
| Platform | Primary auth | Typical headers | Setup steps | Common pitfalls |
|---|---|---|---|---|
| Gemini API | API key; OAuth | x-goog-api-key; Authorization: Bearer | Create paid-tier key; restrict origins/IP; store securely; rotate | Hard-coded keys; insufficient tier; misconfigured restrictions |
| Vertex AI | ADC; bearer token | Authorization: Bearer | Set ADC via gcloud or workload identity; ensure region | Missing roles; stale token; wrong region in endpoint |

## API Surfaces and Endpoints

Gemini API exposes Veo models through a standard content generation surface with asynchronous operation handling. Vertex AI provides explicit long-running operation endpoints for generation and status polling. Choose the surface based on your existing architecture, security posture, and where your quotas and billing are managed.

Table 5. Endpoint summary
| Platform | Operation | Method | Path (schematic) | Purpose |
|---|---|---|---|---|
| Gemini API | Generate video (async) | POST | /v1beta/models/MODEL:generateContent | Submit video generation job |
| Gemini API | Operation status | GET | /v1beta/projects/PROJECT/locations/global/operations/OPERATION | Poll job status |
| Vertex AI | Generate video (LRO) | POST | /v1/projects/PROJECT/locations/LOCATION/publishers/google/models/MODEL:predictLongRunning | Submit long-running job |
| Vertex AI | Poll operation | POST | /v1/projects/PROJECT/locations/LOCATION/publishers/google/models/MODEL:fetchPredictOperation | Retrieve job status and results |

### Gemini API: Endpoint Shape and Operation Flow

Jobs are submitted to the model’s generateContent surface and return an operation handle. Polling continues until completion, at which point the response includes asset URIs or embedded data. Client libraries and REST patterns are supported.[^2][^13]

### Vertex AI: Endpoint Shape and Operation Flow

Submit jobs to the predictLongRunning endpoint and poll using fetchPredictOperation. Responses may include filtered-count metrics and asset URIs; when a storage URI is supplied, outputs are written to Cloud Storage rather than returned inline.[^3]

## Request Formats and Input Parameters

Veo requests comprise instances (prompt, image, lastFrame, video, referenceImages, mask where supported) and parameters (aspectRatio, resolution, durationSeconds, personGeneration, negativePrompt, seed, sampleCount, storageUri, and audio-related toggles). The exact schema differs slightly between Gemini API and Vertex AI, but the conceptual model is consistent. MIME types and storage URIs must be correctly specified to avoid payload or retrieval errors.[^2][^3]

Table 6. Parameter crosswalk: Gemini API vs Vertex AI
| Concept | Gemini API | Vertex AI | Notes |
|---|---|---|---|
| Prompt | prompt (string) | prompt (string) | Required for text-to-video; optional if image is provided |
| Negative prompt | negativePrompt | negativePrompt | Encourages content to avoid |
| Image input | image (Image) | image (bytesBase64Encoded or gcsUri + mimeType) | Image-to-video guidance |
| Last frame | lastFrame (Image) | lastFrame (bytesBase64Encoded or gcsUri + mimeType) | Interpolation between image and lastFrame |
| Video extension | video (Video) | video (bytesBase64Encoded or gcsUri + mimeType) | Extend Veo-generated clips |
| Reference images | referenceImages (up to 3) | referenceImages (asset/style; mimeType) | Veo 3.1: content/character guidance; style not in 3.1 |
| Aspect ratio | aspectRatio: 16:9, 9:16 | aspectRatio: 16:9, 9:16 | Defaults to 16:9 |
| Resolution | resolution: 720p, 1080p | resolution: 720p, 1080p | 1080p for 8s clips; 16:9 only |
| Duration | durationSeconds: 4, 6, 8 | durationSeconds: 4, 6, 8 (Veo 2: 5–8) | 8s required for extension/interpolation/references |
| Person generation | personGeneration | personGeneration | Regional defaults apply |
| Seed | seed | seed (uint32) | Improves reproducibility; not guaranteed |
| Sample count | n/a | sampleCount (1–4) | Number of outputs per request |
| Storage URI | n/a or download flow | storageUri (gs://…) | Writes results to Cloud Storage |
| Audio generation | generateAudio (where supported) | generateAudio (Veo 3 models) | Veo 2 has no audio |

Two additional parameter tables clarify constraints and behavior.

Table 7. Duration, resolution, and aspect ratio constraints
| Model | Durations | Resolution | Aspect ratios | Special rules |
|---|---|---|---|---|
| Veo 3.1 (preview) | 4, 6, 8 s | 720p; 1080p (8 s only) | 16:9, 9:16 | Extension/interpolation/referenceImages require 8 s; references require 16:9 |
| Veo 3 | 4, 6, 8 s | 720p; 1080p (16:9) | 16:9, 9:16 | Audio supported; fast variant optimizes cost/speed |
| Veo 3 Fast | 4, 6, 8 s | 720p; 1080p (16:9) | 16:9, 9:16 | Lower price; suitable for rapid iteration |
| Veo 2 | 5–8 s | Typically 720p | 16:9, 9:16 (720p) | Silent video; interpolation/masking in some variants |

Table 8. Audio and extension constraints
| Feature | Veo 3.1 | Veo 3 | Veo 3 Fast | Veo 2 |
|---|---|---|---|---|
| Native audio | Yes (default on) | Yes | Yes | No |
| Extension input | Veo-generated video; up to 141 s total | Model/version dependent | Model/version dependent | Model/version dependent |
| Extension resolution | 720p only | 720p | 720p | N/A |
| Interpolation (first/last frame) | Yes | Supported in some variants | Supported in some variants | Supported in some variants |
| Reference image count | Up to 3 (16:9) | Not in 3.0 | Not in 3.0 | Style/asset in exp/preview |

The constraints emphasize why many production workflows standardize on 8 seconds, 16:9, and 720p for extension, and reserve 1080p for final assets. This combination balances fidelity, cost, and available features.[^2][^3]

## Pricing and Cost Planning

Per-second pricing is the primary cost driver. Vertex AI lists Veo 3 and Veo 3 Fast at $0.40 and $0.15 per second respectively for video with audio, and $0.20 and $0.10 per second for video without audio. The Gemini API paid tier lists Veo 3.1 and Veo 3 at $0.40 and $0.15 per second respectively (video with audio), billing only on successful generations. Budgeting should assume that failed or blocked generations are not charged, and that preview models may change in behavior and limits.[^7][^8][^1]

To ground planning, the following table consolidates per-second rates and simple examples.

Table 9. Pricing by model, surface, and output type
| Model | Surface | Video (USD/sec) | Video+Audio (USD/sec) | Example 4s | Example 6s | Example 8s |
|---|---|---|---|---|---|---|
| Veo 3.1 (Standard) | Gemini API (paid tier) | N/A (audio included) | 0.40 | $1.60 | $2.40 | $3.20 |
| Veo 3.1 (Fast) | Gemini API (paid tier) | N/A (audio included) | 0.15 | $0.60 | $0.90 | $1.20 |
| Veo 3 | Vertex AI | 0.20 | 0.40 | $0.80 / $1.60 | $1.20 / $2.40 | $1.60 / $3.20 |
| Veo 3 Fast | Vertex AI | 0.10 | 0.15 | $0.40 / $0.60 | $0.60 / $0.90 | $0.80 / $1.20 |
| Veo 2 | Vertex AI | Not covered | Not covered | – | – | – |

Costs scale linearly with duration and with the number of outputs (e.g., sampleCount on Vertex AI). Use resolution judiciously: 1080p is billed at the same per-second rate as 720p but may be restricted to 8-second clips, and is only available on 16:9 for Veo 3/3 Fast. Preview models can have more restrictive rate limits, which can affect throughput and lead to longer queues. When audio is generated, per-second rates apply regardless of resolution.[^7][^8][^1][^2]

## Rate Limits, Quotas, and Throughput Planning

Rate limits in the Gemini API are tiered (Free, Tier 1, Tier 2, Tier 3) and vary by model and usage. Veo models are listed in the multi-modal generation tables with RPM (requests per minute) and RPD (requests per day) limits. Preview models are more restrictive. On Vertex AI, quotas and system limits apply per project and region; administrators can view and request adjustments in the Cloud Console. The practical implication is clear: prototype in lower tiers, but plan to upgrade to higher tiers for production workloads, and implement backoff and batching strategies to keep jobs flowing.[^8][^11]

Table 10. Gemini API rate limits by tier (indicative; Veo models)
| Tier | Veo 3.1 RPM / RPD | Veo 3 RPM / RPD | Veo 3 Fast RPM / RPD | Notes |
|---|---|---|---|---|
| Free | Not listed | Not listed | Not listed | No free tier for Veo models |
| Tier 1 | 2 / 10 | 2 / 10 | 2 / 10 | Preview models often more restrictive |
| Tier 2 | 4 / 50 | 4 / 50 | 4 / 50 | Upgrade based on spend and tenure |
| Tier 3 | 10 / 500 | 10 / 500 | 10 / 500 | May require formal increase request |

RPD quotas reset at midnight Pacific. Limits are applied per project, and upgrades depend on billing account spend and eligibility criteria. While some limits are expressed only in RPM and RPD, treat the job’s inherent latency as a major determinant of throughput: Veo generations can take from seconds to minutes depending on load and configuration.[^8]

## Outputs, Storage, Retention, and Watermarking

Outputs can be returned inline as base64-encoded data or written to a storage URI (e.g., gs://bucket/path). Inline delivery is simple for small volumes but can increase client-side storage and bandwidth costs. Storage URIs scale better and simplify delivery pipelines and archival. Generated videos are retained server-side for a limited time (e.g., two days) and must be downloaded before cleanup; extended videos are treated as new generations for retention purposes. All videos are watermarked using SynthID, Google’s technology for labeling AI-generated content, and verification tools are available.[^2][^3][^14][^15]

Operation responses may include safety filtering metrics such as raiMediaFilteredCount and raiMediaFilteredReasons, which provide visibility into content moderation outcomes. Plan to log and review these fields for compliance and product feedback loops.[^3]

## Implementation Patterns and Example Workflows

Most production deployments follow a consistent pattern: submit an asynchronous job, poll for completion, and download assets within the retention window. This pattern is identical in spirit across Gemini API and Vertex AI, even though the method names differ. For image-to-video, use an initial image and optionally specify lastFrame for interpolation. For video-to-video, extend previously generated Veo videos and respect input constraints. For reference-image guidance (Veo 3.1), supply up to three images to preserve character or product appearance, noting that 8 seconds and 16:9 are required.

To get started quickly, leverage the official Colab for Veo 3 on Vertex AI, the Gemini API quickstart repository, and the Gemini Cookbook for examples in Python, JavaScript, and REST.[^17][^16][^13][^2]

Table 11. Feature-to-parameter mapping for common patterns
| Pattern | Required parameters | Optional parameters | Notes |
|---|---|---|---|
| Text-to-video | prompt | negativePrompt, aspectRatio, resolution, durationSeconds, seed, personGeneration | 24 fps; audio by default for Veo 3 models |
| Image-to-video | image, prompt | lastFrame, aspectRatio, resolution, durationSeconds, seed, personGeneration, resizeMode (Vertex AI) | Use lastFrame to interpolate between two images |
| Extension | video (Veo-generated), prompt | aspectRatio, durationSeconds, resolution (720p only for extension) | Inputs must be Veo-generated; max total length constraints apply |
| Reference-image guidance | referenceImages (up to 3), prompt | aspectRatio (16:9), durationSeconds (8), resolution, seed, personGeneration | Veo 3.1 only; preserves subject appearance |

### Text-to-Video (Simple Generation)

Begin with a clear, cinematic prompt that describes subject, camera motion, lighting, and style. Choose an aspect ratio aligned to your distribution channel—16:9 for landscape and 9:16 for portrait. Start with 4–6 seconds for rapid iteration; increase to 8 seconds when you need advanced features. Use negative prompts to avoid common artifacts and set a seed to improve reproducibility across runs.[^2]

### Image-to-Video and Interpolation

Provide an initial image and, optionally, a lastFrame image to fill the sequence between the two. Interpolation is effective for transitions and guided motion. Respect the requirement that interpolation, reference images, and extension features run at 8 seconds and 16:9 for Veo 3.1.[^2][^3]

### Video Extension

Extend previously generated Veo clips by supplying the prior video and a prompt that describes the continuation. Note the 720p resolution constraint for extension and ensure total input length remains within documented bounds.[^2][^3]

## Safety, Compliance, and Content Policies

Safety filters and memorization checks are applied to mitigate privacy, copyright, and bias risks. Prompts that violate terms or local policy are blocked. The personGeneration setting controls generation of people or faces and is subject to regional defaults, with stricter enforcement in the EU, UK, CH, and MENA regions. For Veo 2, only “dont_allow” and “allow_adult” are available, with “dont_allow” as the default. Finally, be aware that safety blocks or audio processing errors can prevent generation; in such cases, billing does not apply.[^2][^3]

Table 12. Regional personGeneration defaults (indicative)
| Region | Veo 3 | Veo 2 |
|---|---|---|
| EU, UK, CH, MENA | allow_adult only | dont_allow (default), allow_adult available |
| Other regions | allow_adult (default), dont_allow | dont_allow (default), allow_adult available |

## Operational Considerations and Troubleshooting

Latency is variable. Plan for minimum generation times measured in seconds and maxima that can extend to several minutes during peak hours. Implement asynchronous polling with exponential backoff and jitter, and set client and server timeouts accordingly. For rate limiting, upgrade your project tier when feasible, request quota increases where available, and batch non-urgent work. Handle safety blocks gracefully, log the filtered reasons, and iterate on prompt wording or image inputs to avoid policy triggers. Ensure outputs are downloaded within retention windows and archived in your own storage for long-term use.[^8][^11][^2]

Table 13. Error-to-resolution matrix
| Error/ondition | Likely cause | Remediation |
|---|---|---|
| 401 Unauthorized | Invalid or missing API key; misconfigured ADC | Verify keys; rotate; set ADC correctly; check headers |
| 429 Rate limit | Project tier cap reached; preview model throttling | Implement backoff; upgrade tier; request quota increase |
| 413 Payload too large | Oversized prompt or reference assets | Shorten prompt; reduce reference images; compress assets |
| Timeout | Long-running job or network instability | Increase timeouts; poll with backoff; monitor region load |
| Safety block | Policy-violating content or audio issues | Adjust prompt; apply negativePrompt; retry without offending terms |
| No output in retention window | Late download or storage misconfiguration | Use storageUri; download early; track operation IDs |

## Appendices

### Appendix A: Model codes and availability

Table 14. Model code list
| Model code | Display name | Availability | Notes |
|---|---|---|---|
| veo-3.1-generate-preview | Veo 3.1 (Standard) | Gemini API (paid preview) | Advanced features; 8s required for extension/interpolation/referenceImages |
| veo-3.1-fast-generate-preview | Veo 3.1 (Fast) | Gemini API (paid preview) | Optimized for speed/cost |
| veo-3.0-generate-001 | Veo 3 (Standard) | Gemini API (stable); Vertex AI | 16:9 1080p available |
| veo-3.0-fast-generate-001 | Veo 3 Fast | Gemini API (stable); Vertex AI | Lower price; faster turnaround |
| veo-2.0-generate-001 | Veo 2 | Vertex AI | Silent video; interpolation/masking in some variants |

### Appendix B: Parameter dictionary (cross-platform)

Table 15. Parameter dictionary
| Parameter | Type | Supported values | Default | Models | Notes |
|---|---|---|---|---|---|
| prompt | string | – | – | All | Required for text-to-video |
| negativePrompt | string | – | – | All | Avoid undesired content |
| image | image object | JPEG, PNG, WebP | – | All | Image-to-video input |
| lastFrame | image object | JPEG, PNG, WebP | – | 3.1, 3.x variants, 2 | Interpolation |
| video | video object | MOV, MPEG, MP4, etc. | – | 3.1, 3.x variants, 2 | Extension input; Veo-generated only |
| referenceImages | list (up to 3) | JPEG, PNG | – | 3.1 | Content/character guidance; 16:9; 8s |
| aspectRatio | string | 16:9, 9:16 | 16:9 | All | Format selection |
| resolution | string | 720p, 1080p | 720p | 3.x | 1080p limited to 8s and 16:9 |
| durationSeconds | integer | 4, 6, 8 (Veo 2: 5–8) | 8 | All | 8s required for advanced features |
| personGeneration | string | allow_adult, dont_allow | allow_adult | All | Region defaults apply |
| seed | integer | 0–4294967295 | – | 3.x | Improves reproducibility |
| sampleCount | integer | 1–4 | 1 | Vertex AI | Number of outputs |
| storageUri | string | gs://bucket/path | – | Vertex AI | Output storage |
| generateAudio | boolean | true, false | true (Veo 3) | 3.x | Not supported by Veo 2 |
| resizeMode | string | pad, crop | pad | Vertex AI (3.x) | Image-to-video scaling |

### Appendix C: Command-line skeletons (conceptual)

These skeletons illustrate the shape of calls; adapt to the official client libraries and REST examples in the references.

- Vertex AI (long-running operation)
  - Submit generation:
    - POST to predictLongRunning with instances (prompt, optional image/lastFrame/referenceImages) and parameters (aspectRatio, resolution, durationSeconds, personGeneration, seed, sampleCount, storageUri).
  - Poll operation:
    - POST to fetchPredictOperation with the operationName; repeat until done is true.
  - Retrieve outputs:
    - Read response videos[].gcsUri or base64 bytes; download from storage if storageUri was provided.[^3]

- Gemini API (asynchronous)
  - Submit generation:
    - POST to model:generateContent with model set to veo-3.x or veo-3.1 variant and config for aspectRatio, resolution, durationSeconds, personGeneration, negativePrompt, and optional reference images or last frame.
  - Poll operation:
    - GET operation status using the returned operation name until completed.
  - Download outputs:
    - Use the provided URIs or inline data within the retention window.[^2][^13]

## Information Gaps and Validation Notes

- Preview versus stable behaviors can evolve quickly; confirm model IDs and availability in your project before committing to production timelines.
- Vertex AI per-model rate limits are not exhaustively published; rely on the quotas system and tiered limits, and test your workload empirically.
- Billing for audio toggles differs across surfaces and historical announcements; current Vertex AI pricing distinguishes video and video+audio, while Gemini API Veo 3.1 and Veo 3 list per-second rates for video with audio.
- Some community guides describe non-first-party providers; treat those as directional only and validate against official docs.
- Region-specific personGeneration defaults can change; verify current policy for your deployment regions and use cases.

## References

[^1]: Build with Veo 3, now available in the Gemini API. https://developers.googleblog.com/en/veo-3-now-available-gemini-api/  
[^2]: Generate videos with Veo 3.1 in Gemini API | Google AI for Developers. https://ai.google.dev/gemini-api/docs/video  
[^3]: Veo on Vertex AI video generation API - Google Cloud Documentation. https://docs.cloud.google.com/vertex-ai/generative-ai/docs/model-reference/veo-video-generation  
[^4]: Veo | Google DeepMind. https://deepmind.google/models/veo/  
[^5]: Veo 3 | Google AI Studio. https://aistudio.google.com/models/veo-3  
[^6]: Introducing Veo 3.1 and advanced capabilities in Flow - The Keyword. https://blog.google/technology/ai/veo-updates-flow/  
[^7]: Vertex AI Pricing | Generative AI on Vertex AI. https://docs.cloud.google.com/vertex-ai/generative-ai/pricing  
[^8]: Gemini Developer API Pricing. https://ai.google.dev/gemini-api/docs/pricing  
[^9]: Rate limits | Gemini API. https://ai.google.dev/gemini-api/docs/rate-limits  
[^10]: Veo 3 allowlist - Google Developer forums. https://discuss.google.dev/t/veo-3-allowlist/190558  
[^11]: Vertex AI quotas and limits - Google Cloud Documentation. https://docs.cloud.google.com/vertex-ai/docs/quotas  
[^12]: Generative AI on Vertex AI quotas and system limits. https://docs.cloud.google.com/vertex-ai/generative-ai/docs/quotas  
[^13]: google-gemini/cookbook - GitHub. https://github.com/google-gemini/cookbook  
[^14]: SynthID - Google DeepMind. https://deepmind.google/technologies/synthid/  
[^15]: SynthID verification platform - Google DeepMind. https://deepmind.google/science/synthid/  
[^16]: Veo 3 & Nano Banana Gemini API Quickstart - GitHub. https://github.com/google-gemini/veo-3-nano-banana-gemini-api-quickstart  
[^17]: Veo 3 Video Generation - Colab - Google. https://colab.research.google.com/github/GoogleCloudPlatform/generative-ai/blob/main/vision/getting-started/veo3_video_generation.ipynb  
[^18]: Veo 3 and Veo 3 Fast – new pricing, new configurations and better resolution. https://developers.googleblog.com/en/veo-3-and-veo-3-fast-new-pricing-new-configurations-and-better-resolution/