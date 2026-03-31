# Plan: Billing History Feature

## Overview
Build a comprehensive billing history system that displays subscription fees (from Shopify Partner API) and transaction fees (from app usage charges) in a modal on the Pricing page. All billing data will be stored in BigQuery for analytics and historical tracking.

## Complexity: L (Large)
- 15-20 tasks across backend, BigQuery, and frontend layers
- Multiple integrations: Shopify Partner API, BigQuery, existing charge system
- Complex business logic: multiple fee types, dunning amounts, trial handling
- Cron job setup for daily sync

---

## Core Logic (Priority 1)
1. BigQuery table schema and setup
2. Partner API integration service (subscription fees sync)
3. Transaction fee recording in chargeUsageFee
4. Cron job for daily subscription fee sync
5. API endpoint to fetch billing history from BigQuery

## Minimal UI (Priority 2)
1. Button on Pricing page to open modal
2. Basic table displaying billing records
3. Search and basic filters

## Polish Later (Priority 3)
1. Advanced filters (date range, type, status)
2. Sort functionality
3. Multiple cycles expand/collapse
4. Tooltips for special cases
5. Empty states and loading states

---

## Research Findings

### Existing Patterns Found
- **Charge repository**: `/packages/functions/src/repositories/chargeRepository.js` - Already saves charges to Firestore `joySubscriptionCharges` collection
- **chargeUsageFee**: `/packages/functions/src/services/subscriptionService.js:278` - Creates usage charges, saves to Firestore
- **Cron services**: `/packages/functions/src/services/cron/` - Multiple cron job examples (triggerShopUsageChargeService.js, etc.)
- **BigQuery skill**: `.claude/skills/bigquery/SKILL.md` - Table design, query patterns, batch insert patterns
- **Reference project**: `/Users/avada/erp-prod` - Shows Partner API integration pattern in `shopifyPartnerService.js` and daily sync in `dailySyncTransactions.js`

### Shopify Partner API Strategy
- **API to use**: Shopify Partner GraphQL API
- **Key queries**:
  - `transactions` query with types `[APP_SUBSCRIPTION_SALE, APP_USAGE_SALE]`
  - Supports pagination via cursor
  - Filter by `createdAtMin` and `createdAtMax` for date ranges
- **Authentication**: Requires Partner API access token (stored in Firebase config as `shopify_partner.joy_subscription_token`)
- **Rate limit consideration**: Standard GraphQL rate limits apply, but daily sync is low-volume
- **Estimated API calls**: 1-2 calls per day (paginated if > 50 transactions/day)

### Volume Analysis
- Expected data volume: ~100-500 billing records per shop over lifetime
- Transaction fee records: ~12 per year per shop (monthly)
- Subscription fee records: ~12 per year per shop (every 30 days)
- Free trial records: 1 per shop
- Recommended approach: **BigQuery with partitioning** for all shops' data
- Rationale: Historical data, analytics queries, full-text search capability

### Firestore vs BigQuery Decision
**Use BigQuery for billing history because:**
- Long-term historical data (need to retain forever)
- Analytics queries across all shops
- Search functionality across multiple fields
- Cost-effective for read-heavy, append-only data

**Keep Firestore for:**
- Active charge tracking (joySubscriptionCharges collection)
- Real-time dunning amounts on shops collection

---

## Implementation Steps

### Phase 1: Backend (Core Logic)

#### 1.1 BigQuery Setup

| Action | File | Description |
|--------|------|-------------|
| Create | `docs/features/billing-history/bigquery-schema.sql` | BigQuery table creation command |
| Create | `packages/functions/src/services/bigQuery/billingHistoryBigQService.js` | BigQuery service for billing history operations |

**BigQuery Table Schema** (see section below)

#### 1.2 Shopify Partner API Integration

| Action | File | Description |
|--------|------|-------------|
| Create | `packages/functions/src/config/shopifyPartner.js` | Partner API configuration (token from Firebase config) |
| Create | `packages/functions/src/services/shopifyPartnerService.js` | Partner API service - fetch transactions |
| Create | `packages/functions/src/helpers/billing/billingNumberGenerator.js` | Generate billing numbers (e.g., TF-0801-01, SF-0801-01) |

**Pattern to follow**: Reference `/Users/avada/erp-prod/packages/functions/src/services/shopifyPartnerService.js`

#### 1.3 Transaction Fee Recording Enhancement

| Action | File | Description |
|--------|------|-------------|
| Modify | `packages/functions/src/services/subscriptionService.js` | Add BigQuery insert after saveCharge (line 323-331) |
| Create | `packages/functions/src/services/billing/recordTransactionFeeService.js` | Service to record transaction fee to BigQuery with all metadata |

