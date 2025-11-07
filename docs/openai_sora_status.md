# OpenAI Sora: Current Status, Availability, API Access, Features, and Integration Paths (as of Nov 7, 2025)

## Executive Summary

OpenAI’s Sora has entered a new product phase. The Sora 2 model, introduced on September 30, 2025, substantially improves physical realism, controllability, and audio; it underpins both the consumer app and the early developer experiences in the OpenAI API. The consumer app has moved beyond research preview and is now broadly accessible in supported regions, with Android availability confirmed for the United States, Canada, Japan, South Korea, Thailand, Vietnam, and Taiwan. The app includes features such as character cameos, storyboards (beta), and video stitching, and it is gradually enabling broader access and additional options such as purchasing extra usage credits where applicable. These are material steps toward mainstream adoption, though certain features (e.g., character creation and stitching) were not available at Android launch and are listed as in development. [^2][^4][^6][^5]

On the developer side, Sora is accessible in preview through the OpenAI API with two models—sora-2 and sora-2-pro—following an asynchronous job workflow with polling or webhooks. The API documentation provides clear endpoint semantics and guardrails (e.g., age-suitable content, restrictions on copyrighted characters and music, and the non-generation of real people), as well as prompting guidance and programmatic access to thumbnails or spritesheets. In parallel, Microsoft has opened an Azure OpenAI Service preview for Sora video generation in eligible regions and tenants, offering similar asynchronous job orchestration and compliance expectations. These pathways let teams build robust pipelines now, even as broader API general availability (GA), pricing, and rate limits remain pending. [^1][^2][^7][^8][^9][^10]

Top-line recommendations are straightforward. Product and engineering leaders should: (1) build an abstraction layer around rendering so that pipelines can switch between Sora-in-API, Sora-in-app operations, and Azure preview without code changes; (2) instrument webhooks and quality observability early; (3) embed policy and provenance checks into every handoff; and (4) maintain monthly re-checks of official sources, given the pace of change and known information gaps. [^1][^6][^7][^10]

Information gaps remain and should be explicitly acknowledged. OpenAI has not announced a confirmed date for Sora API GA, final per-unit pricing, or rate limits. Detailed regional roll-out dates beyond the announced markets are not disclosed. Enterprise controls (SSO/SCIM, admin policy, audit logs) and long-term regional plans (e.g., EEA/UK) have not been detailed in the cited sources. Teams should plan for these unknowns and avoid hardwiring assumptions into critical paths. [^1][^2][^6][^7][^9]


## What Sora Is: Model Evolution and Core Capabilities

Sora began as a research preview of a text-to-video system capable of generating up to roughly a minute-long clips with strong visual fidelity and prompt adherence. With Sora 2, OpenAI positions the model as a significant step-change in video and audio generation: more physically accurate, more controllable, and designed for multi-shot continuity and coherent world simulation. The advancement is not only in quality but also in the sound dimension: Sora 2 can produce synchronized dialogue and sound effects and can render complex soundscapes with cinematic realism. [^2][^3]

The Sora 2 system card underscores a world-simulation framing: the model is trained to understand 3D space, motion, and scene continuity and can simulate failure modes in addition to success cases, which supports more dependable physical behavior in outputs. In practical terms, that means improved camera motion, object interactions, and environmental dynamics, all of which are critical when creators specify intricate shots or multi-step sequences. [^2][^18]

The consumer app, powered by Sora Turbo, complements the model by prioritizing speed and accessibility, supporting up to 1080p resolution, up to 20-second outputs, and flexible aspect ratios (widescreen, vertical, square). It also introduces creative tools like storyboards (beta), cameos, stitching, and community feeds, plus safety controls and provenance (C2PA) with visible watermarking by default. These features close the loop between raw generation and editorial craft, allowing creators to plan, iterate, and assemble clips into longer narratives. [^3][^4][^6]

To situate these milestones, Table 1 outlines the major release moments and their significance.

To illustrate this trajectory, the following table summarizes the key milestones and what they enable.

