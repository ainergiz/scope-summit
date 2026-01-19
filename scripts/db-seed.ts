/**
 * Database Seeder Script
 * Populates the database with scraped SCOPE Summit 2026 data
 *
 * Run: bun run scripts/db-seed.ts
 */

import "dotenv/config";
import { Client } from "pg";
import { readFileSync } from "fs";
import { join } from "path";
import type {
  Session,
  Speaker,
  Exhibitor,
  Track,
  Sponsor,
  MediaPartner,
  PartneringOrganization,
  Award,
  Workshop,
  InnovationTheaterSession,
} from "../src/types";

const DATA_DIR = join(import.meta.dir, "data");

const client = new Client({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || "6432"),
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  ssl: { rejectUnauthorized: true },
});

function loadJSON<T>(filename: string): T {
  const path = join(DATA_DIR, filename);
  const content = readFileSync(path, "utf-8");
  return JSON.parse(content);
}

async function clearTables() {
  console.log("🧹 Clearing existing data...");
  const tables = [
    "query_logs",
    "leads",
    "innovation_theater",
    "workshops",
    "awards",
    "partnering_organizations",
    "media_partners",
    "sponsors",
    "tracks",
    "exhibitors",
    "speakers",
    "sessions",
  ];
  for (const table of tables) {
    await client.query(`DELETE FROM ${table}`);
    console.log(`  ✓ Cleared ${table}`);
  }
  console.log("");
}

async function seedSessions(sessions: Session[]) {
  console.log(`📅 Seeding ${sessions.length} sessions...`);
  let count = 0;

  for (const s of sessions) {
    await client.query(
      `INSERT INTO sessions (title, description, track, date, start_time, end_time, room, speakers)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        s.title,
        s.description || null,
        s.track,
        s.date,
        s.startTime,
        s.endTime,
        s.room,
        JSON.stringify(s.speakers),
      ]
    );
    count++;
    if (count % 200 === 0) console.log(`  ...${count}/${sessions.length}`);
  }
  console.log(`  ✓ Inserted ${count} sessions\n`);
}

async function seedSpeakers(speakers: Speaker[]) {
  console.log(`🎤 Seeding ${speakers.length} speakers...`);
  let count = 0;

  for (const sp of speakers) {
    await client.query(
      `INSERT INTO speakers (name, title, company, bio, photo_url, session_ids)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        sp.name,
        sp.title || null,
        sp.company || null,
        sp.bio || null,
        sp.photoUrl || null,
        JSON.stringify(sp.sessionIds || []),
      ]
    );
    count++;
    if (count % 100 === 0) console.log(`  ...${count}/${speakers.length}`);
  }
  console.log(`  ✓ Inserted ${count} speakers\n`);
}

async function seedExhibitors(exhibitors: Exhibitor[]) {
  console.log(`🏢 Seeding ${exhibitors.length} exhibitors...`);
  let count = 0;

  for (const ex of exhibitors) {
    await client.query(
      `INSERT INTO exhibitors (company, booth, description, category, website, logo_url, sponsor_tier)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        ex.company,
        ex.booth || null,
        ex.description || null,
        ex.category || null,
        ex.website || null,
        ex.logoUrl || null,
        ex.sponsorTier || null,
      ]
    );
    count++;
  }
  console.log(`  ✓ Inserted ${count} exhibitors\n`);
}

async function seedTracks(tracks: Track[]) {
  console.log(`📂 Seeding ${tracks.length} tracks...`);
  let count = 0;

  for (const t of tracks) {
    await client.query(
      `INSERT INTO tracks (name, description, url, session_count)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (name) DO UPDATE SET
         description = EXCLUDED.description,
         url = EXCLUDED.url,
         session_count = EXCLUDED.session_count`,
      [t.name, t.description || null, t.url || null, t.sessionCount || 0]
    );
    count++;
  }
  console.log(`  ✓ Inserted ${count} tracks\n`);
}

async function seedSponsors(sponsors: Sponsor[]) {
  console.log(`🏆 Seeding ${sponsors.length} sponsors...`);
  let count = 0;

  for (const sp of sponsors) {
    await client.query(
      `INSERT INTO sponsors (company, website, logo_url, tier)
       VALUES ($1, $2, $3, $4)`,
      [sp.company, sp.website || null, sp.logoUrl || null, sp.tier]
    );
    count++;
  }
  console.log(`  ✓ Inserted ${count} sponsors\n`);
}

async function seedMediaPartners(partners: MediaPartner[]) {
  console.log(`📰 Seeding ${partners.length} media partners...`);
  let count = 0;

  for (const p of partners) {
    await client.query(
      `INSERT INTO media_partners (name, website, logo_url, category)
       VALUES ($1, $2, $3, $4)`,
      [p.name, p.website || null, p.logoUrl || null, p.category || null]
    );
    count++;
  }
  console.log(`  ✓ Inserted ${count} media partners\n`);
}

async function seedPartneringOrgs(orgs: PartneringOrganization[]) {
  console.log(`🤝 Seeding ${orgs.length} partnering organizations...`);
  let count = 0;

  for (const o of orgs) {
    await client.query(
      `INSERT INTO partnering_organizations (name, website, logo_url, description)
       VALUES ($1, $2, $3, $4)`,
      [o.name, o.website || null, o.logoUrl || null, o.description || null]
    );
    count++;
  }
  console.log(`  ✓ Inserted ${count} partnering organizations\n`);
}

async function seedAwards(awards: Award[]) {
  console.log(`🏅 Seeding ${awards.length} awards...`);
  let count = 0;

  for (const a of awards) {
    await client.query(
      `INSERT INTO awards (company, project_title, description, year, award_type, placement)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        a.company,
        a.projectTitle || null,
        a.description || null,
        a.year,
        a.awardType,
        a.placement,
      ]
    );
    count++;
  }
  console.log(`  ✓ Inserted ${count} awards\n`);
}

