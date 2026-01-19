# Database Schema

**Database:** PlanetScale Postgres
**Extension:** pgvector (v0.8.1) for vector similarity search
**Connection:** Via `pg` package, credentials in `.env.local`

## Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    PLANETSCALE POSTGRES                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  PROGRAMME DATA (with embeddings for semantic search)           │
│  ├── sessions    - Conference sessions/talks                    │
│  ├── speakers    - Speaker profiles                             │
│  ├── exhibitors  - Exhibitor/vendor profiles                    │
│  └── tracks      - Conference tracks (30 total)                 │
│                                                                  │
│  USER DATA                                                       │
│  ├── leads       - Email captures + preferences                 │
│  └── query_logs  - Chat query history for analytics             │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Tables

### sessions

Conference sessions/talks. Each session belongs to one track.

```sql
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(500) NOT NULL,
  description TEXT,
  track VARCHAR(200),              -- e.g., "Patient Recruitment", "AI & Technology"
  date DATE,                       -- Session date
  start_time TIME,                 -- e.g., '09:00:00'
  end_time TIME,                   -- e.g., '10:30:00'
  room VARCHAR(100),               -- Room/location name
  speakers JSONB DEFAULT '[]',     -- Array of speaker names: ["John Smith", "Jane Doe"]
  embedding vector(1536),          -- OpenAI text-embedding-3-small vector
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX sessions_embedding_idx ON sessions USING hnsw (embedding vector_cosine_ops);
CREATE INDEX sessions_track_idx ON sessions(track);
CREATE INDEX sessions_date_idx ON sessions(date);
```

**Notes for scraper:**
- `speakers` is a JSONB array of speaker names (strings), not IDs
- `track` should match entries in the `tracks` table
- `embedding` is generated later by the embedding pipeline, leave NULL when inserting

### speakers

Speaker profiles with biographical information.

```sql
CREATE TABLE speakers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  title VARCHAR(255),              -- Job title, e.g., "VP Clinical Operations"
  company VARCHAR(255),            -- Company name
  bio TEXT,                        -- Speaker biography
  photo_url TEXT,                  -- URL to headshot image
  session_ids JSONB DEFAULT '[]',  -- Array of session UUIDs this speaker presents
  embedding vector(1536),          -- OpenAI text-embedding-3-small vector
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX speakers_embedding_idx ON speakers USING hnsw (embedding vector_cosine_ops);
CREATE INDEX speakers_company_idx ON speakers(company);
```

**Notes for scraper:**
- `session_ids` can be populated after sessions are inserted, or left empty
- `embedding` is generated later, leave NULL when inserting

### exhibitors

Exhibitor/vendor profiles (companies with booths at the conference).

```sql
CREATE TABLE exhibitors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company VARCHAR(255) NOT NULL,
  booth VARCHAR(50),               -- Booth number/location, e.g., "A42"
  description TEXT,                -- Company/product description
  category VARCHAR(100),           -- e.g., "eCOA", "Patient Recruitment", "Data Management"
  website TEXT,                    -- Company website URL
  logo_url TEXT,                   -- URL to company logo
  sponsor_tier VARCHAR(50),        -- Signature, Premier, Corporate, Corporate Support
  embedding vector(1536),          -- OpenAI text-embedding-3-small vector
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX exhibitors_embedding_idx ON exhibitors USING hnsw (embedding vector_cosine_ops);
CREATE INDEX exhibitors_category_idx ON exhibitors(category);
```

**Notes for scraper:**
- `category` should be consistent across exhibitors for filtering
- `sponsor_tier` is enriched from sponsors page when company name matches
- `embedding` is generated later, leave NULL when inserting

### sponsors

Sponsors by tier (separate from exhibitors - sponsors may not have booths).

```sql
CREATE TABLE sponsors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company VARCHAR(255) NOT NULL,
  website TEXT,                    -- Company website URL
  logo_url TEXT,                   -- URL to company logo
  tier VARCHAR(50) NOT NULL,       -- Signature, Premier, Corporate, Corporate Support
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX sponsors_tier_idx ON sponsors(tier);
```

### media_partners

Media partners and partnering organizations.