| Date | Milestone | What Changed | Source |
|---|---|---|---|
| Feb 2024 | Initial Sora research preview | Text-to-video generation shown; research-only access | [^3] |
| Dec 9, 2024 | Sora Turbo (consumer app) leaves research preview | Faster experience; up to 1080p and 20s; widescreen/vertical/square; C2PA and visible watermarks by default; app-level safety controls | [^3] |
| Sep 30, 2025 | Sora 2 announced | Major gains in physical realism, controllability, and audio; supports cameos, storyboards (beta), and multi-shot continuity | [^2] |
| Oct 15, 2025 | Storyboards (beta) | Frame-by-frame control for Sora 2 on web, first for Pro users | [^6] |
| Oct 29, 2025 | Character cameos and video stitching | New creation and assembly features in Sora app/web | [^6] |
| Nov 4, 2025 | Android app launch in new markets | Android release across U.S., Canada, Japan, Korea, Thailand, Vietnam, Taiwan; some features not yet available at launch | [^4][^6][^5] |

The main takeaway is that OpenAI has moved rapidly from research to a consumer product with increasingly expressive tools, while simultaneously building out an API preview for developers. This dual track has practical benefits: consumer features inform prompt and storyboard patterns that translate well to API workflows, and API access enables integration into back-end systems and production pipelines.

### Sora 2 vs Original Sora

Where the original Sora demonstrated promising text-to-video quality, Sora 2 elevates the experience with stronger physics, higher controllability, and synchronized audio. Sora 2 is explicitly positioned as a “flagship” model for video and audio generation—able to follow intricate instructions across multiple shots, maintain world state, and produce cohesive sequences with realistic sound. This controllability and continuity matter in production environments, where creators need consistent behavior across cuts and camera moves. [^2][^3]

### Consumer App Features and Safety

The consumer app and sora.com expose approachable tools—storyboards (beta) for shot planning, cameos for reusing specific characters or likenesses, and stitching for assembling multiple clips into longer narratives. These features are coupled with visible watermarks and C2PA provenance metadata by default, and OpenAI indicates blocking of harmful content categories. The app includes defaults and permissions oriented toward younger users, with stricter controls for teen cameos and parental management through ChatGPT. The app’s “Featured” and “Recent” feeds create a social context, while recommender algorithms are designed to prioritize creation inspiration over passive consumption. [^3][^4][^6]

OpenAI’s release notes and media coverage also clarify rollout patterns and caveats. For example, at Android launch on November 4, 2025, features such as creating characters, stitching, and the ability to purchase additional videos beyond included limits were not available but are listed as in development. That kind of phased enablement is consistent with the way OpenAI has staged other product features. [^6][^5]


## Current Availability and Access Pathways

As of early November 2025, Sora is broadly available in the consumer app across multiple regions, with Android now joining iOS. The company has signalled ongoing, time-limited expansions and indicates that it is gradually enabling access in markets where Sora is available. Simultaneously, developer access is available in preview through two routes: the OpenAI API and the Azure OpenAI Service preview for eligible tenants and regions. [^2][^4][^5][^6][^7][^8][^9]

To clarify the current landscape, Table 2 compares the app and API channels.

Before diving into the details, the following matrix summarizes where and how teams can access Sora today.

| Access Path | Who Can Use It | Regions | How to Start | Current Status | Notes | Source |
|---|---|---|---|---|---|---|
| Sora app (iOS/Android) and sora.com | Consumers in supported markets | U.S., Canada, Japan, South Korea, Thailand, Vietnam, Taiwan (Android launch list) | Download the app or use sora.com; sign in with a ChatGPT account | Available; gradual enablement; some features (e.g., character creation, stitching, purchasing extra usage) not available at Android launch | Includes storyboards (beta), cameos, stitching; visible watermarks and C2PA by default | [^4][^6][^5] |
| OpenAI API (Preview) | Developers with API access | Global where OpenAI API is available; subject to policy | Obtain API key; follow async job flow with polling or webhooks | Preview | Models: sora-2 (speed) and sora-2-pro (higher quality); guardrails enforced | [^1] |
| Azure OpenAI Service (Preview) | Eligible Azure tenants in supported regions | Region availability varies; check Microsoft Learn | Request/enable preview; follow Azure’s async job flow | Preview | Similar async pipeline; region support differs by tenant/resource | [^7][^8][^9] |

The key point is that product teams can begin building now via the OpenAI API preview or Azure preview, while consumer teams can use the app for creative exploration and operations. For global organizations, Azure’s preview may provide a path where OpenAI API enablement is pending or where existing governance processes favor Azure.

### Consumer App Access (iOS/Android and web)

