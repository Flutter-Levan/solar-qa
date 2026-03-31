-- BigQuery Stored Procedure: forecast_by_variant
-- Dataset: orders
-- Purpose: Aggregate forecasted quantity by variant from upcoming orders
--
-- Usage:
-- CALL `avada-subscription-app.orders.forecast_by_variant`(
--   "orders_changelog_DEC_25",
--   "*",
--   "WHERE shop_id = 'shop123' ORDER BY forecast_6months DESC LIMIT 10 OFFSET 0"
-- );
--
-- This procedure should be created in BigQuery Console:
-- 1. Go to BigQuery Console
-- 2. Select dataset: orders
-- 3. Create new Stored Procedure
-- 4. Copy and execute this SQL

CREATE OR REPLACE PROCEDURE `avada-subscription-app.orders.forecast_by_variant`(
  table_name STRING,
  selected_fields STRING,
  where_clauses STRING
)
BEGIN
  DECLARE sql STRING;

  SET sql = FORMAT("""
  WITH order_latest AS (
    SELECT *
    FROM (
      SELECT
        *,
        ROW_NUMBER() OVER (PARTITION BY document_id ORDER BY timestamp DESC) AS rn,
        operation = "DELETE" AS is_deleted
      FROM `avada-subscription-app.orders.%s`
    )
    WHERE rn = 1 AND NOT is_deleted
  ),

  -- Get ALL upcoming orders (not just next order like upcoming_orders)
  -- Note: TIMESTAMP_ADD doesn't support MONTH interval, so we use DAY approximation
  -- 30 days ~ 1 month, 90 days ~ 3 months, 180 days ~ 6 months
  all_upcoming_orders AS (
    SELECT o.*
    FROM order_latest o
    WHERE o.status = "UNBILLED"
      AND (o.skipped IS NULL OR o.skipped = FALSE)
      AND o.billing_attempt_expected_date >= CURRENT_TIMESTAMP()
      AND o.billing_attempt_expected_date <= TIMESTAMP_ADD(CURRENT_TIMESTAMP(), INTERVAL 180 DAY)
  ),

  -- Extract variant info and aggregate quantity by variant and timeframe
  -- Only group by shopId and variantId to prevent duplicates from metadata changes
  forecast_aggregation AS (
    SELECT
      shop_id AS shopId,
      -- Extract numeric ID from variant.id (handles both GraphQL ID 'gid://shopify/ProductVariant/123' and numeric '123')
      CASE
        WHEN JSON_VALUE(line, '$.product.variant.id') LIKE 'gid://shopify/ProductVariant/%%'
        THEN REGEXP_EXTRACT(JSON_VALUE(line, '$.product.variant.id'), r'gid://shopify/ProductVariant/([0-9]+)')
        ELSE JSON_VALUE(line, '$.product.variant.id')
      END AS variantId,
      -- Extract numeric ID from product.id (handles both GraphQL ID and numeric)
      MAX(CASE
        WHEN JSON_VALUE(line, '$.product.id') LIKE 'gid://shopify/Product/%%'
        THEN REGEXP_EXTRACT(JSON_VALUE(line, '$.product.id'), r'gid://shopify/Product/([0-9]+)')
        ELSE JSON_VALUE(line, '$.product.id')
      END) AS productId,
      -- Keep raw product ID for filtering (before extraction)
      MAX(JSON_VALUE(line, '$.product.id')) AS rawProductId,
      -- Extract product/variant info for display (use MAX to get latest non-empty value)
      MAX(COALESCE(JSON_VALUE(line, '$.product.title'), '')) AS productTitle,
      MAX(COALESCE(JSON_VALUE(line, '$.product.variant.title'), '')) AS variantTitle,
      MAX(COALESCE(JSON_VALUE(line, '$.product.variant.sku'), '')) AS sku,
      MAX(COALESCE(JSON_VALUE(line, '$.product.image'), '')) AS productImage,

      -- Sum quantity for each timeframe (cumulative)
      -- Using DAY intervals: 7 days, 30 days (~1 month), 90 days (~3 months), 180 days (~6 months)
      COALESCE(SUM(CASE
        WHEN billing_attempt_expected_date <= TIMESTAMP_ADD(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)
        THEN CAST(JSON_VALUE(line, '$.product.quantity') AS INT64)
        ELSE 0
      END), 0) AS forecast7days,

      COALESCE(SUM(CASE
        WHEN billing_attempt_expected_date <= TIMESTAMP_ADD(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)
        THEN CAST(JSON_VALUE(line, '$.product.quantity') AS INT64)
        ELSE 0
      END), 0) AS forecast1month,

      COALESCE(SUM(CASE
        WHEN billing_attempt_expected_date <= TIMESTAMP_ADD(CURRENT_TIMESTAMP(), INTERVAL 90 DAY)
        THEN CAST(JSON_VALUE(line, '$.product.quantity') AS INT64)
        ELSE 0
      END), 0) AS forecast3months,

      COALESCE(SUM(CAST(JSON_VALUE(line, '$.product.quantity') AS INT64)), 0) AS forecast6months

    FROM all_upcoming_orders
    CROSS JOIN UNNEST(JSON_EXTRACT_ARRAY(lines)) AS line
    WHERE JSON_VALUE(line, '$.product.variant.id') IS NOT NULL
    GROUP BY shopId, variantId
  )
  """, table_name);

  -- Build SELECT
  IF selected_fields IS NOT NULL AND selected_fields != '' THEN
    SET sql = FORMAT("%s SELECT %s FROM forecast_aggregation", sql, selected_fields);
  ELSE
    SET sql = FORMAT("%s SELECT * FROM forecast_aggregation", sql);
  END IF;

  -- Build WHERE/ORDER BY/LIMIT
  IF where_clauses IS NOT NULL AND where_clauses != '' THEN
    SET sql = FORMAT("%s %s", sql, where_clauses);
  END IF;

  EXECUTE IMMEDIATE sql;
END
