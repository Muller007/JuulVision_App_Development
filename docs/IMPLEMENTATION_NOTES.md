# Implementation Notes and Known Gaps

This package is a safe starting point, not a completed security-reviewed product.

Before production:
- Add policies for organization creation and membership onboarding; the initial owner needs a controlled membership bootstrap.
- Restrict organization and project updates to appropriate admin roles, not every member.
- Add explicit document visibility/sharing rules so client members do not automatically see every internal file.
- Add document version and review tables with immutable version records.
- Add Storage bucket policies that check the matching project membership and object path.
- Add audit triggers or trusted service methods for key events.
- Add tests for cross-organization and cross-project access denial.
- Add rate limiting, file type/size validation, malware scanning strategy and retention rules.
- Validate schema and migration against the actual existing prototype before migrating data.