The consumer app is the fastest way to evaluate Sora’s creative tools. Android availability was confirmed on November 4, 2025, in the U.S., Canada, Japan, South Korea, Thailand, Vietnam, and Taiwan. The app introduces features such as storyboards (beta), cameos, stitching, and leaderboards, with a roadmap to additional controls like purchasing extra usage credits. OpenAI emphasizes safety defaults and provenance: visible watermarks and C2PA metadata are applied by default, and content boundaries are enforced. [^4][^6][^5]

### OpenAI API (Preview) Access

Developers with API access can programmatically generate videos through a structured set of endpoints. The workflow is asynchronous: submit a job, poll for status or receive a webhook, then download the completed asset. The documentation describes two model classes—sora-2 for speed and iteration, and sora-2-pro for higher quality and more stable, production-grade outputs—alongside explicit guardrails (e.g., age-suitable content only, no copyrighted characters or music, and no real people). Reference inputs and remix operations are supported, and download URLs are time-limited. [^1]

### Azure OpenAI Service (Preview) Access

Azure offers a Sora video generation preview in supported regions and for eligible tenants. The integration mirrors the OpenAI API pattern—submit job, poll status, store and deliver outputs—while inheriting Azure’s governance, identity, and resource controls. Region availability varies, and organizations should consult Microsoft’s region support matrix to confirm eligibility. [^7][^8][^9]

For teams seeking early developer access, developer community guidance consistently indicates that the Sora API is still in preview and not broadly public; access tends to be phased and may require invitation or eligibility. This is consistent with OpenAI’s historical approach to major new modalities. [^12]


## API Integration Guide (Preview)

A robust integration treats video generation as a durable, asynchronous pipeline. The OpenAI API exposes a concise set of endpoints for creating videos, checking status, downloading assets, listing history, and deleting records. Webhooks are the recommended production mechanism for completion notifications; polling remains useful for backfills, human-in-the-loop flows, and contingency checks. [^1][^10]

To ground the implementation, Table 3 summarizes the endpoints, and Table 4 compares model options.

To make the interface concrete, the following table maps the core endpoints and their purpose.

| Endpoint | Verb | Purpose | Key Parameters / Notes | Source |
|---|---|---|---|---|
| /videos | POST | Create a new render job from a prompt or reference | model (sora-2, sora-2-pro), prompt, size, seconds, input_reference (optional) | [^1] |
| /videos/{video_id} | GET | Poll job status | Statuses: queued, in_progress, completed, failed | [^1] |
| /videos/{video_id}/content | GET | Download completed asset | variant: video (default MP4), thumbnail (e.g., WEBP), spritesheet (e.g., JPG) | [^1] |
| /videos | GET | List videos | limit, after, sort (e.g., asc) | [^1] |
| /videos/{video_id} | DELETE | Delete a video | Removes from OpenAI storage | [^1] |
| /videos/{remix_video_id}/remix | POST | Remix a completed video | Provide a new prompt for targeted adjustments | [^1] |

For model selection, Sora 2 offers a pragmatic trade-off space. The following comparison highlights when to prefer each model.

| Model | Primary Use | Quality vs Speed | Cost Implication | When to Use | Source |
|---|---|---|---|---|---|
| sora-2 | Exploration, rapid iteration, rough cuts | Optimized for speed; good quality quickly | Lower relative cost | Social clips, prototypes, prompt exploration | [^1] |
| sora-2-pro | Production-grade output | Higher quality; longer render times | More expensive | Marketing assets, high-res cinematic footage, critical precision | [^1] |

In production, treat job orchestration as a first-class concern. The lifecycle in Table 5 provides a compact map from submission to archival and observability.

To operationalize quality and reliability, the following pipeline lifecycle can serve as a checklist.

| Lifecycle Stage | What Happens | Operational Guidance | Source |
|---|---|---|---|
| Submit | Create job via POST /videos | Ensure idempotency; record job_id; validate prompt against guardrails | [^1] |
| Monitor | Poll GET /videos/{id} or receive webhooks | Use webhooks in production; poll with backoff as fallback; surface progress in UI | [^1][^10] |
| Download | Fetch MP4 via GET /videos/{id}/content (variant optional) | Respect time-bound URLs; stream to storage; verify checksum | [^1] |
| Transcode | Create mezzanine and review proxy | Preserve watermarks and C2PA; avoid metadata stripping | [^3] |
| QA | Review motion, audio sync, readability, artifacts | Define acceptance criteria; log issues and prompt variants | [^1] |
| Deliver | Publish via CDN with signed URLs | Implement expiring links; record viewer logs and consent status | [^1] |
| Archive | Store originals and derivatives | Enforce retention and encryption; retain provenance metadata | [^1][^3] |
| Observe | Metrics, alerts, retries | Track refusal rate, latency, manual touch time; backoff on load | [^1] |

