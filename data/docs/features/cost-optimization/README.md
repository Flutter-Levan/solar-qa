# GCP Cost Optimization Guide

Documentation phân tích và đề xuất tối ưu chi phí GCP cho Shopify Subscription App.

## Current Cost Summary

| SKU | Monthly Cost | Trend | Priority |
|-----|--------------|-------|----------|
| Cloud Run Functions CPU | $67.77 | ↓15% | P0 |
| Cloud Firestore Storage | $36.12 | ↑68% | P2 |
| BigQuery Analysis | $35.50 | ↑15% | P1 |
| Cloud Firestore Read Ops | $34.42 | ↓9% | P1 |
| Cloud Firestore Entity Writes | $22.40 | ↑26% | P2 |
| Cloud Run Functions Memory | $13.66 | ↓15% | P1 |
| Cloud Run Functions Invocations | $6.22 | ↓23% | P0 |
| Build time e2-standard-2 | $4.26 | ↓57% | - |
| Cloud Firestore TTL Deletes | $3.65 | - | - |
| Network Data Transfer | $3.46 | ↑226% | - |
| **Total** | **~$227/month** | | |

## Priority Matrix

| # | Item | Impact | Effort | Risk | Priority | Doc |
|---|------|--------|--------|------|----------|-----|
| 1 | Giảm cron frequency | $50-60/mo | 2h | Low | **P0** | [01-cloud-functions.md](./01-cloud-functions.md#1-cron-jobs-frequency) |
| 2 | Right-size function memory | $5-10/mo | 2h | Low | **P1** | [01-cloud-functions.md](./01-cloud-functions.md#2-memory-over-allocation) |
| 3 | Remove duplicate BQ tables | $15-18/mo | 4h | Medium | **P1** | [03-bigquery.md](./03-bigquery.md#1-duplicate-table-inserts) |
| 4 | Fix N+1 queries | $10-15/mo | 1-2d | Low | **P1** | [02-firestore.md](./02-firestore.md#1-n1-query-problem) |
| 5 | Implement Redis cache | $20-30/mo | 3-5d | Medium | **P2** | [02-firestore.md](./02-firestore.md#3-firestore-as-cache) |
| 6 | Batch BQ inserts | $5-10/mo | 2-3d | Medium | **P2** | [03-bigquery.md](./03-bigquery.md#2-streaming-vs-batch-inserts) |
| 7 | Audit Firestore indexes | $10-20/mo | 3-5d | High | **P3** | [02-firestore.md](./02-firestore.md#4-firestore-indexes) |

## Estimated Savings

| Current | After Optimization | Savings |
|---------|-------------------|---------|
| ~$227/month | ~$110-140/month | **$90-120/month (40-55%)** |

## Implementation Phases

### Phase 1: Quick Wins (Week 1) - Est. $50-60/month savings
- [ ] Reduce cron job frequencies
- [ ] Right-size Cloud Functions memory

### Phase 2: BigQuery Optimization (Week 2) - Est. $20-28/month savings
- [ ] Remove duplicate changelog tables
- [ ] Evaluate batch vs streaming inserts

### Phase 3: Firestore Query Optimization (Week 3-4) - Est. $10-15/month savings
- [ ] Fix N+1 queries in subscriptionContractRepository
- [ ] Optimize pagination queries

### Phase 4: Caching Layer (Week 5-6) - Est. $20-30/month savings
- [ ] Implement Redis cache for frequently accessed data
- [ ] Migrate cacheRepository from Firestore to Redis

## Verification Checklist

Sau mỗi optimization:
- [ ] Monitor GCP Billing Console 2 tuần
- [ ] Check Cloud Monitoring for function errors
- [ ] Verify Firestore read/write metrics
- [ ] Test affected user flows (billing, subscriptions)
- [ ] Confirm BigQuery queries still work

## Files Reference

| File | Description |
|------|-------------|
| [01-cloud-functions.md](./01-cloud-functions.md) | Cron jobs và memory optimization |
| [02-firestore.md](./02-firestore.md) | Query optimization và caching |
| [03-bigquery.md](./03-bigquery.md) | Tables consolidation và batch inserts |

## Key Files to Modify (Implementation)

1. `packages/functions/src/index.js` - Lines 135-178 (cron schedules, memory)
2. `packages/functions/src/repositories/subscriptionContractRepository.js` - Lines 40-108
3. `packages/functions/src/repositories/subscribersRepository.js` - Lines 149-171
4. `packages/functions/src/handlers/trigger/subscriber.js` - Lines 23-38
5. `packages/functions/src/handlers/trigger/order.js` - Lines 74-93
