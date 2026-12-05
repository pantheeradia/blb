-- Add `coming_soon` to `products`.
--
-- When true, the product is shown in the shop but locked/translucent and
-- cannot be added to cart — used to preview an upcoming product before it's
-- actually available for purchase.
--
-- Before running, verify the column does not already exist:
--   turso db shell <db-name> \
--     "SELECT name FROM pragma_table_info('products') WHERE name='coming_soon';"
-- Only run the ALTER below if that returns no rows.

ALTER TABLE products ADD COLUMN coming_soon INTEGER NOT NULL DEFAULT 0;
