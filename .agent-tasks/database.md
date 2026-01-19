# AGENT C: API ROUTES

You are working in /Users/ainergiz/LocalStorage/Documents/content-machine/scope-summit

**IMPORTANT:** Read `/docs/DATABASE.md` for full schema details and query examples.

## Your Task
Create the database client and API routes. Database tables already exist in PlanetScale Postgres.

## Database Client

Create `/lib/db.ts` - a single client for PlanetScale Postgres:
- Uses `pg` package (already installed)
- Reads from .env.local (DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_DATABASE)
- Exports reusable query functions

Tables that exist:
- `leads` (id, email, role, company, interests JSONB, created_at, last_active)
- `query_logs` (id, lead_id, query, response_summary, created_at)
- `sessions` (id, title, description, track, date, start_time, end_time, room, speakers JSONB, embedding vector(1536))
- `speakers` (id, name, title, company, bio, photo_url, session_ids JSONB, embedding vector(1536))
- `exhibitors` (id, company, booth, description, category, website, logo_url, embedding vector(1536))
- `tracks` (id, name, description, session_count)

## API Routes

Create in `/app/api/`:
1. `auth/register/route.ts` - POST: capture email + preferences, store lead
2. `sessions/route.ts` - GET: list with filters (track, date, search)
3. `speakers/route.ts` - GET: list with filters (company, search)
4. `exhibitors/route.ts` - GET: list with filters (category, search)
5. `search/route.ts` - GET: semantic search across all content types
6. `health/route.ts` - GET: health check for both DBs

## Environment Variables

Create `.env.example`:
```
# PlanetScale
DATABASE_URL=

# Vercel Postgres
POSTGRES_URL=

# OpenAI (for embeddings)
OPENAI_API_KEY=

# Anthropic (for chat)
ANTHROPIC_API_KEY=
```

## Dependencies
Already installed: `pg`, `dotenv`
May need to install: `openai`, `ai`, `@ai-sdk/anthropic` (for chat route later)

## Constraints
- Use types from /src/types/index.ts
- Return proper error responses
- Include TypeScript types for all functions