```sql
CREATE TABLE media_partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  website TEXT,
  logo_url TEXT,
  category VARCHAR(100),           -- Official Publication, Lead Sponsoring, etc.
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### awards

Historical award winners (Participant Engagement Award, Site Innovation Award).

```sql
CREATE TABLE awards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company VARCHAR(255) NOT NULL,
  project_title VARCHAR(500),
  description TEXT,
  year INTEGER NOT NULL,
  award_type VARCHAR(100) NOT NULL,  -- 'Participant Engagement Award', 'Site Innovation Award'
  placement VARCHAR(50) NOT NULL,    -- 'Winner', 'Runner-Up', 'Finalist'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX awards_year_idx ON awards(year);
CREATE INDEX awards_type_idx ON awards(award_type);
```

### workshops

Pre-conference workshops and user group meetings.

```sql
CREATE TABLE workshops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(500) NOT NULL,
  description TEXT,
  date DATE,
  start_time TIME,
  end_time TIME,
  organizer VARCHAR(255),
  instructors JSONB DEFAULT '[]',    -- Array of instructor names
  registration_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### tracks

Conference tracks (Scope Summit has 30 specialized tracks).

```sql
CREATE TABLE tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL UNIQUE,
  description TEXT,
  session_count INTEGER DEFAULT 0,  -- Can be updated after sessions inserted
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Notes for scraper:**
- Extract all track names from the programme
- `session_count` can be computed after sessions are inserted

### leads

User email captures (for lead generation).

```sql
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(100),               -- User's role from onboarding
  company VARCHAR(255),            -- User's company (optional)
  interests JSONB DEFAULT '[]',    -- Array of track names they're interested in
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index
CREATE INDEX leads_email_idx ON leads(email);
```

**Role values:**
- `site_coordinator`
- `study_manager`
- `sponsor_cro`
- `vendor`
- `other`

### query_logs

Chat query history for analytics.

```sql
CREATE TABLE query_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  query TEXT NOT NULL,             -- User's question
  response_summary TEXT,           -- Brief summary of AI response
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Embedding Strategy

Embeddings are generated using **OpenAI text-embedding-3-small** (1536 dimensions).

**What gets embedded:**

| Table | Text used for embedding |
|-------|------------------------|
| sessions | `{title}. {description}. Track: {track}. Speakers: {speakers joined}` |
| speakers | `{name}, {title} at {company}. {bio}` |
| exhibitors | `{company}. {description}. Category: {category}` |

**Vector search query example:**

```sql
-- Find sessions similar to a query
SELECT id, title, description, track,
       1 - (embedding <=> $1) as similarity
FROM sessions
WHERE track = $2  -- optional filter
ORDER BY embedding <=> $1
LIMIT 10;
```

## Schema Modifications

If the scraper needs to add columns:

```sql
-- Example: Add a session_type column
ALTER TABLE sessions ADD COLUMN session_type VARCHAR(50);

-- Example: Add tags to exhibitors
ALTER TABLE exhibitors ADD COLUMN tags JSONB DEFAULT '[]';
```

**Guidelines:**
- Prefer JSONB for flexible/array data
- Add indexes for columns used in WHERE clauses
- Document any changes in this file

## Connection Example

```typescript
import { Client } from 'pg';

const client = new Client({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '6432'),
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  ssl: { rejectUnauthorized: true },
});

await client.connect();

// Insert a session
await client.query(`
  INSERT INTO sessions (title, description, track, date, start_time, end_time, room, speakers)
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
`, [title, description, track, date, startTime, endTime, room, JSON.stringify(speakers)]);

// Vector similarity search
const embedding = await getEmbedding(query); // from OpenAI
const results = await client.query(`
  SELECT *, 1 - (embedding <=> $1) as similarity
  FROM sessions
  ORDER BY embedding <=> $1
  LIMIT 10
`, [JSON.stringify(embedding)]);
```

## Data Expectations (Scope Summit)

Based on Scope Summit 2026 conference (as scraped):
- **25 tracks** (specialized conference themes + special tracks)
- **695 speakers** (deduplicated)
- **1,211 sessions** (~70 per track average)
- **306 exhibitors** (with booth numbers)
- **58 sponsors** (with tier, website, logo)
- **38 media partners** (publications and partnering orgs)
- **26 awards** (historical winners/finalists)
- **5 workshops** (pre-conference events)

**Data Quality:**
- 46% of sessions have descriptions (extracted from API abstracts)
- 18% of exhibitors enriched with sponsor data (website, logo, tier)

The schema is designed to handle this scale efficiently with HNSW indexes.
