import { Client } from "pg";
import type { SessionRow, SpeakerRow } from "@/src/types";

export function createClient(): Client {
  return new Client({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || "6432"),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    ssl: { rejectUnauthorized: true },
  });
}

export async function withClient<T>(
  fn: (client: Client) => Promise<T>
): Promise<T> {
  const client = createClient();
  await client.connect();
  try {
    return await fn(client);
  } finally {
    await client.end();
  }
}

// Semantic search using pgvector
export async function searchSessionsSemantic(
  embedding: number[],
  limit = 5
): Promise<SessionRow[]> {
  return withClient(async (client) => {
    const result = await client.query(
      `
      SELECT s.id, s.title, s.description, s.track, t.name as track_name, t.url as track_url,
             s.date, s.start_time, s.end_time, s.room, s.speakers,
             1 - (s.embedding <=> $1::vector) as similarity
      FROM sessions s
      LEFT JOIN tracks t ON s.track = t.slug
      WHERE s.embedding IS NOT NULL
      ORDER BY s.embedding <=> $1::vector
      LIMIT $2
    `,
      [`[${embedding.join(",")}]`, limit]
    );
    return result.rows;
  });
}

// Semantic search for speakers
export async function searchSpeakersSemantic(
  embedding: number[],
  limit = 5
): Promise<SpeakerRow[]> {
  return withClient(async (client) => {
    const result = await client.query(
      `
      SELECT id, name, title, company, bio, photo_url, session_ids,
             1 - (embedding <=> $1::vector) as similarity
      FROM speakers
      WHERE embedding IS NOT NULL
      ORDER BY embedding <=> $1::vector
      LIMIT $2
    `,
      [`[${embedding.join(",")}]`, limit]
    );
    return result.rows;
  });
}

// Keyword search for sessions with filters
export async function searchSessionsKeyword(
  query: string,
  filters?: { track?: string; date?: string }
): Promise<SessionRow[]> {
  return withClient(async (client) => {
    let sql = `
      SELECT id, title, description, track, date, start_time, end_time, room, speakers
      FROM sessions
      WHERE (title ILIKE $1 OR description ILIKE $1)
    `;
    const params: (string | null)[] = [`%${query}%`];
    let paramIndex = 2;

    if (filters?.track) {
      sql += ` AND track = $${paramIndex}`;
      params.push(filters.track);
      paramIndex++;
    }

    if (filters?.date) {
      sql += ` AND date = $${paramIndex}`;
      params.push(filters.date);
      paramIndex++;
    }

    sql += ` ORDER BY title LIMIT 10`;

    const result = await client.query(sql, params);
    return result.rows;
  });
}

// Get all tracks
export async function getTracks(): Promise<
  Array<{ id: string; name: string; description: string | null }>
> {
  return withClient(async (client) => {
    const result = await client.query(`
      SELECT id, name, description FROM tracks ORDER BY name
    `);
    return result.rows;
  });
}
