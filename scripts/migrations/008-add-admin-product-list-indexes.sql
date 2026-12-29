-- Support newest-first pagination in the admin products list.
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products (created_at);
CREATE INDEX IF NOT EXISTS idx_products_category_created_at ON products (category, created_at);
