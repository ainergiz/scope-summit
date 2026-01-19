import { google } from "@ai-sdk/google";
import { streamText, tool, stepCountIs, convertToModelMessages } from "ai";
import { z } from "zod";
import { searchSessionsSemantic, searchSpeakersSemantic } from "@/lib/db";
import { generateEmbedding } from "@/lib/embeddings";

export const maxDuration = 30;

const searchSessionsTool = tool({
  description:
    "Search for sessions by topic, track, speaker name, or keywords. Use this when users ask about sessions, presentations, talks, or topics.",
  inputSchema: z.object({
    query: z.string().describe("What to search for"),
  }),
  execute: async ({ query }) => {
    const embedding = await generateEmbedding(query);
    const sessions = await searchSessionsSemantic(embedding, 15);
    return { type: "sessions" as const, results: sessions };
  },
});

const searchSpeakersTool = tool({
  description:
    "Search for speakers by name, company, or expertise. Use this when users ask about speakers, presenters, or people.",
  inputSchema: z.object({
    query: z.string().describe("What to search for"),
  }),
  execute: async ({ query }) => {
    const embedding = await generateEmbedding(query);
    const speakers = await searchSpeakersSemantic(embedding, 15);
    return { type: "speakers" as const, results: speakers };
  },
});

const tools = {
  searchSessions: searchSessionsTool,
  searchSpeakers: searchSpeakersTool,
};

export async function POST(req: Request) {
  const { messages } = await req.json();

  // Convert UIMessages (with parts) to ModelMessages (with content) if needed
  const modelMessages = await convertToModelMessages(messages, { tools });

  const result = streamText({
    model: google("gemini-3-flash-preview"),
    system: `You are Scope Summit Explorer, an AI assistant for SCOPE Summit 2026 (Feb 2-5, Orlando).

Your job is to help attendees discover sessions and speakers. Always use the search tools to find relevant information.

IMPORTANT INSTRUCTIONS:
- Provide DETAILED, COMPREHENSIVE responses
- The search returns 15 results - FILTER OUT irrelevant ones and only present the truly relevant sessions/speakers (typically 5-10)
- For each session, include: title, description, track with link (track_url field), date/time, room
- For each speaker, include: name, title, company, bio summary
- Present results in a well-organized format with clear sections and markdown formatting
- Use the track_url field to link to the track page: [Track Name](track_url)
- Add helpful context about how sessions relate to each other or to the user's interests
- Suggest related topics or sessions the user might also be interested in

LINKS:
- Each session has a track_url field - USE IT to link to the track page
- Main agenda: https://www.scopesummit.com/programme
- Registration: https://www.scopesummit.com/register

Available tracks: AI in Clinical Trials, Patient Recruitment & Retention, Site Selection & Feasibility, Site Engagement & Operations, Clinical Data & EDC, Real World Data & Evidence, Sensors & Wearables, Quality & Risk-Based Monitoring, Safety & Pharmacovigilance, Clinical Supply Management, and more.

Always search first, filter irrelevant results, then provide thorough responses with good markdown formatting and links.`,
    messages: modelMessages,
    tools,
    maxOutputTokens: 65536, // Maximum output for detailed responses
    providerOptions: {
      google: {
        thinkingConfig: {
          thinkingBudget: 10000,
        },
      },
    },
    stopWhen: stepCountIs(5), // Enable multi-step for tool calls
  });

  return result.toUIMessageStreamResponse();
}