**Logic to add:**
- After successful charge (line 318-331): Insert to BigQuery with status "Paid"
- When skipped due to < $10 (line 303-316): Insert to BigQuery with status "Add to next cycle"
- When skipped due to trial (line 303-316): Insert to BigQuery with status "Add to next cycle" (trial)
- When charge fails (line 344-358): Insert to BigQuery with status "Failed"

#### 1.4 Free Trial Recording

| Action | File | Description |
|--------|------|-------------|
| Create | `packages/functions/src/services/billing/recordFreeTrialService.js` | Record free trial start to BigQuery |
| Identify | Plan upgrade handler location | Find where shop upgrades from FREE to STARTER/ADVANCED |
| Modify | Plan upgrade handler | Call recordFreeTrial when shop first activates paid plan |

#### 1.5 Subscription Fee Sync (Cron Job)

| Action | File | Description |
|--------|------|-------------|
| Create | `packages/functions/src/services/cron/dailySyncSubscriptionFees.js` | Daily cron to fetch Partner API transactions and save to BigQuery |
| Modify | Cron handler | Add dailySyncSubscriptionFees to cron schedule |

**Pattern**: Follow `/Users/avada/erp-prod/packages/functions/src/handlers/cron/dailySyncTransactions.js`

#### 1.6 API Endpoint

| Action | File | Description |
|--------|------|-------------|
| Create | `packages/functions/src/controllers/billingHistoryController.js` | Controller for billing history endpoints |
| Create | `packages/functions/src/services/billingHistoryService.js` | Service layer to query BigQuery and format data |
| Modify | `packages/functions/src/routes/api.js` | Add route: `GET /billing-history` |

**API Response Format:**
```javascript
{
  success: true,
  data: [
    {
      id: "...",
      date: "2025-06-01T00:00:00Z",
      billingNumber: "TF-0601-01",
      type: "transaction_fee", // or "subscription_fee", "free_trial", "reinstall"
      status: "paid", // or "add_to_next_cycle", "failed"
      cycle: "Apr 15 - May 14", // or null for multiple cycles
      multipleCycles: [ // only if multiple cycles
        {cycle: "Apr 1 - Apr 30", amount: 5.50},
        {cycle: "May 1 - May 31 (Trial)", amount: 4.50}
      ],
      amount: 10.00,
      planName: "Starter", // for subscription_fee type
      statusReason: "trial" // or "below_minimum", "uninstalled"
    }
  ],
  pagination: {
    total: 150,
    page: 1,
    limit: 20
  }
}
```

### Phase 2: Minimal UI

| Action | File | Description |
|--------|------|-------------|
| Create | `packages/assets/src/pages/pricing/BillingHistoryModal.js` | Modal component for billing history |
| Create | `packages/assets/src/pages/pricing/components/BillingHistoryTable.js` | Table component displaying records |
| Modify | `packages/assets/src/pages/pricing/index.js` | Add "Billing history" button in header |
| Create | `packages/assets/src/hooks/useBillingHistory.js` | Custom hook to fetch billing history data |

**Minimal UI includes:**
- Button to open modal
- Modal with close button
- Table with columns: Date, Billing Number, Type, Status, Cycle, Amount
- Basic search bar
- Loading state

### Phase 3: Polish (Later)

- [ ] Date range filter
- [ ] Type filter dropdown (Transaction fee, Subscription fee)
- [ ] Status filter dropdown (Paid, Failed, Add to next cycle)
- [ ] Sort by date and amount
- [ ] Multiple cycles expand/collapse UI
- [ ] Tooltips for "Add to next cycle" and "Failed" statuses
- [ ] Empty state design
- [ ] Pagination controls
- [ ] Export to CSV (optional)

---

## BigQuery Schema

### Table: `billing.history`

