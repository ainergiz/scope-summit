# Data Limitations & Quality Notes

This document describes known limitations in the scraped SCOPE Summit 2026 data.

## Session Descriptions (46% coverage)

**566 of 1,244 sessions have descriptions. The remaining 54% are missing due to:**

### 1. Sponsored Presentation Placeholders (~184 sessions)
Slots marked "Sponsorship Opportunity Available" are unfilled - sponsors haven't confirmed content yet.

```
Example: "Sponsored Presentation (Opportunity Available)"
```

### 2. Chairperson Remarks (~191 sessions)
Brief introductions without abstracts - these are logistical markers, not content sessions.

```
Example: "Chairperson's Remarks (Sponsorship Opportunity Available)"
Example: "Chairperson's Introduction by Parexel"
```

### 3. Track Headers & Plenary Sessions (~50 sessions)
Section headers that group related sessions - they're organizational, not individual talks.

```
Example: "INCORPORATING PATIENT INSIGHTS INTO TRIAL DESIGN"
Example: "TUESDAY MORNING PLENARY SESSION"
```

### 4. Pending Speaker Submissions (~200+ sessions)
Regular presentations where speakers haven't submitted abstracts to the conference system yet.

**This is an upstream data limitation** - the `printAbstract`/`webAbstract` fields in the API are only populated when speakers submit content.

## Exhibitor Enrichment (18% coverage)

**54 of 306 exhibitors have website/logo data.**

### Why only 18%?
- Exhibitor data comes from the floor plan API (company + booth only)
- Website/logo data comes from the sponsors page
- Only companies that are **both exhibitors AND sponsors** get enriched
- Most exhibitors are not sponsors (booth-only presence)

### Matching methodology:
1. Exact name match (case-insensitive)
2. Variant matching (removing Inc, LLC, Ltd, Corp, etc.)
3. Partial name matching (one contains the other)

### Unmatched exhibitors
Companies with different naming conventions between systems:
- Exhibitor: "ABC Clinical" vs Sponsor: "ABC Clinical Research Inc."
- No sponsor entry at all (booth-only companies)

## Track Coverage

**25 of 30 tracks captured.**

### Missing tracks (404 from API):
- Investor Conference & Partnering (`VIP263515`)
- Therapeutic Area Spotlights - CNS (`TAS263519`) - merged into workshops endpoint
- Therapeutic Area Spotlights - Obesity (`TAS263520`) - merged into workshops endpoint
- Therapeutic Area Spotlights - Oncology (`TAS263521`) - merged into workshops endpoint
- Therapeutic Area Spotlights - Cell & Gene (`TAS263522`) - merged into workshops endpoint

**Note:** Therapeutic Area Spotlights ARE captured via the workshops endpoint (33 sessions), just under a different API structure.

## Speaker Deduplication

**695 unique speakers from 1,470 API entries.**

The speakers API contains duplicates (same speaker listed multiple times for different sessions). We deduplicate by `speakerId`.

## Data Freshness

Data is scraped from live APIs and may change as:
- New sponsors confirm presentations
- Speakers submit abstracts
- Schedule changes occur

**Recommendation:** Re-run scraper periodically (weekly) closer to the conference date (Feb 2-5, 2026).

## Data Sources

| Data Type | Source | Reliability |
|-----------|--------|-------------|
| Sessions | Agenda API per track | High (official) |
| Speakers | Speakers API | High (official) |
| Exhibitors | Floor plan API | High (booth data only) |
| Sponsors | HTML scrape | Medium (name parsing) |
| Media Partners | HTML scrape | Medium |
| Awards | Hardcoded from research | High (historical) |
| Workshops | Hardcoded from research | High |
| Innovation Theater | Hardcoded from research | Medium |

## Recommendations for UI/UX

1. **Don't show empty descriptions** - Filter or hide sessions without descriptions in search results
2. **Label sponsored slots** - Show "Content TBA" for unfilled sponsor presentations
3. **Fallback for exhibitors** - Show company name prominently even without logo
4. **Session type indicators** - Visually distinguish panels, keynotes, sponsored content
