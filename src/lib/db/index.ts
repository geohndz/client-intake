import { existsSync, mkdirSync } from "fs";
import path from "path";
import { PGlite } from "@electric-sql/pglite";
import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { drizzle as drizzlePglite, type PgliteDatabase } from "drizzle-orm/pglite";
import * as schema from "./schema";

export type Database =
  | NeonHttpDatabase<typeof schema>
  | PgliteDatabase<typeof schema>;

let neonDb: NeonHttpDatabase<typeof schema> | null = null;
let localDb: PgliteDatabase<typeof schema> | null = null;
let localReady: Promise<PgliteDatabase<typeof schema>> | null = null;

async function initLocalDb() {
  // Keep local DB out of the project path — spaces/apostrophes in folder
  // names (e.g. GEO'S SSD) break PGlite's filesystem adapter.
  const dataDir = path.join("/tmp", "gh-client-portal-pglite");
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true });
  }

  const client = new PGlite(dataDir);
  const db = drizzlePglite({ client, schema });

  await client.exec(`
    DO $$ BEGIN
      CREATE TYPE project_status AS ENUM (
        'new', 'reviewing', 'contacted', 'proposal_sent',
        'accepted', 'declined', 'archived', 'active', 'completed'
      );
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE TABLE IF NOT EXISTS clients (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name varchar(255) NOT NULL,
      email varchar(255) NOT NULL UNIQUE,
      company varchar(255) NOT NULL,
      website text,
      phone varchar(64),
      social text,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS projects (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      client_id uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
      title varchar(255) NOT NULL,
      status project_status NOT NULL DEFAULT 'new',
      project_types jsonb NOT NULL DEFAULT '[]'::jsonb,
      budget_range varchar(64),
      deadline timestamptz,
      inquiry_id varchar(32) NOT NULL UNIQUE,
      archived integer NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS questionnaires (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      project_id uuid NOT NULL UNIQUE REFERENCES projects(id) ON DELETE CASCADE,
      responses jsonb NOT NULL,
      submitted_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS files (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      filename varchar(512) NOT NULL,
      storage_path text NOT NULL,
      file_type varchar(128) NOT NULL,
      file_size integer NOT NULL,
      category varchar(64) NOT NULL DEFAULT 'asset',
      uploaded_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS notes (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      content text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS inquiry_counters (
      year integer PRIMARY KEY,
      last_number integer NOT NULL DEFAULT 0
    );
  `);

  return db;
}

export async function getDb(): Promise<Database> {
  const url = process.env.DATABASE_URL?.trim();

  if (url) {
    if (!neonDb) {
      neonDb = drizzleNeon(neon(url), { schema });
    }
    return neonDb;
  }

  // Local fallback for development when Neon isn't configured yet.
  if (localDb) return localDb;
  if (!localReady) {
    localReady = initLocalDb().then((db) => {
      localDb = db;
      console.info(
        "[db] DATABASE_URL not set — using local PGlite at /tmp/gh-client-portal-pglite"
      );
      return db;
    });
  }
  return localReady;
}