```sql
CREATE TABLE `your-project-id.billing.history` (
  -- Primary identification
  id STRING NOT NULL,                      -- Unique ID for this billing record
  shop_id STRING NOT NULL,                  -- Shop identifier
  shopify_domain STRING,                    -- Shop's Shopify domain

  -- Billing details
  billing_number STRING,                    -- e.g., "TF-0601-01", "SF-0601-01", "--" for reinstall
  type STRING NOT NULL,                     -- "transaction_fee", "subscription_fee", "free_trial", "reinstall"
  status STRING NOT NULL,                   -- "paid", "add_to_next_cycle", "failed"
  status_reason STRING,                     -- "trial", "below_minimum", "uninstalled"

  -- Amount details
  amount FLOAT64,                           -- Total amount charged (null for free_trial, reinstall)
  gross_amount FLOAT64,                     -- Gross amount (for Partner API data)
  net_amount FLOAT64,                       -- Net amount after Shopify fee (for Partner API data)
  shopify_fee FLOAT64,                      -- Shopify's commission (for Partner API data)

  -- Cycle information
  cycle_start DATE,                         -- Billing cycle start date
  cycle_end DATE,                           -- Billing cycle end date
  is_multiple_cycles BOOLEAN,               -- True if this charge includes multiple cycles
  cycles JSON,                              -- Array of cycle objects for multiple cycles
                                            -- Example: [{"cycle_start": "2025-04-01", "cycle_end": "2025-04-30", "amount": 5.50, "is_trial": false}]

  -- Plan details (for subscription_fee)
  plan_name STRING,                         -- "Starter", "Advanced" (for subscription_fee type)

  -- Charge references
  charge_id STRING,                         -- Shopify charge ID
  recurring_charge_id STRING,               -- Recurring charge ID (for usage charges)
  transaction_id STRING,                    -- Partner API transaction ID (for subscription fees)

  -- Dunning tracking
  dunning_amount FLOAT64,                   -- Amount added to dunning (for add_to_next_cycle status)

  -- Timestamps
  billing_date TIMESTAMP NOT NULL,          -- Date this billing event occurred
  created_at TIMESTAMP NOT NULL,            -- Record creation timestamp

  -- Metadata
  gateway STRING,                           -- "shopify" (from Shopify billing)
  source STRING NOT NULL                    -- "usage_charge", "partner_api", "free_trial", "manual"
)
PARTITION BY DATE(billing_date)
CLUSTER BY shop_id, type, status;

-- Indexes are automatically created for partition and cluster columns
```

**Partitioning Strategy:**
- Partition by `billing_date` - Most queries will filter by date range
- Cluster by `shop_id, type, status` - Common filter fields in queries

**TTL Policy:**
- **NO TTL** - Billing records are permanent historical data

**Estimated Storage:**
- ~500 bytes per record
- 10,000 shops × 50 records/shop = 500K records
- ~250MB total (very small, negligible cost)

---

## BigQuery Table Creation Command

```bash
# Set your project ID
export PROJECT_ID="your-firebase-project-id"

# Create dataset (if not exists)
bq mk --dataset --location=US ${PROJECT_ID}:billing

# Create table with schema
bq mk --table \
  ${PROJECT_ID}:billing.history \
  id:STRING,shop_id:STRING,shopify_domain:STRING,billing_number:STRING,type:STRING,status:STRING,status_reason:STRING,amount:FLOAT,gross_amount:FLOAT,net_amount:FLOAT,shopify_fee:FLOAT,cycle_start:DATE,cycle_end:DATE,is_multiple_cycles:BOOLEAN,cycles:JSON,plan_name:STRING,charge_id:STRING,recurring_charge_id:STRING,transaction_id:STRING,dunning_amount:FLOAT,billing_date:TIMESTAMP,created_at:TIMESTAMP,gateway:STRING,source:STRING \
  --time_partitioning_field=billing_date \
  --clustering_fields=shop_id,type,status
```

---

## Firestore Schema

**No new Firestore collections needed.**

Existing collections used:
- `shops` - Read shopId, plan, dunningAmount, trial dates
- `joySubscriptionCharges` - Existing charge tracking (unchanged)

---

## Shopify Partner API GraphQL

### Query: Fetch Transactions

```graphql
query GetTransactions($appId: ID!, $after: String, $min: DateTime, $max: DateTime) {
  transactions(
    appId: $appId
    types: [APP_SUBSCRIPTION_SALE, APP_USAGE_SALE]
    after: $after
    createdAtMin: $min
    createdAtMax: $max
    first: 50
  ) {
    edges {
      cursor
      node {
        id
        createdAt
        ... on AppSubscriptionSale {
          id
          grossAmount {
            amount
          }
          netAmount {
            amount
          }
          shopifyFee {
            amount
          }
          chargeId
          shop {
            myshopifyDomain
          }
        }
        ... on AppUsageSale {
          id
          grossAmount {
            amount
          }
          netAmount {
            amount
          }
          shopifyFee {
            amount
          }
          chargeId
          shop {
            myshopifyDomain
          }
        }
      }
    }
  }
}
```

**Variables:**
```json
{
  "appId": "gid://partners/App/143274803201",
  "min": "2025-06-01T00:00:00Z",
  "max": "2025-06-02T00:00:00Z"
}
```

---

## Background Processing (Cron Job)

### Daily Sync Subscription Fees

