# Migration V1 → V2: Visual Diagram

## Migration Flow (Group-based approach)

```mermaid
flowchart TD
    START([Developer clicks<br/>'Migrate' in Devzone]) --> API["POST /api/devzone/<br/>migrate-subscription-products"]
    API --> PUBSUB[/"Pub/Sub message published"/]
    PUBSUB --> FETCH["Fetch all subscription products<br/>WHERE isMigrated != true"]

    FETCH --> LOOP{{"For each<br/>subscription product"}}

    LOOP --> PLANS["Get ALL plans of subscription product"]
    PLANS --> CHECK_PLANS{Has plans?}
    CHECK_PLANS -->|No| SKIP["Skip + log warning"] --> LOOP

    CHECK_PLANS -->|Yes| GEN_KEYS

    subgraph KEY ["Generate Group Migration Key"]
        GEN_KEYS["getMigrationKey() for each plan<br/>──────────<br/>Plan 1 → efs:false_f:month_fv:1_...<br/>Plan 2 → efs:false_f:month_fv:2_...<br/>Plan 3 → efs:false_f:month_fv:3_..."]
        GEN_KEYS --> SORT["Sort keys alphabetically"]
        SORT --> GROUP_KEY["getGroupMigrationKey()<br/>──────────<br/>Format: count | sortedKey1 || sortedKey2 || ...<br/>Result: 3|efs:false_..._fv:1_...||efs:false_..._fv:2_...||efs:false_..._fv:3_..."]
    end

    GROUP_KEY --> MATCH{"Query subscriptionPlans<br/>WHERE groupMigrationKey = ?"}

    MATCH -->|"Match found<br/>(same plan config exists)"| ADD_PROD["Add product to<br/>EXISTING Subscription Plan V2<br/>+ Update plan references"]

    MATCH -->|"No match<br/>(new plan config)"| CREATE_NEW["Create NEW Subscription Plan V2<br/>with ALL plans in ONE SellingPlanGroup<br/>+ Store groupMigrationKey for future matching"]

    ADD_PROD --> META
    CREATE_NEW --> META

    META["Update Metafield V2 on Shopify<br/>ns: avada_subscription_plan_v2<br/>(Keep Metafield V1 intact for fallback!)"]

    META --> MARK["Mark subscription product:<br/>isMigrated = true<br/>migratedAt = now<br/>migratedToSubscriptionPlanIds = ..."]

    MARK --> TRACK["Update background activity progress"]
    TRACK --> LOOP

    LOOP --> DONE([Migration complete])

    style START fill:#e6e6fa,color:#333
    style PUBSUB fill:#ffffcc,color:#333
    style KEY fill:#fff0f5,stroke:#ff99cc,stroke-width:2px,color:#333
    style GEN_KEYS fill:#ffe6f0,color:#333
    style GROUP_KEY fill:#ff99cc,stroke:#333,stroke-width:2px,color:#333
    style MATCH fill:#ffffcc,color:#333
    style ADD_PROD fill:#99ff99,color:#333
    style CREATE_NEW fill:#99ccff,color:#333
    style META fill:#ffcc99,color:#333
    style MARK fill:#d4edda,color:#333
    style DONE fill:#e6e6fa,color:#333
```