### Authentication and Access Control

All API calls use bearer authentication with an OpenAI API key. Use environment-scoped keys and rotate them on a defined cadence. When webhooks are enabled, treat the endpoint as sensitive: restrict ingress, validate origins, and log all event handling. Apply least-privilege access to any internal tools that manage or review video jobs. [^1][^10]

### Asynchronous Job Handling and Webhooks

Video generation takes minutes and varies with model, load, and resolution. Production systems should rely on webhooks for completion and failure events and reserve polling for backfills and troubleshooting. On receiving an event, download assets promptly (download URLs expire), store originals and proxies, and preserve watermarks and C2PA metadata. Align refusal handling with policy: capture the reason, rewrite the prompt, and resubmit when appropriate. [^1][^10]

### Remix, Reference Inputs, and Storyboards

Remix is a targeted adjustment operation designed to preserve structure and continuity while changing a specific element. Reference inputs (e.g., an initial frame image) can anchor composition. In the app, storyboards (beta) let creators plan shots second-by-second; in API workflows, teams can emulate this rigor by encoding scene intents, camera motion, and constraints in structured prompt sheets, enabling repeatable, reviewable generation cycles. [^1][^6]

### Guardrails, Policies, and Refusals

The API enforces explicit guardrails. Content must be suitable for audiences under 18; copyrighted characters and music are disallowed; and real people, including public figures, cannot be generated. Input images with human faces are currently rejected. Avoid uploading sensitive personal data, and ensure prompts and reference materials comply with policy. These rules reduce refusal rates and downstream compliance risk. [^1][^13][^14]


## Pricing and Usage: What’s Known vs Unknown

What is known today is that Sora 2 is accessible in API preview, with sora-2-pro producing higher quality at greater expense and longer render times. The consumer app ties Sora access to ChatGPT subscription tiers and indicates that Sora 2 Pro is available to ChatGPT Pro users on sora.com (and soon in the Sora app). OpenAI has signaled the ability to purchase additional usage credits where applicable, and the app has introduced leaderboards and social features in line with its creation-first philosophy. [^1][^2][^6]

What is not known are final GA pricing, rate limits, quotas, and enterprise controls. Official pages indicate that pricing documentation exists and that billing timing signals have been shared, but specifics may change as the preview evolves. Teams should avoid building hard dependencies on particular price points or quotas and instead design for variability. [^16][^17]

To separate fact from assumption, Table 6 summarizes pricing and usage states.

To clarify decisions, the following table highlights what is confirmed and what remains unsettled.

| Dimension | What’s Known | What’s Unknown / TBD | Source |
|---|---|---|---|
| API Models | sora-2 (speed); sora-2-pro (higher quality, more expensive) | Final GA prices, per-unit rates, overage logic | [^1][^16] |
| App Tiers | Sora 2 Pro included for ChatGPT Pro on sora.com (and soon in app) | Detailed monthly quotas by plan and resolution/duration | [^2] |
| Usage Credits | Option to purchase additional usage in Sora products | Exact credit pricing and whether credits apply across all features | [^6] |
| Rate Limits | Not disclosed in detail for Sora API | GA rate limits, burst rules, and enterprise quotas | [^16][^17] |
| Enterprise Controls | General OpenAI API controls (webhooks, keys) | SSO/SCIM, admin policy, audit logging specifics for Sora GA | [^10][^16] |

The prudent approach is to treat all preview pricing and quotas as provisional, instrument cost observability, and maintain headroom for price or limit changes in post-GA rollouts.


## Compliance, Safety, and Provenance

OpenAI’s content policies explicitly forbid generating sexual deepfakes, content that sexualizes minors, depictions of violence and illegal activities, and other harmful categories. The Sora app and API incorporate these boundaries, default to visible watermarks, and embed C2PA provenance metadata in Sora-generated videos. Teams should preserve this metadata through transcodes and delivery, verify it with C2PA-aware tools, and maintain auditable records of prompts, approvals, and refusal reasons. [^13][^14][^3]

