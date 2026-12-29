/**
 * Ensures the live database's schema is fully up to date with every
 * additive migration in scripts/migrations/ (001, 002, 003, 006, 007, 008).
 *
 * This is meant to run automatically as the FIRST step of `npm run build`,
 * so every deploy (local build or Vercel build on merge to main)
 * self-heals the schema before Next.js tries to read from the DB during
 * static generation (e.g. generateStaticParams in /shop/[slug]).
 *
 * Safe to run any number of times, against any environment:
 * - Every ALTER TABLE ADD COLUMN is guarded by a pragma_table_info check
 *   first, so an already-migrated DB is a fast no-op.
 * - Every CREATE INDEX uses IF NOT EXISTS, which SQLite already treats as
 *   idempotent on its own.
 *
 * Deliberately NOT included: migration 005 (seed-instant-premix-products).
 * That one is a one-time *data* seed via INSERT OR REPLACE — re-running it
 * automatically on every build could silently overwrite real edits an
 * admin made to those products later. Run that one manually, once, via
 * `npx tsx scripts/apply-migration-005.ts`.
 *
 * Manual run (e.g. to check without building):
 *   npx tsx scripts/ensure-schema.ts
 *
 * Against a different DB for one run (e.g. production, from your shell):
 *   $env:TURSO_DATABASE_URL="..."; $env:TURSO_AUTH_TOKEN="..."; npx tsx scripts/ensure-schema.ts
 *
 * On Vercel, this instead just reads whatever TURSO_DATABASE_URL /
 * TURSO_AUTH_TOKEN Vercel already injects for that deployment's
 * environment (Production/Preview) — no manual override needed there.
 */

import { createClient } from "@libsql/client";
import { readFileSync, existsSync } from "fs";
import path from "path";

// Tolerant .env loader (same pattern as other scripts). On Vercel this is a
// no-op (no .env file present) — Vercel's own injected env vars are used.
function loadEnv(file: string) {
  if (!existsSync(file)) return;
  const content = readFileSync(file, "utf8");
  for (const raw of content.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = val;
  }
}

loadEnv(path.join(process.cwd(), ".env"));
loadEnv(path.join(process.cwd(), ".env.local"));

const DB_URL = process.env.TURSO_DATABASE_URL ?? "file:./local.db";

const client = createClient({
  url: DB_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function hasColumn(table: string, column: string): Promise<boolean> {
  const res = await client.execute({
    sql: `SELECT name FROM pragma_table_info(?) WHERE name = ?`,
    args: [table, column],
  });
  return res.rows.length > 0;
}

async function addColumn(table: string, column: string, ddl: string) {
  if (await hasColumn(table, column)) {
    console.log(`  ↳ ${table}.${column} already present`);
    return;
  }
  await client.execute(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
  console.log(`  ✅ Added ${table}.${column}`);
}

async function ensureIndex(name: string, ddl: string) {
  // CREATE INDEX IF NOT EXISTS is already idempotent — no pre-check needed.
  await client.execute(ddl);
  console.log(`  ↳ Index ${name} ensured`);
}

async function main() {
  console.log("Ensuring schema is up to date on:", DB_URL);

  // Migration 001
  await addColumn("products", "visible", "visible INTEGER NOT NULL DEFAULT 1");

  // Migration 002
  await addColumn("products", "weight_options", "weight_options TEXT NOT NULL DEFAULT '[]'");
  await addColumn("products", "brewing_equipment_options", "brewing_equipment_options TEXT NOT NULL DEFAULT '[]'");
  await addColumn("order_items", "selected_weight", "selected_weight TEXT");
  await addColumn("order_items", "brewing_equipment", "brewing_equipment TEXT");

  // Migration 003
  await addColumn("products", "options", "options TEXT NOT NULL DEFAULT '{}'");

  // Migration 006 (indexes — naturally idempotent via IF NOT EXISTS)
  await ensureIndex("idx_orders_status_created_at", "CREATE INDEX IF NOT EXISTS idx_orders_status_created_at ON orders (status, created_at)");
  await ensureIndex("idx_products_visible_category", "CREATE INDEX IF NOT EXISTS idx_products_visible_category ON products (visible, category)");
  await ensureIndex("idx_products_visible_featured", "CREATE INDEX IF NOT EXISTS idx_products_visible_featured ON products (visible, featured)");
  await ensureIndex("idx_pending_orders_created_at", "CREATE INDEX IF NOT EXISTS idx_pending_orders_created_at ON pending_orders (created_at)");

  // Migration 007
  await addColumn("products", "coming_soon", "coming_soon INTEGER NOT NULL DEFAULT 0");

  // Migration 008 (admin product sorting and filtered pagination)
  await ensureIndex("idx_products_created_at", "CREATE INDEX IF NOT EXISTS idx_products_created_at ON products (created_at)");
  await ensureIndex("idx_products_category_created_at", "CREATE INDEX IF NOT EXISTS idx_products_category_created_at ON products (category, created_at)");

  console.log("✅ Schema check complete.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Schema check failed:", err);
    process.exit(1);
  });
