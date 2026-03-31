-- BigQuery Stored Procedure: get_subscription_product_variants
-- Dataset: firestore_export
-- Purpose: Get subscription products with variant info from changelog table
-- Optimized for forecasting - avoids Firestore getAllSubscriptionProducts
--
-- Usage:
-- CALL `avada-subscription-app.firestore_export.get_subscription_product_variants`(
--   "shop123",
--   "*",
--   ""
-- );
--
-- Returns: document_id, shop_id, product_id, product_name, shopify_variants (JSON array)
--
-- This procedure should be created in BigQuery Console:
-- 1. Go to BigQuery Console
-- 2. Select dataset: firestore_export
-- 3. Create new Stored Procedure
-- 4. Copy and execute this SQL

CREATE OR REPLACE PROCEDURE `avada-subscription-app.firestore_export.get_subscription_product_variants`(
  shop_id_param STRING,
  selected_fields STRING,
  where_clauses STRING
)
BEGIN
  DECLARE sql STRING;

  SET sql = """
  WITH latest_products AS (
    SELECT DISTINCT
      document_id,
      shop_id,
      product_id,
      product_name,
      plan_types,
      created_at,
      timestamp,
      data
    FROM (
      SELECT
        document_id,
        FIRST_VALUE(shop_id) OVER w AS shop_id,
        FIRST_VALUE(product_id) OVER w AS product_id,
        FIRST_VALUE(product_name IGNORE NULLS) OVER w AS product_name,
        FIRST_VALUE(plan_types IGNORE NULLS) OVER w AS plan_types,
        FIRST_VALUE(created_at) OVER w AS created_at,
        FIRST_VALUE(timestamp) OVER w AS timestamp,
        FIRST_VALUE(data IGNORE NULLS) OVER w AS data,
        FIRST_VALUE(operation) OVER w = 'DELETE' AS is_deleted
      FROM
        `avada-subscription-app.firestore_export.subscriptionProducts_changelog_partitioned_clean`
      WINDOW w AS (PARTITION BY document_id ORDER BY timestamp DESC, event_id DESC)
    )
    WHERE NOT is_deleted
  ),

  -- Extract shopify_variants from data JSON and flatten to variant level
  product_variants AS (
    SELECT
      p.document_id,
      p.shop_id,
      p.product_id,
      p.product_name,
      p.plan_types,
      p.created_at,
      p.timestamp AS updated_at,
      -- Parse shopifyVariants JSON array
      JSON_QUERY(p.data, '$.shopifyVariants') AS shopify_variants_json,
      -- Check if shopifyVariants exists and is not empty
      ARRAY_LENGTH(JSON_EXTRACT_ARRAY(IFNULL(JSON_QUERY(p.data, '$.shopifyVariants'), '[]'))) > 0 AS has_shopify_variants
    FROM latest_products p
    WHERE p.shop_id = @shop_id_param
  )
  """;

  -- Build SELECT
  IF selected_fields IS NOT NULL AND selected_fields != '' THEN
    SET sql = FORMAT("%s SELECT %s FROM product_variants", sql, selected_fields);
  ELSE
    SET sql = FORMAT("%s SELECT * FROM product_variants", sql);
  END IF;

  -- Build WHERE
  IF where_clauses IS NOT NULL AND where_clauses != '' THEN
    SET sql = FORMAT("%s %s", sql, where_clauses);
  END IF;

  EXECUTE IMMEDIATE sql USING shop_id_param AS shop_id_param;
END;

-- Example call:
-- CALL `avada-subscription-app.firestore_export.get_subscription_product_variants`(
--   "lflj9wKP3M490hCTT107",
--   "document_id, shop_id, product_id, product_name, shopify_variants_json, has_shopify_variants",
--   ""
-- );
