import "dotenv/config";
import { Client } from "pg";
import OpenAI from "openai";

const client = new Client({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || "6432"),
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  ssl: { rejectUnauthorized: true },
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const BATCH_SIZE = 100; // OpenAI supports up to 2048 inputs per request

async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: texts,
  });
  return response.data.map((d) => d.embedding);
}

async function generateSessionEmbeddings() {
  console.log("\n📚 Generating session embeddings...");

  // Get sessions without embeddings
  const result = await client.query(`
    SELECT id, title, description, track, speakers
    FROM sessions
    WHERE embedding IS NULL
  `);

  const sessions = result.rows;
  console.log(`Found ${sessions.length} sessions without embeddings`);

  if (sessions.length === 0) {
    console.log("All sessions already have embeddings!");
    return;
  }

  // Process in batches
  for (let i = 0; i < sessions.length; i += BATCH_SIZE) {
    const batch = sessions.slice(i, i + BATCH_SIZE);
    console.log(
      `Processing batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(sessions.length / BATCH_SIZE)} (${batch.length} sessions)`
    );

    // Create text for embedding
    const texts = batch.map((s) => {
      const speakers = Array.isArray(s.speakers) ? s.speakers.join(", ") : "";
      return `${s.title}. ${s.description || ""}. Track: ${s.track || ""}. Speakers: ${speakers}`.trim();
    });

    try {
      const embeddings = await generateEmbeddings(texts);

      // Update each session with its embedding
      for (let j = 0; j < batch.length; j++) {
        await client.query(
          `UPDATE sessions SET embedding = $1::vector WHERE id = $2`,
          [`[${embeddings[j].join(",")}]`, batch[j].id]
        );
      }

      console.log(`  ✓ Updated ${batch.length} sessions`);
    } catch (error) {
      console.error(`  ✗ Error processing batch:`, error);
    }

    // Small delay to avoid rate limits
    if (i + BATCH_SIZE < sessions.length) {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
}

async function generateSpeakerEmbeddings() {
  console.log("\n👤 Generating speaker embeddings...");

  // Get speakers without embeddings
  const result = await client.query(`
    SELECT id, name, title, company, bio
    FROM speakers
    WHERE embedding IS NULL
  `);

  const speakers = result.rows;
  console.log(`Found ${speakers.length} speakers without embeddings`);

  if (speakers.length === 0) {
    console.log("All speakers already have embeddings!");
    return;
  }

  // Process in batches
  for (let i = 0; i < speakers.length; i += BATCH_SIZE) {
    const batch = speakers.slice(i, i + BATCH_SIZE);
    console.log(
      `Processing batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(speakers.length / BATCH_SIZE)} (${batch.length} speakers)`
    );

    // Create text for embedding
    const texts = batch.map((s) => {
      return `${s.name}, ${s.title || ""} at ${s.company || ""}. ${s.bio || ""}`.trim();
    });

    try {
      const embeddings = await generateEmbeddings(texts);

      // Update each speaker with its embedding
      for (let j = 0; j < batch.length; j++) {
        await client.query(
          `UPDATE speakers SET embedding = $1::vector WHERE id = $2`,
          [`[${embeddings[j].join(",")}]`, batch[j].id]
        );
      }

      console.log(`  ✓ Updated ${batch.length} speakers`);
    } catch (error) {
      console.error(`  ✗ Error processing batch:`, error);
    }

    // Small delay to avoid rate limits
    if (i + BATCH_SIZE < speakers.length) {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
}

async function generateExhibitorEmbeddings() {
  console.log("\n🏢 Generating exhibitor embeddings...");

  // Get exhibitors without embeddings
  const result = await client.query(`
    SELECT id, company, description, category
    FROM exhibitors
    WHERE embedding IS NULL
  `);

  const exhibitors = result.rows;
  console.log(`Found ${exhibitors.length} exhibitors without embeddings`);

  if (exhibitors.length === 0) {
    console.log("All exhibitors already have embeddings!");
    return;
  }

  // Process in batches
  for (let i = 0; i < exhibitors.length; i += BATCH_SIZE) {
    const batch = exhibitors.slice(i, i + BATCH_SIZE);
    console.log(
      `Processing batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(exhibitors.length / BATCH_SIZE)} (${batch.length} exhibitors)`
    );

    // Create text for embedding
    const texts = batch.map((e) => {
      return `${e.company}. ${e.description || ""}. Category: ${e.category || ""}`.trim();
    });

    try {
      const embeddings = await generateEmbeddings(texts);

      // Update each exhibitor with its embedding
      for (let j = 0; j < batch.length; j++) {
        await client.query(
          `UPDATE exhibitors SET embedding = $1::vector WHERE id = $2`,
          [`[${embeddings[j].join(",")}]`, batch[j].id]
        );
      }

      console.log(`  ✓ Updated ${batch.length} exhibitors`);
    } catch (error) {
      console.error(`  ✗ Error processing batch:`, error);
    }

    // Small delay to avoid rate limits
    if (i + BATCH_SIZE < exhibitors.length) {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
}

async function main() {
  console.log("🚀 Starting embedding generation...\n");

  try {
    await client.connect();
    console.log("Connected to database");

    await generateSessionEmbeddings();
    await generateSpeakerEmbeddings();
    await generateExhibitorEmbeddings();

    // Print final stats
    const sessionCount = await client.query(
      "SELECT COUNT(*) as total, COUNT(embedding) as with_embedding FROM sessions"
    );
    const speakerCount = await client.query(
      "SELECT COUNT(*) as total, COUNT(embedding) as with_embedding FROM speakers"
    );
    const exhibitorCount = await client.query(
      "SELECT COUNT(*) as total, COUNT(embedding) as with_embedding FROM exhibitors"
    );

    console.log("\n✅ Embedding generation complete!\n");
    console.log("Final stats:");
    console.log(
      `  Sessions: ${sessionCount.rows[0].with_embedding}/${sessionCount.rows[0].total}`
    );
    console.log(
      `  Speakers: ${speakerCount.rows[0].with_embedding}/${speakerCount.rows[0].total}`
    );
    console.log(
      `  Exhibitors: ${exhibitorCount.rows[0].with_embedding}/${exhibitorCount.rows[0].total}`
    );
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await client.end();
  }
}

main();
