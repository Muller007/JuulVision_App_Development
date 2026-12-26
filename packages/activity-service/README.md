# Shared activity service

The Main App records trusted events after successful business operations; the Executive App reads the same organisation-scoped event stream through authenticated server-side queries.

Controls: derive actor identity from verified session; allowlist event types; validate metadata; make events immutable to application users; enforce organisation/project scope in RLS; do not store secrets or document contents; use cursor pagination and suitable indexes. Never accept actor IDs from untrusted browser input. The Executive App currently contains static demonstration activity only; it is not live integration.
