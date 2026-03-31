# Go-Live Checklist — feature/sync-orders

> Branch: `feature/sync-orders` → `master`
> Date: 2026-03-25

---

## 1. BigQuery Setup

### 1.1 Dataset

| Dataset | Status | Action |
|---------|--------|--------|
| `firestore_sync` | ✅ Có | — |
| `firestore_export` | ✅ Có | — |
| `orders` | ✅ Có | — |
| `subscription_contracts` | ✅ Có | — |
| `shopifyProducts` | ✅ Có | — |
| `shopifyOrders` | ❌ Chưa có | Tạo dataset |

### 1.2 Pipeline Tables (dataset: `firestore_sync`)

Cả 3 tables + 1 view sẽ được tạo tự động khi chạy **full load** từ `pipelineBQService.js`.

| Table/View | Status | Action |
|------------|--------|--------|
| `subscription_status_events` | ❌ Chưa có | Chạy full load pipeline |
| `subscription_status_events_expanded` | ❌ Chưa có | Chạy full load pipeline |
| `subscription_active_intervals` | ❌ Chưa có | Chạy full load pipeline |
| `subscription_active_intervals_latest` (view) | ❌ Chưa có | Tự tạo khi chạy pipeline |

### 1.3 View chain `analytic_orders` (dataset: `firestore_sync`)

`analytic_orders` là **VIEW** (không phải TABLE), phụ thuộc chuỗi:

| Item | Type | Status | Action |
|------|------|--------|--------|
| `shopifyOrders_changelog_partitioned` | TABLE | ❌ Chưa có | Tạo table + sync data từ Firestore |
| `shopifyOrders_changelog_partitioned_clean` | TABLE | ❌ Chưa có | Tạo table + sync data |
| `shopify_orders_latest` | VIEW | ❌ Chưa có | Tạo view |
| `analytic_orders` | VIEW | ❌ Chưa có | Tạo view |
| `orders_latest` | VIEW | ✅ Đã có | — |
| `processed_orders_view` | VIEW | ✅ Đã có | — |

> **Quan trọng:** `get_order_metrics` procedure phụ thuộc vào `analytic_orders`. Nếu thiếu → Revenue tab + Common analytics sẽ lỗi.
> Xem chi tiết SQL tại `docs/bigquery-setup-production.md` Step 2.

### 1.4 Stored Procedures — `firestore_sync`

| Procedure | Status | Source file |
|-----------|--------|-------------|
| `get_order_metrics` | ❌ Chưa có | `api_doc/bq-procedures/get_order_metrics.sql` |
| `subscription_metrics_by_variant` | ❌ Chưa có | `api_doc/bq-procedures/subscription_metrics_by_variant.sql` |
| `subscription_cycle_distribution` | ❌ Chưa có | `api_doc/bq-procedures/subscription_cycle_distribution.sql` |
| `get_active_subscriptions_growth` | ❌ Chưa có | `api_doc/analytics_procedures.sql` |
| `get_net_subscription_change` | ❌ Chưa có | `api_doc/analytics_procedures.sql` |

### 1.5 Stored Procedures — `orders`

| Procedure | Status | Source file |
|-----------|--------|-------------|
| `get_subscription_orders_growth` | ❌ Chưa có | `commands/createOrderProcedure.sql` |
| `get_subscription_revenue_growth` | ❌ Chưa có | `commands/createOrderProcedure.sql` |
| `forecast_by_variant` | ❌ Chưa có | `commands/createProceduresV2.sql` |

### 1.6 Tables/Procedures đã có sẵn (OK)

- [x] `subscriptionContracts_changelog_partitioned`
- [x] `subscriptionContracts_latest` (view)
- [x] `orders_changelog_partitioned`
- [x] Monthly order tables (`orders_changelog_*`)
- [x] Monthly contract tables (`subscriptionContracts_changelog_*`)
- [x] Order procedures cũ (`get_processed_orders`, `get_failure_orders`, `get_upcoming_orders`, `get_skipped_orders`)

---

## 2. Firebase Config

### 2.1 Firebase Functions Config

| Key | Expected Value | Status |
|-----|---------------|--------|
| `big_query.trigger_project_id` | `avada-subscription-app` | ✅ Đúng |
| `big_query.dataset_id` | `firestore_sync` | ✅ Đúng |

### 2.2 Code Fix

| File | Issue | Status |
|------|-------|--------|
| `src/const/bigQuery/pipelineQueries.js` | Hardcode `ag-subscriptions-staging-3` → dùng `bigQueryConfig.triggerProjectId` | ✅ Đã sửa |

---

## 3. Infrastructure

