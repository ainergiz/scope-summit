/**
 * Test bash-tool functionality without LLM
 * Run: bun run scripts/test-bash-tool.ts
 */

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

async function main() {
  console.log("🧪 Testing bash-tool functionality\n");

  console.log("📂 Loading data files...");
  const files = loadDataFiles();
  console.log(`   Loaded ${Object.keys(files).length} files\n`);

  console.log("🔧 Creating bash-tool...");
  const { tools } = await createBashTool({ files });
  console.log("   Tools ready\n");

  // Get the bash tool's execute function
  const bashTool = tools.bash;

  const testCommands = [
    {
      name: "Count sessions",
      cmd: "head -n 50000 sessions.json | jq 'length'",
    },
    {
      name: "Count speakers",
      cmd: "head -n 50000 speakers.json | jq 'length'",
    },
    {
      name: "List tracks",
      cmd: "jq '.[].name' tracks.json",
    },
    {
      name: "Find AI sessions (first 3)",
      cmd: `head -n 50000 sessions.json | jq '[.[] | select(.title | test("AI"; "i"))] | .[0:3] | .[].title'`,
    },
    {
      name: "Find Pfizer speakers",
      cmd: `head -n 50000 speakers.json | jq '[.[] | select(.company | test("Pfizer"; "i"))] | .[].name'`,
    },
    {
      name: "Sessions on Feb 3",
      cmd: `head -n 50000 sessions.json | jq '[.[] | select(.date == "2026-02-03")] | length'`,
    },
    {
      name: "Sponsor tiers",
      cmd: `jq 'group_by(.tier) | map({tier: .[0].tier, count: length})' sponsors.json`,
    },
    {
      name: "Grep for Pfizer (fast)",
      cmd: `grep -i "pfizer" speakers.json | head -3`,
    },
  ];

  console.log("Running test commands:\n");

  for (const test of testCommands) {
    console.log(`${"─".repeat(50)}`);
    console.log(`📋 ${test.name}`);
    console.log(`   Command: ${test.cmd}`);

    const start = Date.now();
    try {
      const result = await bashTool.execute({ command: test.cmd });
      const elapsed = Date.now() - start;

      console.log(`   Time: ${elapsed}ms`);
      console.log(`   Result:`);
      const output = typeof result === "string" ? result : JSON.stringify(result, null, 2);
      // Truncate long output
      const lines = output.split("\n");
      if (lines.length > 10) {
        console.log(lines.slice(0, 10).map(l => `      ${l}`).join("\n"));
        console.log(`      ... (${lines.length - 10} more lines)`);
      } else {
        console.log(lines.map(l => `      ${l}`).join("\n"));
      }
    } catch (error) {
      console.log(`   ❌ Error: ${error}`);
    }
    console.log();
  }

  console.log("─".repeat(50));
  console.log("✅ bash-tool tests complete!");
}

main().catch(console.error);
