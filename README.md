# Scope Summit Explorer

AI-powered conference navigator for SCOPE Summit 2026 (Feb 2-5). Helps attendees discover relevant sessions and speakers using semantic search and conversational AI.

## Features

- **AI Chat Assistant** - Ask natural language questions about sessions, speakers, and topics
- **Semantic Search** - Vector-based search using OpenAI embeddings for relevant results
- **Tool-Augmented AI** - LLM decides when to search sessions vs speakers based on query intent
- **Real-time Streaming** - Responses stream in real-time for better UX

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **AI/LLM**: Google Gemini (`gemini-3-flash-preview`) via Vercel AI SDK
- **Embeddings**: OpenAI `text-embedding-3-small` (1536 dimensions)
- **Vector DB**: PlanetScale Postgres with pgvector extension
- **UI**: React, Tailwind CSS, streamdown (markdown rendering)
- **Runtime**: Bun

## Quick Start

```bash
# Install dependencies
bun install

# Set up environment variables (see below)
cp .env.example .env.local

# Run development server
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) and navigate to `/chat`.

## Environment Variables

Create `.env.local` with:

```bash
# PlanetScale Postgres
DB_HOST=your-host.pg.psdb.cloud
DB_PORT=6432
DB_DATABASE=postgres
DB_USERNAME=your-username
DB_PASSWORD=your-password
DATABASE_URL=postgresql://...

# OpenAI (for embeddings)
OPENAI_API_KEY=sk-proj-...

# Google Gemini (for chat)
GOOGLE_GENERATIVE_AI_API_KEY=AIza...
```

## Project Structure

```
/app
  /api/chat/route.ts    # Chat API with tool use
  /chat/page.tsx        # Chat interface page
  /page.tsx             # Landing page
/components
  /chat
    chat-interface.tsx  # Main chat component
    chat-message.tsx    # Message rendering with tool results
    session-card.tsx    # Session result cards
    speaker-card.tsx    # Speaker result cards
/lib
  /db.ts                # Database queries + semantic search
  /embeddings.ts        # OpenAI embedding generation
/scripts
  generate-embeddings.ts # Batch embedding generator
/docs
  DATABASE.md           # Database schema documentation
  DATA_LIMITATIONS.md   # Known data quality issues
```

## API Endpoints

### POST /api/chat

Chat endpoint with tool-augmented AI.

**Request:**
```json
{
  "messages": [
    {
      "id": "1",
      "role": "user",
      "parts": [{ "type": "text", "text": "What sessions cover AI?" }]
    }
  ]
}
```

**Response:** Server-sent events (SSE) stream with UIMessage format.

**Tools available:**
- `searchSessions` - Semantic search for sessions by topic, track, or keywords
- `searchSpeakers` - Semantic search for speakers by name, company, or expertise

## Database

Uses PlanetScale Postgres with pgvector extension for vector similarity search.

**Key tables:**
- `sessions` - 1,244 conference sessions with embeddings
- `speakers` - 695 speaker profiles with embeddings
- `exhibitors` - 306 exhibitor profiles with embeddings

See [docs/DATABASE.md](docs/DATABASE.md) for full schema.

## Scripts

```bash
# Generate embeddings for all records
bun run scripts/generate-embeddings.ts

# Build for production
bun run build

# Type check
bun run lint
```

## Data Source

Data scraped from SCOPE Summit 2026 programme:
- 25 tracks (specialized conference themes)
- 695 speakers (deduplicated)
- 1,244 sessions
- 306 exhibitors

See [docs/DATA_LIMITATIONS.md](docs/DATA_LIMITATIONS.md) for known data quality notes.

## Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────────┐
│   Browser    │────>│  Next.js API │────>│  Google Gemini   │
│   (useChat)  │<────│  /api/chat   │<────│  (streaming)     │
└──────────────┘     └──────┬───────┘     └──────────────────┘
                           │
                     Tool Calls
                           │
                     ┌─────▼─────┐
                     │ pgvector  │
                     │ Semantic  │
                     │  Search   │
                     └───────────┘
```

1. User sends message via `useChat` hook with `DefaultChatTransport`
2. API converts UIMessages to ModelMessages and calls Gemini
3. Gemini decides whether to use `searchSessions` or `searchSpeakers` tools
4. Tool generates embedding and queries pgvector for similar content
5. Results stream back to browser as SSE
6. UI renders text with streamdown and tool results as cards

## License

Private - Delfa AI
