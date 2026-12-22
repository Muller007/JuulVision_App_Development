# Contributing

## Working agreement
- Use feature branches and pull requests.
- Keep changes small and explain the reason for each change.
- Add or update tests for behaviour changes.
- Never commit secrets, real client documents or confidential BIM models.
- Database changes must be versioned in `supabase/migrations/`.
- Do not edit production data manually when a migration or controlled admin action is appropriate.

## Branch naming
- `feat/<short-description>`
- `fix/<short-description>`
- `docs/<short-description>`
- `chore/<short-description>`

## Before a pull request
- Run lint, type checks and tests.
- Check authorization for both allowed and denied users.
- Check responsive layouts and keyboard accessibility.
- Document new environment variables and operational requirements.