| Item | Action | Status |
|------|--------|--------|
| PubSub topic `sync-orders-subscriber` | Verify/tạo trên production | ⬜ |
| Cloud Function `syncOrdersSubscriber` | Memory: 2GB, Timeout: 540s — verify resource | ⬜ |
| Cloud Storage bucket `avada-subscription-app.appspot.com` | Verify quyền write cho SA | ⬜ |
| SA permissions | BigQuery Data Editor + Job User + Storage Object Admin | ⬜ |
| Firestore indexes | Deploy `firestore.indexes.json` (xóa ~3332 dòng index cũ) | ⬜ |

---

## 4. Dependencies

### 4.1 Backend (`packages/functions`)

| Package | Version | Purpose |
|---------|---------|---------|
| `@google-cloud/storage` | ^6.12.0 | JSONL chunking to Cloud Storage |
| `crypto-js` | ^4.2.0 | Encryption |
| `uuid` | ^8.3.2 | Unique ID generation |
| `lodash` | ^4.17.21 | Utility functions |

### 4.2 Frontend (`packages/assets`)

| Package | Version | Purpose |
|---------|---------|---------|
| `@shopify/polaris-viz` | 16.16.0 | Charts cho Analytics |
| `@tanstack/react-query` | ^5.90.10 | Data fetching cho Analytics |

### 4.3 Root

| Package | Version | Purpose |
|---------|---------|---------|
| `cheerio` | 1.0.0 (resolution) | HTML parsing in bulk operations |

---

## 5. Feature Gating

| Feature Key | Allowed Plans | Verify |
|-------------|---------------|--------|
| `subscription-analytics` | ADVANCED, ENTERPRISE | ⬜ |

- [ ] Free/Starter plan: hiện sample data + lock overlay
- [ ] Advanced+ plan: hiện data thật
- [ ] Upgrade modal hoạt động đúng

---

## 6. Frontend Testing

### 6.1 Routes mới

| Route | Page | Verify |
|-------|------|--------|
| `/analytics` | Analytics dashboard | ⬜ |
| `/analytics/forecasting` | Forecasting page | ⬜ |

### 6.2 Navigation

- [ ] Menu "Analytics" hiển thị đúng với icon `ChartLineIcon`

### 6.3 Analytics Page

- [ ] Tab Revenue — chart + comparison table
- [ ] Tab Orders — funnel + breakdown table + comparison
- [ ] Tab Subscriptions — growth chart + cycle distribution + donut chart
- [ ] DateRangePicker — preset ranges + custom range
- [ ] ProductVariantPicker — filter theo variant
- [ ] Sync status banner — hiện khi đang sync orders

### 6.4 Forecasting Page

- [ ] IndexTable hiện dữ liệu forecast
- [ ] Timeframe selector (7 days, 1 month, 3 months, 6 months)
- [ ] Export CSV
- [ ] Lock overlay cho plan thấp hơn Advanced

---

## 7. Backend Testing

### 7.1 API Endpoints mới

| Method | Endpoint | Verify |
|--------|----------|--------|
| POST | `/api/analytics/:type` | ⬜ |
| POST | `/api/subscription-order-products` | ⬜ |

### 7.2 Analytics Types

- [ ] `common` — tổng quan metrics
- [ ] `subscriptions` — subscription trends
- [ ] `revenue` — revenue breakdown
- [ ] `orders` — order metrics
- [ ] `average-order-cycle` — cycle trung bình
- [ ] `first-time-orders-by-customer-type` — phân loại khách mới
- [ ] `forecasting` — dự báo inventory
- [ ] `forecasting-export` — export CSV

### 7.3 Background Sync Orders

- [ ] Bulk operation trigger → PubSub message
- [ ] `syncOrdersSubscriber` nhận message → stream JSONL → chunk 300 dòng → upload Cloud Storage
- [ ] Background activity tracking trong Firestore

---

## 8. Monitoring & Rollback

### 8.1 Monitoring sau go-live

- [ ] `syncOrdersSubscriber` PubSub — theo dõi failures
- [ ] BigQuery procedure execution time & cost
- [ ] Cloud Storage chunking operations
- [ ] Analytics API response time

### 8.2 Rollback plan

1. Disable menu Analytics trong `navigation.js`
2. Revert analytics routes trong `api.js`
3. Restore Firestore indexes nếu cần (giữ bản backup)
4. BigQuery procedures/tables có thể giữ nguyên (không ảnh hưởng)

---

## 9. Deploy Order

```
1. yarn install (cài dependencies mới)
2. Tạo dataset shopifyOrders trên BigQuery
3. Tạo table analytic_orders + sync data
4. Deploy 5 procedures → firestore_sync
5. Deploy 3 procedures → orders
6. Chạy full load pipeline → tạo pipeline tables
7. Deploy Cloud Functions (firebase deploy --only functions)
8. Deploy Hosting (firebase deploy --only hosting)
9. Deploy Firestore indexes (firebase deploy --only firestore:indexes) ← cuối cùng
10. Verify trên production
```

---

## Known Issues

- ⚠️ Reactivation logic trong `subscription_metrics_by_variant` chưa fully track status transitions within period — cần document và monitor
