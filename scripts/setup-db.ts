import 'dotenv/config';
import { Client } from 'pg';

const client = new Client({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '6432'),
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  ssl: {
    rejectUnauthorized: true,
  },
});

async function setupDatabase() {
  try {
    await client.connect();
    console.log('Connected to PlanetScale Postgres');

    // Enable pgvector extension (requires superuser/default role)
    console.log('Enabling pgvector extension...');
    await client.query('CREATE EXTENSION IF NOT EXISTS vector;');
    console.log('pgvector extension enabled');

    // Create leads table
    console.log('Creating leads table...');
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

    // Create query_logs table
    console.log('Creating query_logs table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS query_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
        query TEXT NOT NULL,
        response_summary TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    // Create sessions table with embedding
    console.log('Creating sessions table...');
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

    // Create speakers table with embedding
    console.log('Creating speakers table...');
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

    // Create exhibitors table with embedding
    console.log('Creating exhibitors table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS exhibitors (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company VARCHAR(255) NOT NULL,
        booth VARCHAR(50),
        description TEXT,
        category VARCHAR(100),
        website TEXT,
        logo_url TEXT,
        embedding vector(1536),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    // Create tracks table
    console.log('Creating tracks table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS tracks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(200) NOT NULL UNIQUE,
        description TEXT,
        session_count INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    // Create HNSW indexes for vector search (better than IVFFlat for our scale)
    console.log('Creating vector indexes...');

    await client.query(`
      CREATE INDEX IF NOT EXISTS sessions_embedding_idx
      ON sessions USING hnsw (embedding vector_cosine_ops);
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS speakers_embedding_idx
      ON speakers USING hnsw (embedding vector_cosine_ops);
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS exhibitors_embedding_idx
      ON exhibitors USING hnsw (embedding vector_cosine_ops);
    `);

    // Create regular indexes for filtering
    console.log('Creating filter indexes...');
    await client.query(`CREATE INDEX IF NOT EXISTS sessions_track_idx ON sessions(track);`);
    await client.query(`CREATE INDEX IF NOT EXISTS sessions_date_idx ON sessions(date);`);
    await client.query(`CREATE INDEX IF NOT EXISTS speakers_company_idx ON speakers(company);`);
    await client.query(`CREATE INDEX IF NOT EXISTS exhibitors_category_idx ON exhibitors(category);`);
    await client.query(`CREATE INDEX IF NOT EXISTS leads_email_idx ON leads(email);`);

    console.log('\n✅ Database setup complete!');
    console.log('\nTables created:');
    console.log('  - leads');
    console.log('  - query_logs');
    console.log('  - sessions (with vector embedding)');
    console.log('  - speakers (with vector embedding)');
    console.log('  - exhibitors (with vector embedding)');
    console.log('  - tracks');

  } catch (error) {
    console.error('Error setting up database:', error);
    throw error;
  } finally {
    await client.end();
  }
}

setupDatabase();