From a governance standpoint, plan for likeness and cameos: enforce consent, record scope and revocation status, and maintain clear permissions for where a cameo may be used. The app’s controls around teen usage and parental overrides should inform internal policies for any consumer-facing experiences that use similar features. [^4][^3]

To translate policy into practice, Table 7 provides a concise matrix.

To operationalize compliance, the following table maps high-risk categories to concrete actions and the evidence to retain.

| Policy Area | Action | Practical Steps | Evidence to Retain | Source |
|---|---|---|---|---|
| Minors and sexual content | Block and report | Reject prompts and inputs; automated filters; human review for edge cases | Moderation logs; prompt versions; rejection reasons | [^13][^14] |
| Copyrighted characters/music | Do not generate | Enforce blocklists; disallow reference assets that imply protected works | Asset provenance; reference source logs | [^1][^13][^14] |
| Real people/public figures | Do not generate | Face detection on inputs; explicit disallow lists | Input scans; enforcement decisions | [^1][^13] |
| Violence/illegal activity | Disallow | Policy checks; escalation paths | Moderation decisions; escalation tickets | [^13][^14] |
| Likeness/cameos | Consent and scope | Capture explicit consent; manage revocation; enforce permissions | Consent records; cameo grants; revocation logs | [^4][^3] |
| Watermarks/C2PA | Preserve | Avoid stripping metadata; verify with C2PA tools | C2PA validation reports; original files | [^3][^14] |

In short, compliance is not a one-time setup; it is an ongoing operational discipline supported by tooling and audit logs.


## Integration Playbooks: Near-Term Paths While API is in Preview

Two pragmatic paths can unblock value during the preview period: an app/sora.com–operated pipeline with human orchestration and an Azure preview integration for organizations that already operate within Azure governance boundaries. Both are temporary bridges to a future GA API, and both can be wrapped behind a common abstraction to insulate product code from engine-specific details. [^7]

Before choosing, it helps to compare these paths at a glance.

To guide decision-making, the following comparison highlights prerequisites, speed to first pipeline, and compliance considerations.

| Track | Prerequisites | Time to First Pipeline | Pros | Cons | Source |
|---|---|---|---|---|---|
| A. App/operated pipeline | Internal job queue, object storage, CDN, operator tooling | 1–2 days | Fast to stand up; aligns with consumer UX; ideal for creative exploration and cameos/storyboards | Human-in-the-loop overhead; limited programmatic control; app feature availability varies | [^7][^6] |
| B. Azure preview | Azure subscription; eligible tenant; supported region; RBAC | 1–3 days (region/tenant dependent) | Enterprise-grade governance; async job model; fits existing Azure estates | Preview variability; region limits; final GA scope uncertain | [^7][^8][^9] |

The most important design move is to isolate “render engine” behind an interface and feature-flag access paths. This keeps your product stable as Sora transitions from preview to GA and as app features roll out regionally.

### Track A: App/Operated Pipeline

A practical, human-in-the-loop pipeline starts with a lightweight job table, an operator console, and a background worker. Scene-by-scene prompt sheets and storyboard references are prepared and peer-reviewed for policy compliance. Operators run generations in the app or on sora.com, then ingest outputs to object storage, transcode to mezzanine and proxy, and deliver via a CDN with signed URLs. Throughout, preserve visible watermarks and C2PA metadata, and run QC against a checklist that includes motion continuity, lip-sync, and audio alignment. [^6][^7][^3]

### Track B: Azure Preview Integration

For organizations with Azure in place, the Azure preview offers a developer-friendly path. Set up resources and permissions, submit asynchronous video jobs, poll for status, and handle refusals and network errors with idempotency and capped backoff. On success, store originals, transcode carefully to preserve provenance, and deliver through the CDN. Always confirm region availability and tenant eligibility via Microsoft Learn; preview features differ by region. [^7][^8][^9]


## Timeline and Scenarios: When Might API GA Occur?

There is no official, confirmed GA date for the Sora API at the time of writing. Nonetheless, the cadence from late 2024 through November 2025—Sora Turbo consumer launch, Sora 2 announcement and app expansion, Android availability, and the steady addition of app features like storyboards, cameos, and stitching—suggests continued momentum. [^3][^2][^4][^6]

