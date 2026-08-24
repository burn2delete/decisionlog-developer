# Decision Log developer repository rules

This repository contains public clients and agent integrations for Decision Log. It must never receive private application, database, authentication, billing, deployment, or server implementation code.

## Product invariants

- A recorded Decision is immutable in meaning.
- Changed decisions are new Decision records joined by DecisionSupersession relationships.
- Preserve actor identity, provenance, evidence, current-state retrieval, and auditability.
- Ingestion and AI extraction produce reviewable candidates; clients must not silently activate extracted decisions.
- Keep the product focused on decisions. Do not model tasks, tickets, wiki pages, chat history, or generic notes as decisions.

## Client rules

- Treat `https://www.decisionlog.ai/openapi.json` as the canonical REST contract.
- Send credentials only to the configured Decision Log origin and only over HTTPS, except explicit localhost development.
- Never log, persist, or interpolate API keys into URLs.
- Preserve idempotency keys for retried mutations.
- Surface structured API errors and rate-limit metadata to callers.
- Avoid undocumented endpoints and never infer authorization from identifiers alone.

## Change validation

Run `pnpm build` and `pnpm test`. Keep examples free of real credentials and private tenant identifiers.
