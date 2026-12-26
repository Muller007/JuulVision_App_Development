# Activity event contract

The shared TypeScript contract is in `packages/shared-types/src/index.ts`. Each event represents a completed or explicitly recorded business action and is immutable and organisation-scoped. Project scope is nullable only for organisation-level events.

Actor identity comes from a verified session or trusted system identity. Event type is allowlisted. Entity type and ID identify the affected record. Timestamp is server/database generated. Metadata is minimal structured context, never secrets or document contents. The Executive App currently uses static demonstration content; live integration follows schema and RLS review.