In the absence of a public commitment, it is helpful to frame scenarios, not predictions. The purpose is to plan pragmatically, not to forecast precisely. The table below outlines three plausible paths and the corresponding preparation actions.

To organize planning, the following scenarios map milestones to readiness actions.

| Scenario | Indicative Milestones | What It Means | Preparation Actions | Source |
|---|---|---|---|---|
| Early GA (6–8 weeks) | Expanded API access; preview docs folded into GA docs; initial pricing and limits published | Accelerated path to production integration | Finalize abstraction layer; add webhooks; run load tests; cost dashboards | [^1][^10][^16][^17] |
| Mid scenario (Q1 2026) | Broader preview via Azure and OpenAI; app features expanded; pricing and limits clarified | More time to harden pipelines | Mature operator tools (Track A); formalize policy automation; refine QA | [^7][^8][^9][^6] |
| Late scenario (H1 2026) | Gradual expansion; GA pricing and enterprise controls later; app features mature | Extended preview period | Double down on Track A/B; negotiate internal expectations; maintain monthly re-checks | [^6][^7] |

For monitoring, set calendar reminders to re-check: (1) OpenAI’s Sora 2 page, (2) the video generation API guide, (3) Azure region availability and quickstart, and (4) the OpenAI pricing and API pages. [^2][^1][^9][^8][^16][^17]


## Risks, Dependencies, and Mitigations

The most material risks during a preview are policy refusals, evolving features and regional variability, and unknowns in pricing and rate limits. Provenance and watermarking requirements are also easy to overlook in transcodes and delivery pipelines. A structured risk register helps teams maintain control.

To make ownership explicit, the following register enumerates key risks and mitigations.

| Risk | Likelihood | Impact | Mitigation | Owner | Source |
|---|---|---|---|---|---|
| Policy refusals and content takedowns | Medium | Medium–High | Pre-screen prompts; consent workflows; refine camera/scene complexity; store refusal reasons and rewrites | PM/Compliance | [^1][^13][^14] |
| Regional variability and phased feature rollout | High | Medium | Track official lists; use Azure where OpenAI access lags; feature-flag by region | PM/Eng | [^4][^5][^6][^9] |
| Pricing and rate-limit volatility post-GA | Medium | Medium | Abstraction layer; cost dashboards; backoff and batching strategies; headroom in budgets | Eng/Finance | [^16][^17] |
| Watermark/C2PA stripping in transcodes | Medium | Medium | Use C2PA-aware tools; avoid re-encodes that drop metadata; re-ingest from originals | Eng/QA | [^3][^14] |
| Operational latency and user experience | High | Medium | Webhooks; optimistic UI; status polling with backoff; retries and idempotency | Eng | [^1][^10] |
| Governance gaps (SSO/SCIM, audit) | Medium | Medium | Use Azure governance where possible; document compensating controls; review monthly | Security/IT | [^7][^8][^9] |

The central theme is to build flexibility into your architecture and ops. The product is moving quickly; your systems should move with it without overcommitting to any single implementation detail.


## Appendices

### Appendix A: Endpoint Summary and Typical Workflows

- Create: POST /videos with model, prompt, size, seconds, and optional input_reference. [^1]
- Status: GET /videos/{video_id} to poll job state. [^1]
- Download: GET /videos/{video_id}/content with variant for video, thumbnail, or spritesheet. [^1]
- Remix: POST /videos/{remix_video_id}/remix with a targeted prompt. [^1]
- History/List: GET /videos with pagination. [^1]
- Delete: DELETE /videos/{video_id}. [^1]
- Webhooks: Configure and consume completion/failure events for production orchestration. [^10]

Typical workflow: submit → receive webhook or poll → download and store → transcode to proxy → QC → deliver via CDN → archive with provenance.

### Appendix B: API Parameter Glossary and Prompting Tips

To support consistent results, Table 8 summarizes key parameters and the thinking behind them.

| Parameter | Description | Notes | Source |
|---|---|---|---|
| model | The Sora model to use | sora-2 for speed; sora-2-pro for higher quality | [^1] |
| prompt | Natural language description | Include shot type, subject, action, setting, lighting; be specific and coherent | [^1] |
| size | Output resolution | Align with target aspect ratio and delivery constraints | [^1] |
| seconds | Output duration | Balance narrative needs with model stability and cost | [^1] |
| input_reference | Optional image as first frame | Must match target video size; avoid human faces | [^1] |
| variant | Asset type on download | video (default MP4), thumbnail (WEBP), spritesheet (JPG) | [^1] |