async function seedWorkshops(workshops: Workshop[]) {
  console.log(`🎓 Seeding ${workshops.length} workshops...`);
  let count = 0;

  for (const w of workshops) {
    await client.query(
      `INSERT INTO workshops (title, description, date, start_time, end_time, organizer, instructors, registration_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        w.title,
        w.description || null,
        w.date,
        w.startTime,
        w.endTime,
        w.organizer || null,
        JSON.stringify(w.instructors || []),
        w.registrationUrl || null,
      ]
    );
    count++;
  }
  console.log(`  ✓ Inserted ${count} workshops\n`);
}

async function seedInnovationTheater(sessions: InnovationTheaterSession[]) {
  console.log(`🎭 Seeding ${sessions.length} innovation theater sessions...`);
  let count = 0;

  for (const s of sessions) {
    await client.query(
      `INSERT INTO innovation_theater (title, company, speaker_name, speaker_title, date, start_time, end_time, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        s.title,
        s.company,
        s.speakerName || null,
        s.speakerTitle || null,
        s.date,
        s.startTime,
        s.endTime,
        s.description || null,
      ]
    );
    count++;
  }
  console.log(`  ✓ Inserted ${count} innovation theater sessions\n`);
}

async function seed() {
  console.log("🌱 SCOPE Summit 2026 - Database Seeder");
  console.log("======================================\n");

  await client.connect();
  console.log("✓ Connected to PlanetScale Postgres\n");

  // Load all data from JSON files
  console.log("📂 Loading data from JSON files...");
  const sessions = loadJSON<Session[]>("sessions.json");
  const speakers = loadJSON<Speaker[]>("speakers.json");
  const exhibitors = loadJSON<Exhibitor[]>("exhibitors.json");
  const tracks = loadJSON<Track[]>("tracks.json");
  const sponsors = loadJSON<Sponsor[]>("sponsors.json");
  const mediaPartners = loadJSON<MediaPartner[]>("media-partners.json");
  const partneringOrgs = loadJSON<PartneringOrganization[]>("partnering-organizations.json");
  const awards = loadJSON<Award[]>("awards.json");
  const workshops = loadJSON<Workshop[]>("workshops.json");
  const innovationTheater = loadJSON<InnovationTheaterSession[]>("innovation-theater.json");

  console.log(`  Sessions:          ${sessions.length}`);
  console.log(`  Speakers:          ${speakers.length}`);
  console.log(`  Exhibitors:        ${exhibitors.length}`);
  console.log(`  Tracks:            ${tracks.length}`);
  console.log(`  Sponsors:          ${sponsors.length}`);
  console.log(`  Media Partners:    ${mediaPartners.length}`);
  console.log(`  Partnering Orgs:   ${partneringOrgs.length}`);
  console.log(`  Awards:            ${awards.length}`);
  console.log(`  Workshops:         ${workshops.length}`);
  console.log(`  Innovation Theater: ${innovationTheater.length}`);
  console.log("");

  // Clear and reseed
  await clearTables();

  // Seed all tables
  await seedTracks(tracks);
  await seedSpeakers(speakers);
  await seedSessions(sessions);
  await seedExhibitors(exhibitors);
  await seedSponsors(sponsors);
  await seedMediaPartners(mediaPartners);
  await seedPartneringOrgs(partneringOrgs);
  await seedAwards(awards);
  await seedWorkshops(workshops);
  await seedInnovationTheater(innovationTheater);

  // Summary
  console.log("📊 Verification...");
  const counts = await Promise.all([
    client.query("SELECT COUNT(*) FROM sessions"),
    client.query("SELECT COUNT(*) FROM speakers"),
    client.query("SELECT COUNT(*) FROM exhibitors"),
    client.query("SELECT COUNT(*) FROM tracks"),
    client.query("SELECT COUNT(*) FROM sponsors"),
    client.query("SELECT COUNT(*) FROM media_partners"),
    client.query("SELECT COUNT(*) FROM partnering_organizations"),
    client.query("SELECT COUNT(*) FROM awards"),
    client.query("SELECT COUNT(*) FROM workshops"),
    client.query("SELECT COUNT(*) FROM innovation_theater"),
  ]);

  console.log(`  Sessions:             ${counts[0].rows[0].count}`);
  console.log(`  Speakers:             ${counts[1].rows[0].count}`);
  console.log(`  Exhibitors:           ${counts[2].rows[0].count}`);
  console.log(`  Tracks:               ${counts[3].rows[0].count}`);
  console.log(`  Sponsors:             ${counts[4].rows[0].count}`);
  console.log(`  Media Partners:       ${counts[5].rows[0].count}`);
  console.log(`  Partnering Orgs:      ${counts[6].rows[0].count}`);
  console.log(`  Awards:               ${counts[7].rows[0].count}`);
  console.log(`  Workshops:            ${counts[8].rows[0].count}`);
  console.log(`  Innovation Theater:   ${counts[9].rows[0].count}`);

  await client.end();
  console.log("\n✅ Database seeding complete!");
}

seed().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