**Schedule:** Daily at 2:00 AM UTC (after Shopify finalizes previous day's transactions)

**Task Type:** Cron schedule

**Implementation:**

```javascript
// services/cron/dailySyncSubscriptionFees.js
export async function dailySyncSubscriptionFees() {
  // 1. Get yesterday's date range
  const {min, max} = getYesterdayRange();

  // 2. Fetch transactions from Partner API
  const transactions = await fetchTransactionsFromPartnerAPI({min, max});

  // 3. Transform to BigQuery format
  const billingRecords = transactions.map(transformToBillingRecord);

  // 4. Batch insert to BigQuery (1000 at a time)
  await insertBillingRecordsToBigQuery(billingRecords);

  console.log(`Synced ${billingRecords.length} subscription fee records`);
}
```

**Cron Configuration:**
```javascript
// In index.js or cron handler
export const dailySubscriptionFeeSync = functions
  .runWith({timeoutSeconds: 120, memory: '256MB'})
  .pubsub.schedule('0 2 * * *')  // Daily at 2:00 AM UTC
  .timeZone('UTC')
  .onRun(dailySyncSubscriptionFees);
```

**No Cloud Tasks needed** - Cron is sufficient for daily batch sync.

---

## Cost Analysis

### BigQuery Cost

**Storage:**
- 500K records × 500 bytes = ~250MB
- Storage cost: $0.02/GB/month = $0.005/month (negligible)

**Query Cost:**
- Typical query: Filter by shop_id + date range (uses partition + cluster)
- Estimated scan: 10-50 records per query
- With partitioning/clustering: <1MB scanned per query
- Query cost: $5/TB = ~$0.000005 per query (negligible)

**Insert Cost:**
- Streaming inserts: FREE for first 200MB/day
- Daily inserts: ~100 records × 500 bytes = 50KB/day
- Cost: FREE

**Total BigQuery Cost:** <$0.01/month

### Partner API Cost

**API Calls:**
- 1-2 calls per day (paginated)
- Shopify Partner API: FREE

### Firebase Functions Cost

**Cron Job:**
- Runs once per day
- Duration: ~10-30 seconds
- Memory: 256MB
- Cost: Negligible (<$0.01/month)

**API Endpoint:**
- Pay-per-invocation
- Estimated: 10 calls/shop/month
- Cost: Negligible

**Total Cost:** <$0.02/month (essentially free)

**Value Justification:** Core feature for merchant transparency and billing clarity - cost is negligible.

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Partner API rate limits | Low | Only 1-2 calls/day, well within limits |
| Missing transaction data | Medium | Implement retry logic, log failures, manual backfill if needed |
| Shop domain mismatch | Medium | Use shopify_domain field to match shops; log unmatched transactions |
| BigQuery query performance | Low | Partitioning + clustering ensures fast queries |
| Dunning amount calculation mismatch | High | Use exact same logic as chargeUsageFee; add validation tests |
| Historical data migration | Medium | One-time backfill script for existing charges (Phase 3) |
| Multiple cycles data structure | Medium | Store as JSON array, validate format on insert |

---

## Multi-tenant Considerations

- [x] All queries scoped by shopId
- [x] BigQuery records include shop_id and shopify_domain
- [x] API endpoint uses getCurrentShop(ctx) for shop isolation
- [x] Partner API transactions filtered by shop domain
- [x] No cross-shop data leakage risk

---

## Data Flow Diagrams

### 1. Transaction Fee Recording Flow

```
chargeUsageFee (subscriptionService.js)
  ↓
  Check amount >= $10 AND not on trial
  ↓
  ├─ YES → shopify.usageCharge.create()
  │         ↓
  │         saveCharge() → Firestore (joySubscriptionCharges)
  │         ↓
  │         recordTransactionFee() → BigQuery (billing.history)
  │         - status: "paid"
  │         - amount: charged amount
  │         - cycles: single cycle
  │
  ├─ NO (< $10) → recordTransactionFee() → BigQuery
  │                - status: "add_to_next_cycle"
  │                - status_reason: "below_minimum"
  │                - dunning_amount: amount
  │
  └─ NO (trial) → recordTransactionFee() → BigQuery
                   - status: "add_to_next_cycle"
                   - status_reason: "trial"
                   - dunning_amount: amount
```

### 2. Subscription Fee Sync Flow

```
Daily Cron (2:00 AM UTC)
  ↓
  dailySyncSubscriptionFees()
  ↓
  fetchTransactionsFromPartnerAPI({min: yesterday, max: today})
  ↓
  Partner API returns transactions (APP_SUBSCRIPTION_SALE, APP_USAGE_SALE)
  ↓
  Transform each transaction:
    - Generate billing_number (SF-MMDD-XX)
    - Match shop by shopify_domain
    - Set type: "subscription_fee"
    - Set status: "paid"
    - Extract amounts (gross, net, shopify_fee)
  ↓
  Batch insert to BigQuery (1000 records at a time)
  ↓
  Log success/failures
```

### 3. Billing History Query Flow

```
Frontend: Click "Billing history" button
  ↓
  useBillingHistory hook
  ↓
  GET /api/billing-history?shopId=xxx&page=1&limit=20&search=...
  ↓
  billingHistoryController.getList()
  ↓
  billingHistoryService.getBillingHistory(shopId, query)
  ↓
  billingHistoryBigQService.queryBillingHistory()
  ↓
  BigQuery: SELECT * FROM billing.history
            WHERE shop_id = @shopId
              AND billing_date >= @startDate
              AND billing_date < @endDate
            ORDER BY billing_date DESC
            LIMIT @limit OFFSET @offset
  ↓
  Format response with pagination
  ↓
  Return to frontend
  ↓
  Render BillingHistoryTable
```

---

## Special Cases Handling

### 1. Transaction Fee < $10

**Scenario:** Monthly transaction fee calculated as $8.50

**Handling:**
1. chargeUsageFee skips charge creation
2. Updates shop.dunningAmount += 8.50
3. Calls recordTransactionFee with:
   - status: "add_to_next_cycle"
   - status_reason: "below_minimum"
   - amount: 8.50
   - dunning_amount: 8.50
4. Next month: Charge $8.50 + new month's fee if total >= $10

**BigQuery Record:**
```json
{
  "type": "transaction_fee",
  "status": "add_to_next_cycle",
  "status_reason": "below_minimum",
  "amount": 8.50,
  "is_multiple_cycles": false,
  "cycle_start": "2025-05-01",
  "cycle_end": "2025-05-31"
}
```

### 2. During Free Trial

**Scenario:** Transaction fee accrued during 14-day trial

**Handling:**
1. chargeUsageFee detects isOnTrial = true
2. Adds to dunningAmount but doesn't charge
3. Calls recordTransactionFee with:
   - status: "add_to_next_cycle"
   - status_reason: "trial"
   - is_trial flag in cycles array

**BigQuery Record:**
```json
{
  "type": "transaction_fee",
  "status": "add_to_next_cycle",
  "status_reason": "trial",
  "amount": 12.50,
  "cycles": [
    {
      "cycle_start": "2025-04-25",
      "cycle_end": "2025-04-30",
      "amount": 12.50,
      "is_trial": true
    }
  ]
}
```

### 3. Multiple Cycles Accumulated

**Scenario:** Shop has $5 from May (trial) + $4 from June (< $10) + $12 from July = $21 total

**Handling:**
1. July's chargeUsageFee calculates total: $21
2. Charges $21 to Shopify
3. Calls recordTransactionFee with:
   - status: "paid"
   - amount: 21.00
   - is_multiple_cycles: true
   - cycles: Array of 3 cycles

**BigQuery Record:**
```json
{
  "type": "transaction_fee",
  "status": "paid",
  "amount": 21.00,
  "is_multiple_cycles": true,
  "cycles": [
    {
      "cycle_start": "2025-05-01",
      "cycle_end": "2025-05-31",
      "amount": 5.00,
      "is_trial": true
    },
    {
      "cycle_start": "2025-06-01",
      "cycle_end": "2025-06-30",
      "amount": 4.00,
      "is_trial": false
    },
    {
      "cycle_start": "2025-07-01",
      "cycle_end": "2025-07-31",
      "amount": 12.00,
      "is_trial": false
    }
  ]
}
```

### 4. Uninstall App (Unpaid Transaction Fee)

**Scenario:** Shop uninstalls with $15 unpaid transaction fee

**Handling:**
1. Uninstall webhook triggers
2. Calculate outstanding transaction fee
3. Record to BigQuery:
   - status: "failed"
   - status_reason: "uninstalled"
   - amount: 15.00

**BigQuery Record:**
```json
{
  "type": "transaction_fee",
  "status": "failed",
  "status_reason": "uninstalled",
  "amount": 15.00,
  "cycle_start": "2025-06-01",
  "cycle_end": "2025-06-30"
}
```

### 5. Reinstall App

**Scenario:** Shop reinstalls after uninstalling

**Handling:**
1. Reinstall creates record:
   - type: "reinstall"
   - status: "N/A" (no charge)
   - amount: null
2. When shop upgrades to paid plan, first transaction fee includes old debt

**BigQuery Record (Reinstall):**
```json
{
  "type": "reinstall",
  "status": "N/A",
  "amount": null,
  "billing_number": "--"
}
```

**BigQuery Record (First charge after reinstall):**
```json
{
  "type": "transaction_fee",
  "status": "paid",
  "amount": 27.00,
  "is_multiple_cycles": true,
  "cycles": [
    {
      "cycle_start": "2025-03-15",
      "cycle_end": "2025-03-31",
      "amount": 15.00,
      "note": "Unpaid from previous installation"
    },
    {
      "cycle_start": "2025-08-01",
      "cycle_end": "2025-08-31",
      "amount": 12.00
    }
  ]
}
```

---

## Billing Number Format

### Format Rules

| Type | Format | Example |
|------|--------|---------|
| Transaction Fee | `TF-MMDD-XX` | `TF-0601-01` |
| Subscription Fee | `SF-MMDD-XX` | `SF-0615-02` |
| Free Trial | `FT-MMDD-XX` | `FT-0425-01` |
| Reinstall | `--` | `--` |

Where:
- `MM` = Month (01-12)
- `DD` = Day (01-31)
- `XX` = Sequence number (01-99) for same date

**Generation Logic:**
```javascript
// helpers/billing/billingNumberGenerator.js
export function generateBillingNumber(type, date, shopId) {
  if (type === 'reinstall') return '--';

  const prefix = {
    'transaction_fee': 'TF',
    'subscription_fee': 'SF',
    'free_trial': 'FT'
  }[type];

  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  // Query BigQuery for existing records with same date to get sequence
  const sequence = await getNextSequence(shopId, type, date);
  const seqStr = String(sequence).padStart(2, '0');

  return `${prefix}-${month}${day}-${seqStr}`;
}
```

---

## Testing Strategy

### Unit Tests

**Service Tests:**
- [ ] billingHistoryBigQService.insertBillingRecord - validates schema
- [ ] billingNumberGenerator.generateBillingNumber - correct format
- [ ] recordTransactionFeeService - different scenarios (paid, add_to_next_cycle, failed)
- [ ] shopifyPartnerService.fetchTransactions - pagination, date filtering

**Mock Data:**
- Mock BigQuery client responses
- Mock Shopify Partner API responses
- Mock chargeUsageFee scenarios

### Integration Tests

**API Endpoint:**
- [ ] GET /billing-history returns correct data for shop
- [ ] Search filters work correctly
- [ ] Pagination works
- [ ] Shop isolation (can't see other shops' data)

**Cron Job:**
- [ ] dailySyncSubscriptionFees fetches and inserts correctly
- [ ] Handles Partner API errors gracefully
- [ ] Deduplication (same transaction not inserted twice)

### Manual QA

**Test Scenarios:**
1. [ ] Create new shop → Verify free trial record created
2. [ ] Charge usage fee >= $10 → Verify transaction fee record with status "paid"
3. [ ] Skip charge < $10 → Verify record with status "add_to_next_cycle"
4. [ ] Charge with dunning → Verify multiple cycles recorded correctly
5. [ ] Run cron job → Verify subscription fees synced from Partner API
6. [ ] View billing history in UI → Verify all records displayed correctly
7. [ ] Search for billing number → Verify search works
8. [ ] Test with shop that has 100+ records → Verify pagination

---

## Open Questions & Decisions Needed

### 1. Partner API Access Token

**Question:** Does the subscription app have a Shopify Partner API access token configured?

**Action:** Check Firebase config for `shopify_partner.joy_subscription_token` or similar. If not, need to:
1. Generate Partner API token from Shopify Partner Dashboard
2. Add to Firebase config: `firebase functions:config:set shopify_partner.joy_subscription_token="YOUR_TOKEN"`

### 2. Partner App ID

**Question:** What is the app ID for Joy Subscription in Shopify Partner?

**Action:** From reference project, Joy Subscription app ID is `143274803201`. Confirm this is correct.

### 3. Partner ID

**Question:** What is the Partner ID for the organization?

**Action:** Check reference project config. Likely `3771872` based on joySubscription entry in erp-prod.

### 4. Free Trial Recording Trigger

**Question:** Where exactly is the code that handles shop upgrading from FREE to STARTER/ADVANCED?

**Action:** Search codebase for plan upgrade logic. Likely in:
- `afterChargeService.js`
- Charge webhook handler
- Plan upgrade controller

**Need to identify exact location to add free trial recording.**

### 5. Historical Data Migration

**Question:** Do we need to backfill historical charges from Firestore `joySubscriptionCharges` collection?

**Recommendation:** Phase 3 - Create one-time migration script to backfill existing charges to BigQuery.

### 6. Uninstall Tracking

**Question:** Is there existing webhook/trigger when shop uninstalls?

**Action:** Check for uninstall webhook handler. If exists, add logic to record unpaid transaction fee. If not, may need to implement.

### 7. Pagination Limit

**Question:** What is the default/max limit for billing history pagination?

**Recommendation:** Default 20, max 100 per page (standard for admin tables).

### 8. Billing Number Uniqueness

**Question:** Should billing numbers be globally unique or per-shop unique?

**Recommendation:** Per-shop unique is sufficient (shop_id + billing_number combination is unique).

---

## File Structure Summary

### New Files to Create (15 files)

```
packages/functions/src/
├── config/
│   └── shopifyPartner.js                           # Partner API config
├── services/
│   ├── shopifyPartnerService.js                     # Partner API integration
│   ├── billingHistoryService.js                     # Business logic for billing history
│   ├── billing/
│   │   ├── recordTransactionFeeService.js           # Record transaction fee to BigQuery
│   │   └── recordFreeTrialService.js                # Record free trial to BigQuery
│   ├── bigQuery/
│   │   └── billingHistoryBigQService.js             # BigQuery operations
│   └── cron/
│       └── dailySyncSubscriptionFees.js             # Daily cron job
├── controllers/
│   └── billingHistoryController.js                  # API controller
├── helpers/
│   └── billing/
│       └── billingNumberGenerator.js                # Generate billing numbers
└── routes/
    └── api.js                                       # Add billing-history route (MODIFY)

packages/assets/src/
├── pages/
│   └── pricing/
│       ├── index.js                                 # Add button (MODIFY)
│       ├── BillingHistoryModal.js                   # Modal component
│       └── components/
│           └── BillingHistoryTable.js               # Table component
└── hooks/
    └── useBillingHistory.js                         # Custom hook

docs/features/billing-history/
└── bigquery-schema.sql                              # BigQuery table creation
```

### Files to Modify (3 files)

```
packages/functions/src/
├── services/
│   └── subscriptionService.js                       # Add BigQuery insert after saveCharge
└── routes/
    └── api.js                                       # Add GET /billing-history route

packages/assets/src/
└── pages/pricing/index.js                           # Add "Billing history" button
```

---

## Next Steps (Recommended Order)

### Phase 1: Backend Foundation (Days 1-3)

1. **Create BigQuery table** (30 min)
   - Run BigQuery table creation command
   - Verify table exists and schema is correct

2. **Setup Partner API config** (30 min)
   - Create `shopifyPartner.js` config
   - Add Firebase config values
   - Verify token works with test query

3. **Create BigQuery service** (2 hours)
   - `billingHistoryBigQService.js`
   - insertBillingRecord method
   - queryBillingHistory method
   - Test with manual data

4. **Create Partner API service** (3 hours)
   - `shopifyPartnerService.js`
   - fetchTransactions method
   - Pagination handling
   - Test with real API calls

5. **Create transaction fee recording** (4 hours)
   - `recordTransactionFeeService.js`
   - Handle all scenarios (paid, add_to_next_cycle, failed)
   - Integrate with chargeUsageFee
   - Test each scenario

6. **Create billing number generator** (1 hour)
   - `billingNumberGenerator.js`
   - Implement sequence logic
   - Test format

### Phase 2: Cron & API (Days 4-5)

7. **Create daily sync cron** (3 hours)
   - `dailySyncSubscriptionFees.js`
   - Schedule cron job
   - Test with yesterday's data

8. **Create API endpoint** (4 hours)
   - `billingHistoryService.js`
   - `billingHistoryController.js`
   - Add route
   - Test with Postman

9. **Add free trial recording** (2 hours)
   - Find plan upgrade location
   - `recordFreeTrialService.js`
   - Test free trial flow

### Phase 3: Frontend UI (Days 6-7)

10. **Create billing history modal** (4 hours)
    - `BillingHistoryModal.js`
    - `BillingHistoryTable.js`
    - `useBillingHistory.js`
    - Basic UI without filters

11. **Add button to pricing page** (1 hour)
    - Modify pricing page
    - Wire up modal open/close

12. **Test end-to-end** (2 hours)
    - Test all billing scenarios
    - Verify data flows correctly
    - Fix any bugs

### Phase 4: Polish (Days 8-10)

13. **Add filters and sort** (4 hours)
    - Date range filter
    - Type filter
    - Status filter
    - Sort functionality

14. **Add multiple cycles UI** (3 hours)
    - Expand/collapse functionality
    - Display cycle breakdown

15. **Add tooltips and empty states** (2 hours)
    - Tooltips for special statuses
    - Empty state design
    - Loading states

---

## Estimated Timeline

| Phase | Duration | Tasks |
|-------|----------|-------|
| **Phase 1: Backend** | 3 days | BigQuery setup, services, transaction recording |
| **Phase 2: Cron & API** | 2 days | Daily sync, API endpoints, free trial |
| **Phase 3: Minimal UI** | 2 days | Modal, table, basic functionality |
| **Phase 4: Polish** | 3 days | Filters, sort, expand/collapse, tooltips |
| **Total** | **10 days** | Full feature implementation |

**Complexity: L (Large)** - 10 working days for full implementation

---

## Success Criteria

### Must Have (Phase 1-3)

- [x] BigQuery table created and configured
- [x] Transaction fees recorded on every chargeUsageFee call
- [x] Subscription fees synced daily from Partner API
- [x] API endpoint returns billing history correctly
- [x] Modal displays billing records in table format
- [x] Search works
- [x] Shop isolation enforced (no cross-shop data)

### Should Have (Phase 4)

- [ ] Filters (date, type, status) work
- [ ] Sort by date and amount works
- [ ] Multiple cycles can expand/collapse
- [ ] Tooltips explain special cases
- [ ] Empty states and loading states
- [ ] Pagination works correctly

### Nice to Have (Future)

- [ ] Export to CSV
- [ ] Historical data backfill
- [ ] Retry failed syncs
- [ ] Admin dashboard for all shops' billing

---

## Appendix: Sample Data

### Sample BigQuery Record (Transaction Fee - Paid)

```json
{
  "id": "rec_tf_20250601_shop123_001",
  "shop_id": "shop123",
  "shopify_domain": "example-store.myshopify.com",
  "billing_number": "TF-0601-01",
  "type": "transaction_fee",
  "status": "paid",
  "status_reason": null,
  "amount": 15.50,
  "gross_amount": null,
  "net_amount": null,
  "shopify_fee": null,
  "cycle_start": "2025-05-01",
  "cycle_end": "2025-05-31",
  "is_multiple_cycles": false,
  "cycles": null,
  "plan_name": null,
  "charge_id": "gid://shopify/AppUsageRecord/123456",
  "recurring_charge_id": "gid://shopify/AppSubscription/789012",
  "transaction_id": null,
  "dunning_amount": null,
  "billing_date": "2025-06-01T00:00:00Z",
  "created_at": "2025-06-01T02:15:30Z",
  "gateway": "shopify",
  "source": "usage_charge"
}
```

### Sample BigQuery Record (Subscription Fee - Paid)

```json
{
  "id": "rec_sf_20250615_shop123_001",
  "shop_id": "shop123",
  "shopify_domain": "example-store.myshopify.com",
  "billing_number": "SF-0615-01",
  "type": "subscription_fee",
  "status": "paid",
  "status_reason": null,
  "amount": 29.00,
  "gross_amount": 29.00,
  "net_amount": 23.20,
  "shopify_fee": 5.80,
  "cycle_start": "2025-06-15",
  "cycle_end": "2025-07-14",
  "is_multiple_cycles": false,
  "cycles": null,
  "plan_name": "Starter",
  "charge_id": "gid://shopify/AppSubscription/345678",
  "recurring_charge_id": null,
  "transaction_id": "gid://partners/Transaction/901234",
  "dunning_amount": null,
  "billing_date": "2025-06-15T00:00:00Z",
  "created_at": "2025-06-15T02:30:00Z",
  "gateway": "shopify",
  "source": "partner_api"
}
```

### Sample BigQuery Record (Transaction Fee - Add to Next Cycle)

```json
{
  "id": "rec_tf_20250701_shop456_001",
  "shop_id": "shop456",
  "shopify_domain": "another-store.myshopify.com",
  "billing_number": "TF-0701-01",
  "type": "transaction_fee",
  "status": "add_to_next_cycle",
  "status_reason": "below_minimum",
  "amount": 8.50,
  "gross_amount": null,
  "net_amount": null,
  "shopify_fee": null,
  "cycle_start": "2025-06-01",
  "cycle_end": "2025-06-30",
  "is_multiple_cycles": false,
  "cycles": null,
  "plan_name": null,
  "charge_id": null,
  "recurring_charge_id": null,
  "transaction_id": null,
  "dunning_amount": 8.50,
  "billing_date": "2025-07-01T00:00:00Z",
  "created_at": "2025-07-01T02:10:00Z",
  "gateway": "shopify",
  "source": "usage_charge"
}
```

### Sample BigQuery Record (Free Trial)

```json
{
  "id": "rec_ft_20250425_shop789_001",
  "shop_id": "shop789",
  "shopify_domain": "trial-store.myshopify.com",
  "billing_number": "FT-0425-01",
  "type": "free_trial",
  "status": "N/A",
  "status_reason": null,
  "amount": null,
  "gross_amount": null,
  "net_amount": null,
  "shopify_fee": null,
  "cycle_start": "2025-04-25",
  "cycle_end": "2025-05-09",
  "is_multiple_cycles": false,
  "cycles": null,
  "plan_name": "Starter",
  "charge_id": null,
  "recurring_charge_id": null,
  "transaction_id": null,
  "dunning_amount": null,
  "billing_date": "2025-04-25T00:00:00Z",
  "created_at": "2025-04-25T08:45:00Z",
  "gateway": "shopify",
  "source": "free_trial"
}
```

---

## End of Implementation Plan

**Created:** 2025-12-27
**Complexity:** L (Large)
**Estimated Duration:** 10 working days
**Total New Files:** 15
**Total Modified Files:** 3

**Next Action:** Review plan with team, clarify open questions, then proceed with Phase 1 implementation.
