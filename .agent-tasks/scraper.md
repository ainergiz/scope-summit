# AGENT A: SCRAPER

You are working in /Users/ainergiz/LocalStorage/Documents/content-machine/scope-summit

**IMPORTANT:** Read `/docs/DATABASE.md` for the database schema. Your scraped data must match these table structures.

## Your Task
Explore https://www.scopesummit.com/ and build scrapers to extract programme data.

## Data to Extract
1. **Sessions**: title, description, track, date/time, room, speakers
2. **Speakers**: name, title, company, bio
3. **Exhibitors**: company, booth, description, category
4. **Tracks**: all 30 tracks with names

## Output
Create JSON files in `/scripts/data/` matching the types in `/src/types/index.ts`:
- sessions.json
- speakers.json
- exhibitors.json
- tracks.json

## Approach
1. First explore the website structure to understand how data is organized
2. Check if pages need JS rendering (use Playwright) or are static HTML (use Cheerio)
3. Create `/scripts/scraper.ts` with the extraction logic
4. Run and validate output

## Constraints
- Use existing types from /src/types/index.ts
- Handle pagination if present
- Include error handling for missing data

## Schema Changes
If you discover data that doesn't fit the current schema:
1. Document what additional fields are needed
2. Create a migration script in `/scripts/migrations/` to add columns
3. Update `/docs/DATABASE.md` with the changes
4. Update `/src/types/index.ts` to match

Example migration:
```sql
ALTER TABLE sessions ADD COLUMN session_type VARCHAR(50);
```
