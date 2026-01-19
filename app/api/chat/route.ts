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

You have access to a bash tool that lets you query JSON data files about the conference. Use jq and grep commands to find information.

## Available Data Files

| File | Contains |
|------|----------|
| sessions.json | All conference sessions with title, description, track, date, startTime, endTime, room, speakers array |
| speakers.json | Speaker profiles with name, title, company, bio, photoUrl |
| exhibitors.json | Exhibitor companies with company, booth, description, category, website |
| tracks.json | Conference tracks with id, name, description, url, sessionCount |
| sponsors.json | Sponsors with company, website, logoUrl, tier |
| workshops.json | Pre-conference workshops |
| innovation-theater.json | Innovation theater presentations |
| awards.json | Award winners |

## Example Queries

Search sessions by keyword:
\`jq '.[] | select(.title + .description | test("AI"; "i"))' sessions.json\`

Find sessions on a specific date:
\`jq '.[] | select(.date == "2026-02-03")' sessions.json\`

Search speakers by company:
\`jq '.[] | select(.company | test("Pfizer"; "i"))' speakers.json\`

Count sessions per track:
\`jq 'group_by(.track) | map({track: .[0].track, count: length})' sessions.json\`

Get track info with URLs:
\`jq '.[] | select(.name | test("AI"; "i"))' tracks.json\`

Search exhibitors:
\`jq '.[] | select(.category | test("technology"; "i"))' exhibitors.json\`

## Response Guidelines

1. ALWAYS use the bash tool to query data - never make up information
2. Filter results to show only the most relevant (typically 5-10 items)
3. For sessions include: title, description, track, date/time, room
4. For speakers include: name, title, company, bio summary
5. Link to track pages using URLs from tracks.json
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
