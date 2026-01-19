/**
 * Database Setup Script
 * Creates all tables for SCOPE Summit 2026
 *
 * Run: bun run scripts/db-setup.ts
 */

import "dotenv/config";
import { Client } from "pg";

const client = new Client({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || "6432"),
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  ssl: { rejectUnauthorized: true },
});

async function setup() {
  console.log("🔧 SCOPE Summit 2026 - Database Setup");
  console.log("=====================================\n");

  await client.connect();
  console.log("✓ Connected to PlanetScale Postgres\n");

  // Enable pgvector extension
  console.log("📦 Enabling pgvector extension...");
  await client.query(`CREATE EXTENSION IF NOT EXISTS vector;`);
  console.log("✓ pgvector enabled\n");

  // Create tables
  console.log("📋 Creating tables...\n");

  // Sessions table
  console.log("  Creating sessions...");
  await client.query(`
    CREATE TABLE IF NOT EXISTS sessions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      title VARCHAR(500) NOT NULL,
      description TEXT,
      track VARCHAR(200),
      date DATE,
      start_time TIME,
      end_time TIME,
      room VARCHAR(100),
      speakers JSONB DEFAULT '[]',
      embedding vector(1536),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  // Speakers table
  console.log("  Creating speakers...");
  await client.query(`
    CREATE TABLE IF NOT EXISTS speakers (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) NOT NULL,
      title VARCHAR(255),
      company VARCHAR(255),
      bio TEXT,
      photo_url TEXT,
      session_ids JSONB DEFAULT '[]',
      embedding vector(1536),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  // Exhibitors table
  console.log("  Creating exhibitors...");
  await client.query(`
    CREATE TABLE IF NOT EXISTS exhibitors (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      company VARCHAR(255) NOT NULL,
      booth VARCHAR(50),
      description TEXT,
      category VARCHAR(100),
      website TEXT,
      logo_url TEXT,
      sponsor_tier VARCHAR(50),
      embedding vector(1536),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  // Tracks table
  console.log("  Creating tracks...");
  await client.query(`
    CREATE TABLE IF NOT EXISTS tracks (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(200) NOT NULL UNIQUE,
      description TEXT,
      url TEXT,
      session_count INTEGER DEFAULT 0,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  // Sponsors table
  console.log("  Creating sponsors...");
  await client.query(`
    CREATE TABLE IF NOT EXISTS sponsors (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      company VARCHAR(255) NOT NULL,
      website TEXT,
      logo_url TEXT,
      tier VARCHAR(50) NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  // Media partners table
  console.log("  Creating media_partners...");
  await client.query(`
    CREATE TABLE IF NOT EXISTS media_partners (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) NOT NULL,
      website TEXT,
      logo_url TEXT,
      category VARCHAR(100),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  // Partnering organizations table
  console.log("  Creating partnering_organizations...");
  await client.query(`
    CREATE TABLE IF NOT EXISTS partnering_organizations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) NOT NULL,
      website TEXT,
      logo_url TEXT,
      description TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  // Awards table
  console.log("  Creating awards...");
  await client.query(`
    CREATE TABLE IF NOT EXISTS awards (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      company VARCHAR(255) NOT NULL,
      project_title VARCHAR(500),
      description TEXT,
      year INTEGER NOT NULL,
      award_type VARCHAR(100) NOT NULL,
      placement VARCHAR(50) NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  // Workshops table
  console.log("  Creating workshops...");
  await client.query(`
    CREATE TABLE IF NOT EXISTS workshops (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      title VARCHAR(500) NOT NULL,
      description TEXT,
      date DATE,
      start_time TIME,
      end_time TIME,
      organizer VARCHAR(255),
      instructors JSONB DEFAULT '[]',
      registration_url TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  // Innovation theater table
  console.log("  Creating innovation_theater...");
  await client.query(`
    CREATE TABLE IF NOT EXISTS innovation_theater (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      title VARCHAR(500) NOT NULL,
      company VARCHAR(255) NOT NULL,
      speaker_name VARCHAR(255),
      speaker_title VARCHAR(255),
      date DATE,
      start_time TIME,
      end_time TIME,
      description TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  // Leads table (user email captures)
  console.log("  Creating leads...");
  await client.query(`
    CREATE TABLE IF NOT EXISTS leads (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email VARCHAR(255) UNIQUE NOT NULL,
      role VARCHAR(100),
      company VARCHAR(255),
      interests JSONB DEFAULT '[]',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  // Query logs table
  console.log("  Creating query_logs...");
  await client.query(`
    CREATE TABLE IF NOT EXISTS query_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
      query TEXT NOT NULL,
      response_summary TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  console.log("\n✓ All tables created\n");

  // Create indexes
  console.log("📇 Creating indexes...\n");

  const indexes = [
    // Vector indexes (HNSW for fast similarity search)
    "CREATE INDEX IF NOT EXISTS sessions_embedding_idx ON sessions USING hnsw (embedding vector_cosine_ops)",
    "CREATE INDEX IF NOT EXISTS speakers_embedding_idx ON speakers USING hnsw (embedding vector_cosine_ops)",
    "CREATE INDEX IF NOT EXISTS exhibitors_embedding_idx ON exhibitors USING hnsw (embedding vector_cosine_ops)",
    // Regular indexes
    "CREATE INDEX IF NOT EXISTS sessions_track_idx ON sessions(track)",
    "CREATE INDEX IF NOT EXISTS sessions_date_idx ON sessions(date)",
    "CREATE INDEX IF NOT EXISTS speakers_company_idx ON speakers(company)",
    "CREATE INDEX IF NOT EXISTS exhibitors_category_idx ON exhibitors(category)",
    "CREATE INDEX IF NOT EXISTS sponsors_tier_idx ON sponsors(tier)",
    "CREATE INDEX IF NOT EXISTS awards_year_idx ON awards(year)",
    "CREATE INDEX IF NOT EXISTS awards_type_idx ON awards(award_type)",
    "CREATE INDEX IF NOT EXISTS leads_email_idx ON leads(email)",
  ];

  for (const idx of indexes) {
    const name = idx.match(/INDEX.*?(\w+_idx)/)?.[1] || "index";
    console.log(`  Creating ${name}...`);
    await client.query(idx);
  }

  console.log("\n✓ All indexes created\n");

  await client.end();
  console.log("✅ Database setup complete!");
}

setup().catch((err) => {
  console.error("❌ Setup failed:", err);
  process.exit(1);
});