Prompting guidance: describe camera motion and lensing, lighting and atmosphere, subject properties and motion, and the intended editorial pacing. Use storyboard-like specificity to improve continuity across shots.

### Appendix C: Checklists

Policy Compliance Checklist
- Verify age suitability and absence of sexual or violent content. 
- Avoid copyrighted characters and music. 
- Do not generate real people or public figures; reject inputs with human faces. 
- Record consent and scope for cameos; enforce revocation. 
- Log moderation decisions, refusal reasons, and prompt rewrites. [^1][^13][^14][^3]

Provenance and Watermark Preservation Checklist
- Confirm visible watermarks and C2PA metadata on ingest. 
- Avoid transcodes that strip metadata; validate with C2PA-aware tools. 
- Store originals; retain copies of approval and consent records. [^3][^14]

Operational Readiness Checklist
- Webhooks configured and tested; fallback polling with backoff. 
- Idempotency keys and retries in place; alerts for failures. 
- CDN configured with signed URLs; access logs collected. 
- Metrics for refusal rate, latency, manual touch time; runbooks for escalations. [^1][^10]


## Acknowledgement of Information Gaps

- No official, confirmed date for Sora API GA. [^1][^2]
- Final per-unit pricing, rate limits, and quotas for the Sora API are not finalized or publicly specified. [^16][^17]
- Detailed regional roll-out dates and eligibility beyond the listed markets are not disclosed. [^4][^5]
- Enterprise controls such as SSO/SCIM, admin policy, and audit logging for the Sora API are not fully documented. [^10][^16]
- Roadmap for EEA/UK availability and the integration with ChatGPT Enterprise/EDU tiers remain unspecified. [^3]
- Long-term content credential strategy (C2PA) and watermark policies beyond defaults require ongoing confirmation. [^3][^14]
- A comprehensive, official SDK and webhook payload schema specifically for Sora (beyond general OpenAI API docs) are not yet published. [^1][^10][^11]


## References

[^1]: Video generation with Sora – OpenAI API. https://platform.openai.com/docs/guides/video-generation  
[^2]: Sora 2 is here | OpenAI. https://openai.com/index/sora-2/  
[^3]: Sora is here – OpenAI. https://openai.com/index/sora-is-here/  
[^4]: Sora – Release Notes | OpenAI Help Center. https://help.openai.com/en/articles/12593142-sora-release-notes  
[^5]: OpenAI launches Sora for Android devices – CNBC. https://www.cnbc.com/2025/11/04/openai-sora-android.html  
[^6]: Sora is now available on Android in the US, Canada, and other regions – TechCrunch. https://techcrunch.com/2025/11/04/sora-is-now-available-on-android-in-the-us-canada-and-other-regions/  
[^7]: Quickstart: Generate video with Sora (preview) – Microsoft Learn. https://learn.microsoft.com/en-us/azure/ai-foundry/openai/video-generation-quickstart  
[^8]: Sora video generation overview (preview) – Microsoft Learn. https://learn.microsoft.com/en-us/azure/ai-foundry/openai/concepts/video-generation  
[^9]: Azure AI Foundry feature availability by region – Microsoft Learn. https://learn.microsoft.com/en-us/azure/ai-foundry/reference/region-support  
[^10]: Webhooks Guide – OpenAI. https://platform.openai.com/docs/guides/webhooks  
[^11]: API Reference: Videos – OpenAI. https://platform.openai.com/docs/api-reference/videos  
[^12]: Is Sora API available now? – OpenAI Developer Community. https://community.openai.com/t/is-sora-api-available-now/1241772  
[^13]: OpenAI Usage Policies. https://openai.com/policies/usage-policies/  
[^14]: Creating images and videos in line with our policies – OpenAI. https://openai.com/policies/creating-images-and-videos-in-line-with-our-policies/  
[^15]: Introducing Sora 2 (YouTube). https://www.youtube.com/watch?v=lEcg6AJ6DVY  
[^16]: Pricing – OpenAI API. https://platform.openai.com/docs/pricing  
[^17]: API Pricing – OpenAI. https://openai.com/api/pricing/  
[^18]: Sora 2 System Card | OpenAI. https://openai.com/index/sora-2-system-card/