# AGENTS.md

## Ownership

- Frontend tasks may edit only `frontend/`.
- Backend tasks may edit only `backend/`.
- `docs/openapi.yaml` is the shared API contract. Any contract change needs approval from both developers before editing it (and before changing `docs/spec.md` to match).
- Spec and contract changes must stay in sync.

## Stack

- `frontend/`: React, Vite, TypeScript, Tailwind CSS.
- `backend/`: FastAPI, SQLAlchemy, PostgreSQL.

## Scope

- v1 only: GitHub login, project profiles, co-build board, join requests, forks with credits, screenshot feedback comments.
- Do not build a workspace feature.
- Do not build any AI agent feature.

## Docs

- `docs/spec.md`: product scope and behavior.
- `docs/openapi.yaml`: OpenAPI 3.1 API contract.
