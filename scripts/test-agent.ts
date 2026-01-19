/**
 * Test script for bash-tool agent performance
 * Run: bun run scripts/test-agent.ts
 */

import "dotenv/config";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { createBashTool } from "bash-tool";
import { readFileSync } from "fs";
import { join } from "path";

const dataDir = join(import.meta.dir, "data");

function loadDataFiles(): Record<string, string> {
  const files: Record<string, string> = {};
  const dataFiles = [
    "sessions.json",
    "speakers.json",
    "exhibitors.json",
    "tracks.json",
    "sponsors.json",
  ];

  for (const file of dataFiles) {
    files[file] = readFileSync(join(dataDir, file), "utf-8");
  }
  return files;
}

const SYSTEM_PROMPT = `You are a conference assistant. Use bash commands (jq, grep) to query JSON files.

Available files:
- sessions.json: Conference sessions (title, description, track, date, startTime, speakers)
- speakers.json: Speaker profiles (name, title, company, bio)
- exhibitors.json: Exhibitor companies
- tracks.json: Conference tracks with URLs
- sponsors.json: Sponsors by tier

Example queries:
- jq '.[] | select(.title | test("AI"; "i"))' sessions.json
- jq '.[] | select(.company | test("Pfizer"; "i"))' speakers.json
- jq 'length' sessions.json

Always query the data first, then summarize results concisely.`;

const TEST_QUERIES = [
  "How many sessions are there in total?",
  "Find sessions about AI or machine learning",
  "Who are the speakers from Pfizer?",
  "What tracks are available at the conference?",
  "Find sessions on February 3rd, 2026",
];

async function runTest(query: string, tools: Record<string, unknown>) {
  console.log(`\n${"=".repeat(60)}`);
  console.log(`Query: ${query}`);
  console.log("=".repeat(60));

  const start = Date.now();

  try {
    const result = await generateText({
      model: google("gemini-2.0-flash"),
      system: SYSTEM_PROMPT,
      prompt: query,
      tools: tools as Parameters<typeof generateText>[0]["tools"],
      maxSteps: 5,
    });

    const elapsed = Date.now() - start;

    console.log(`\nResponse (${elapsed}ms):`);
    console.log(result.text);

    console.log(`\nTool calls: ${result.steps.reduce((acc, s) => acc + s.toolCalls.length, 0)}`);
    console.log(`Total steps: ${result.steps.length}`);

    return { success: true, elapsed, toolCalls: result.steps.reduce((acc, s) => acc + s.toolCalls.length, 0) };
  } catch (error) {
    const elapsed = Date.now() - start;
    console.error(`\nError (${elapsed}ms):`, error);
    return { success: false, elapsed, error };
  }
}

async function main() {
  console.log("🧪 Testing bash-tool agent performance\n");

  // Check for API key
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    console.error("❌ GOOGLE_GENERATIVE_AI_API_KEY not set in .env");
    process.exit(1);
  }

  console.log("📂 Loading data files...");
  const files = loadDataFiles();
  console.log(`   Loaded ${Object.keys(files).length} files\n`);

  console.log("🔧 Creating bash-tool...");
  const { tools } = await createBashTool({ files });
  console.log("   Tools ready\n");

  const results = [];

  for (const query of TEST_QUERIES) {
    const result = await runTest(query, tools);
    results.push({ query, ...result });
  }

  // Summary
  console.log(`\n${"=".repeat(60)}`);
  console.log("📊 SUMMARY");
  console.log("=".repeat(60));

  const successful = results.filter((r) => r.success);
  const avgTime = successful.reduce((acc, r) => acc + r.elapsed, 0) / successful.length;
  const avgToolCalls = successful.reduce((acc, r) => acc + (r.toolCalls || 0), 0) / successful.length;

  console.log(`Tests: ${successful.length}/${results.length} passed`);
  console.log(`Avg response time: ${Math.round(avgTime)}ms`);
  console.log(`Avg tool calls: ${avgToolCalls.toFixed(1)}`);
}

main().catch(console.error);
