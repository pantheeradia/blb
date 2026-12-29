# Turso Migrations

Incremental, forward-only SQL migrations to apply on top of an existing Turso
database. `scripts/turso-ddl.sql` is the full, current schema (for fresh DBs);
the files here are the ALTER statements to bring an **existing** DB up to date.

## Naming

`NNN-descriptive-name.sql` — 3-digit zero-padded, dash-separated, lowercase.
Numbers are sequential and never reused.

## Running a migration

```bash
turso db shell <db-name> < scripts/migrations/001-add-product-visible.sql
```

## Rules

- Each migration must be safe to run exactly once, in order.
- `ALTER TABLE ... ADD COLUMN` is **not** idempotent in SQLite. Before running,
  verify the column does not already exist:

  ```bash
  turso db shell <db-name> \
    "SELECT name FROM pragma_table_info('<table>') WHERE name='<column>';"
  ```

  Only run the ALTER if that returns no rows.
- Data migrations (INSERT/UPDATE) should use idempotent patterns like
  `INSERT OR REPLACE` to allow safe re-runs.
- When adding a migration here, also update `scripts/turso-ddl.sql` so the full
  schema stays in sync for fresh databases.

## Applied migrations

| #   | File                            | Description                              |
| --- | ------------------------------- | ---------------------------------------- |
| 001 | `001-add-product-visible.sql`   | Add `visible` column to `products` (Show/Hide on site) |
| 002 | `002-add-ground-coffee-options.sql` | Add `weight_options` + `brewing_equipment_options` to `products`, and `selected_weight` + `brewing_equipment` to `order_items` (ground coffee variant selection) |
| 003 | `003-add-instant-premix-options.sql` | Add `options` to `products` (instant premix product type and variant configs) |
| 005 | `005-seed-instant-premix-products.sql` | Seed 13 Instant Premix product variants (uses INSERT OR REPLACE for idempotency) |
| 006 | `006-add-query-indexes.sql` | Add composite indexes for common order/product filters and pending-order cleanup |
| 007 | `007-add-product-coming-soon.sql` | Add `coming_soon` column to `products` (locked/translucent preview before a product is purchasable) |
| 008 | `008-add-admin-product-list-indexes.sql` | Add indexes for newest-first product lists and category-filtered pagination |

## Automatic schema sync on every build

`scripts/ensure-schema.ts` bundles every additive migration above (001, 002,
003, 006, 007, 008 - everything except the one-time data seed, 005) into a single
idempotent script, and `npm run build` now runs it automatically before
`next build`. This means every deploy (local build, or Vercel building a
merge to `main`) self-heals the schema against whichever DB that build's
`TURSO_DATABASE_URL`/`TURSO_AUTH_TOKEN` point at — no manual migration step
needed for day-to-day additive changes.

When you add a new additive migration, also add its column/index to
`ensure-schema.ts` so future builds keep picking it up automatically. Keep
one-time data migrations (like 005) as standalone manual scripts — never
add a data-seeding step here, since it would silently re-run (and could
clobber admin edits) on every single build.
