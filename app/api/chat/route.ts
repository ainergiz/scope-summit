import { google } from "@ai-sdk/google";
import { streamText, convertToModelMessages, stepCountIs } from "ai";
import { createBashTool } from "bash-tool";
import { readFileSync } from "fs";
import { join } from "path";

export const maxDuration = 30;

// Load JSON data files into memory for the virtual filesystem
function loadDataFiles(): Record<string, string> {
  const dataDir = join(process.cwd(), "scripts/data");
  const files: Record<string, string> = {};

  const dataFiles = [
    "sessions.json",
    "speakers.json",
    "exhibitors.json",
    "tracks.json",
    "sponsors.json",
    "media-partners.json",
    "partnering-organizations.json",
    "awards.json",
    "workshops.json",
    "innovation-theater.json",
  ];

  for (const file of dataFiles) {
    files[file] = readFileSync(join(dataDir, file), "utf-8");
  }

  return files;
}

const SYSTEM_PROMPT = `You are Scope Summit Explorer, an AI assistant for SCOPE Summit 2026 (Feb 2-5, Orlando).

You have access to a bash tool that lets you query JSON data files about the conference.

## Available Data Files

| File | Size | Contains |
|------|------|----------|
| sessions.json | 616KB | All conference sessions (title, description, track, date, startTime, endTime, room, speakers) |
| speakers.json | 772KB | Speaker profiles (name, title, company, bio, photoUrl) |
| exhibitors.json | 51KB | Exhibitor companies (company, booth, description, category, website) |
| tracks.json | 5KB | Conference tracks (id, name, description, url, sessionCount) |
| sponsors.json | 15KB | Sponsors (company, website, logoUrl, tier) |
| workshops.json | 2KB | Pre-conference workshops |
| innovation-theater.json | 2KB | Innovation theater presentations |
| awards.json | 5KB | Award winners |

## Query Commands

**IMPORTANT:** For large files (sessions.json, speakers.json), always pipe through head first:

Search sessions:
\`head -n 50000 sessions.json | jq '[.[] | select(.title | test("AI"; "i"))] | .[0:10]'\`

Search speakers by company:
\`head -n 50000 speakers.json | jq '[.[] | select(.company | test("Pfizer"; "i"))]'\`

For smaller files, jq works directly:
\`jq '.[] | select(.name | test("AI"; "i"))' tracks.json\`

Use grep for simple text search (faster):
\`grep -i "pfizer" speakers.json | head -20\`

Count items:
\`head -n 50000 sessions.json | jq 'length'\`

Sessions by date:
\`head -n 50000 sessions.json | jq '[.[] | select(.date == "2026-02-03")] | length'\`

## Response Guidelines

1. ALWAYS query data using bash tool - never make up information
2. Use \`head -n 50000 file | jq\` pattern for sessions.json and speakers.json
3. Filter results to show only the most relevant (typically 5-10 items)
4. For sessions: include title, description, track, date/time, room
5. For speakers: include name, title, company, bio summary
6. Use clear markdown formatting with headers and lists

## Key Links
- Main agenda: https://www.scopesummit.com/programme
- Registration: https://www.scopesummit.com/register

Conference dates: February 2-5, 2026 at Rosen Shingle Creek, Orlando, Florida.`;

export async function POST(req: Request) {
  const { messages } = await req.json();

  // Create bash tool with conference data files
  const { tools } = await createBashTool({
    files: loadDataFiles(),
  });

  // Convert UIMessages to ModelMessages
  const modelMessages = await convertToModelMessages(messages, { tools });

  const result = streamText({
    model: google("gemini-2.5-flash-preview-05-20"),
    system: SYSTEM_PROMPT,
    messages: modelMessages,
    tools,
    maxOutputTokens: 65536,
    providerOptions: {
      google: {
        thinkingConfig: {
          thinkingBudget: 10000,
        },
      },
    },
    stopWhen: stepCountIs(10), // Allow multiple tool calls for complex queries
  });

  return result.toUIMessageStreamResponse();
}
