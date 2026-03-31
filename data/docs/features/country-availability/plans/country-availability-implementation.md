# Plan: Country Availability for Widget Display

## Overview
Implement country availability feature that allows merchants (Advanced plan and above) to select specific countries/regions where the subscription widget will be displayed. The system will use IP address detection to determine customer location and show/hide the widget accordingly.

## Complexity: M (Medium)
- 8-12 tasks across multiple layers
- Frontend + Backend + Scripttag integration
- Straightforward implementation following existing patterns
- No complex business logic, mostly UI and filtering

## Core Logic (Priority 1)
Backend API and widget filtering logic - the widget must correctly show/hide based on IP detection and country settings.

## Minimal UI (Priority 2)
Basic country selection UI in Widget Settings page with simple modal to select countries/regions.

## Polish Later (Priority 3)
- Info banner dismiss state persistence
- Plan badge UI enhancements
- Search optimization in country selector
- Error handling UI improvements

---

## Research Findings

### Existing Patterns Found
- **Country/Region data structure**: Already exists at `/packages/functions/src/const/regions.js`
  - 6 regions (Africa, Asia, Europe, North America, Oceania, South America)
  - Total 237+ countries with ISO 3-letter codes
  - Hierarchical structure: regions → countries
  - USA has special handling with childRegion for states

- **Widget Settings pattern**:
  - Repository: `/packages/functions/src/repositories/settingsRepository.js`
  - Controller: `/packages/functions/src/controllers/widgetSettingsController.js`
  - Default settings: `/packages/functions/src/const/default.js` (defaultWidgetSettings)
  - Frontend page: `/packages/assets/src/pages/WidgetSettings/WidgetSettings.js`

- **Settings structure in Firestore**: Settings collection with shopId scoping

- **Reference implementation (CookieBar project)**:
  - IP detection using free services: `https://get.geojs.io/v1/ip/geo.json` (primary)
  - Backup service: `https://freegeoip.app/json/`
  - Paid service fallback: `https://geoip.apps.getjoy.ai/geo.json`
  - Client-side caching with localStorage (TTL: 60 seconds)
  - Settings fields: `showOnCountry`, `specificCountries`

### IP Geolocation Strategy
Based on CookieBar implementation, we'll use:
1. **Primary (Free)**: geojs.io - Returns country_code (ISO 2-letter)
2. **Backup (Free)**: freegeoip.app - Returns country_code (ISO 2-letter)
3. **Fallback**: Show widget if IP detection fails (don't block customers)

**API Response Format** (geojs.io):
```json
{
  "country_code": "US",
  "country_code3": "USA",
  "continent_code": "NA",
  "country": "United States",
  "region": "California",
  "ip": "1.2.3.4"
}
```

**Mapping Strategy**:
- Store countries in Firestore as ISO 3-letter codes (USA, CAN, GBR, etc.)
- Convert 2-letter codes from IP API to 3-letter codes for comparison
- Need mapping: ISO2 → ISO3 (e.g., US → USA, GB → GBR)

### Volume Analysis
- Expected data volume: Small (merchant settings, ~100-500 bytes per shop)
- Recommended approach: Regular Firestore read/write
- No bulk operations needed
- Widget load: Client-side IP detection (no backend cost)

---

## Implementation Steps

### Phase 1: Backend (Core Logic)

#### 1.1 Constants & Utilities

| Action | File | Description |
|--------|------|-------------|
| Create | `packages/functions/src/helpers/geo/iso2ToIso3Map.js` | ISO 2-letter to 3-letter country code mapping |
| Create | `packages/functions/src/helpers/geo/convertCountryCode.js` | Utility to convert ISO2 → ISO3 |

**iso2ToIso3Map.js content**:
```javascript
export const ISO2_TO_ISO3 = {
  'AF': 'AFG', 'AL': 'ALB', 'DZ': 'DZA', 'AD': 'AND', 'AO': 'AGO',
  'AI': 'AIA', 'AG': 'ATG', 'AR': 'ARG', 'AM': 'ARM', 'AW': 'ABW',
  'AU': 'AUS', 'AT': 'AUT', 'AZ': 'AZE', 'BS': 'BHS', 'BH': 'BHR',
  'BD': 'BGD', 'BB': 'BRB', 'BY': 'BLR', 'BE': 'BEL', 'BZ': 'BLZ',
  // ... (full 237+ country mapping)
  'US': 'USA', 'GB': 'GBR', 'CA': 'CAN', 'FR': 'FRA', 'DE': 'DEU',
  // ... etc
};

export const convertISO2ToISO3 = (iso2Code) => {
  return ISO2_TO_ISO3[iso2Code?.toUpperCase()] || null;
};
```

#### 1.2 Update Default Settings

| Action | File | Description |
|--------|------|-------------|
| Modify | `packages/functions/src/const/default.js` | Add countryAvailability fields to defaultWidgetSettings |

**Add to defaultWidgetSettings (line ~693)**:
```javascript
export const defaultWidgetSettings = {
  layout: '0',
  template: 'classic',
  // ... existing fields ...

  // Country Availability Settings
  countryAvailability: {
    enabled: false,              // false = show to all countries (default)
    selectedCountries: [],       // Array of ISO3 codes: ['USA', 'CAN', 'GBR']
    infoBannerDismissed: false   // Track if merchant dismissed info banner
  }
};
```

#### 1.3 Widget Settings Repository

| Action | File | Description |
|--------|------|-------------|
| Verify | `packages/functions/src/repositories/widgetSettingsRepository.js` | Ensure it handles nested countryAvailability object |

**Note**: Repository should already handle this via spread operator in updateWidgetSettings. No changes needed unless testing reveals issues.

### Phase 2: Frontend Admin UI (Minimal)

#### 2.1 Create Country Selection Component

| Action | File | Description |
|--------|------|-------------|
| Create | `packages/assets/src/components/molecules/CountrySelector/CountrySelector.js` | Modal component for country selection |
| Create | `packages/assets/src/components/molecules/CountrySelector/index.js` | Export file |

**CountrySelector.js structure**:
```javascript
import React, {useState, useEffect} from 'react';
import {Modal, TextField, Checkbox, Box, BlockStack, InlineStack, Text, Button, Scrollable} from '@shopify/polaris';
import {regions, getTotalCount} from '@functions/const/regions';

export default function CountrySelector({open, onClose, selectedCountries, onSave}) {
  const [selected, setSelected] = useState(selectedCountries || []);
  const [searchQuery, setSearchQuery] = useState('');
  const totalCountries = getTotalCount(regions);

  // Checkbox logic: region selection, country selection, indeterminate state
  // Search filtering
  // Save handler

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Select countries"
      primaryAction={{
        content: 'Select',
        onAction: () => onSave(selected)
      }}
      secondaryActions={[
        {content: 'Cancel', onAction: onClose}
      ]}
    >
      <Modal.Section>
        <BlockStack gap="400">
          {/* Counter */}
          <Text as="span">{selected.length} of {totalCountries} selected</Text>

          {/* Search */}
          <TextField
            placeholder="Search countries and regions"
            value={searchQuery}
            onChange={setSearchQuery}
            autoComplete="off"
          />

          {/* Region/Country List */}
          <Scrollable style={{maxHeight: '400px'}}>
            <BlockStack gap="200">
              {regions.map(region => (
                <RegionItem
                  key={region.value}
                  region={region}
                  selected={selected}
                  onToggle={setSelected}
                  searchQuery={searchQuery}
                />
              ))}
            </BlockStack>
          </Scrollable>
        </BlockStack>
      </Modal.Section>
    </Modal>
  );
}
```

**RegionItem component** (nested):
- Expandable/collapsible region
- Checkbox with indeterminate state
- Shows count: "X of Y selected"
- Filters countries based on search

#### 2.2 Widget Settings Page Integration

| Action | File | Description |
|--------|------|-------------|
| Modify | `packages/assets/src/pages/WidgetSettings/WidgetSettings.js` | Add Country Availability section |

**Add new Card after Custom CSS Card (around line 398)**:
```javascript
<Card>
  <BlockStack gap="400">
    <Text variant="headingMd" as={'span'}>
      Country availability
    </Text>
    <Text as="p" tone="subdued">
      Select countries where you want to offer Subscription
    </Text>

    {/* Info Banner */}
    {!dataWidgetSettings.countryAvailability?.infoBannerDismissed && (
      <Banner
        tone="info"
        onDismiss={() => {
          handleChangeWidgetSettings('countryAvailability', {
            ...dataWidgetSettings.countryAvailability,
            infoBannerDismissed: true
          });
        }}
      >
        The IP address of your customers will be used to determine their country.
      </Banner>
    )}

    {/* Selection Box */}
    <Box
      padding="400"
      borderColor="border"
      borderWidth="025"
      borderRadius="200"
    >
      <InlineStack align="space-between" blockAlign="center">
        <InlineStack gap="300" blockAlign="center">
          <Icon source={GlobeIcon} />
          <BlockStack gap="100">
            <Text as="span">
              {renderSelectionText()}
            </Text>
            {renderCountryPreview()}
          </BlockStack>
        </InlineStack>

        <Button
          onClick={() => setCountrySelectorOpen(true)}
          disabled={shop.plan === 'free' || shop.plan === 'starter'}
        >
          {dataWidgetSettings.countryAvailability?.selectedCountries?.length > 0
            ? 'Edit'
            : 'Select'}
        </Button>
      </InlineStack>
    </Box>

    {/* Plan Badge */}
    {(shop.plan === 'free' || shop.plan === 'starter') && (
      <InlineStack gap="200">
        <Badge tone="info">Advanced plan</Badge>
        <Text as="span" tone="subdued">
          This feature is available with our Advanced plan.
        </Text>
      </InlineStack>
    )}
  </BlockStack>
</Card>

{/* Country Selector Modal */}
<CountrySelector
  open={countrySelectorOpen}
  onClose={() => setCountrySelectorOpen(false)}
  selectedCountries={dataWidgetSettings.countryAvailability?.selectedCountries || []}
  onSave={(selected) => {
    handleChangeWidgetSettings('countryAvailability', {
      ...dataWidgetSettings.countryAvailability,
      enabled: selected.length > 0,
      selectedCountries: selected
    });
    setCountrySelectorOpen(false);
  }}
/>
```

**Helper functions**:
```javascript
const renderSelectionText = () => {
  const count = dataWidgetSettings.countryAvailability?.selectedCountries?.length || 0;
  if (count === 0) {
    return "Widget will be available to all countries if there are no countries selected";
  }
  return `${count} countries selected`;
};

const renderCountryPreview = () => {
  const selected = dataWidgetSettings.countryAvailability?.selectedCountries || [];
  if (selected.length === 0) return null;

  const countryNames = getAllCountryNames(); // Import from regions.js
  const preview = selected.slice(0, 3).map(code => countryNames[code]).join(', ');
  const more = selected.length > 3 ? `, ${selected.length - 3} more` : '';

  return (
    <Text as="span" tone="subdued">
      {preview}{more}
    </Text>
  );
};
```

#### 2.3 Add Translation Keys

| Action | File | Description |
|--------|------|-------------|
| Modify | `packages/assets/src/pages/WidgetSettings/WidgetSettings.json` | Add i18n keys |

**Add to WidgetSettings.json**:
```json
{
  "countryAvailability": "Country availability",
  "countryAvailabilitySubtitle": "Select countries where you want to offer Subscription",
  "countryAvailabilityInfo": "The IP address of your customers will be used to determine their country.",
  "countryAvailabilityAllCountries": "Widget will be available to all countries if there are no countries selected",
  "countryAvailabilitySelected": "{count} countries selected",
  "selectCountries": "Select countries",
  "editCountries": "Edit",
  "advancedPlanFeature": "This feature is available with our Advanced plan."
}
```

### Phase 3: Scripttag (Widget Display Logic)

#### 3.1 Create Geo IP Helper

| Action | File | Description |
|--------|------|-------------|
| Create | `packages/scripttag/src/subscription/helpers/geoIpHelper.js` | IP detection and caching |

**geoIpHelper.js**:
```javascript
const FREE_GEO_URL = 'https://get.geojs.io/v1/ip/geo.json';
const BACKUP_GEO_URL = 'https://freegeoip.app/json/';
const CACHE_KEY = 'avadaSubscriptionGeoData';
const TTL = 60000; // 60 seconds

/**
 * Get geo IP data from localStorage cache
 */
const getCachedGeoData = () => {
  try {
    const stored = localStorage.getItem(CACHE_KEY);
    if (!stored) return null;

    const cached = JSON.parse(stored);
    if (cached.expiry && cached.expiry < Date.now()) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }

    return cached.value;
  } catch (e) {
    return null;
  }
};

/**
 * Cache geo IP data to localStorage
 */
const setCachedGeoData = (data) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      value: data,
      expiry: Date.now() + TTL
    }));
  } catch (e) {
    // Ignore storage errors
  }
};

/**
 * Fetch geo IP data from API
 */
const fetchGeoData = async (url) => {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    return await response.json();
  } catch (e) {
    console.error('Geo IP fetch error:', e);
    return null;
  }
};

/**
 * Get user's country code with fallback
 * Returns ISO 2-letter code (US, GB, CA, etc.)
 */
export const getUserCountryCode = async () => {
  // Check cache first
  const cached = getCachedGeoData();
  if (cached) return cached.country_code;

  // Try primary service
  let geoData = await fetchGeoData(FREE_GEO_URL);

  // Try backup service
  if (!geoData) {
    geoData = await fetchGeoData(BACKUP_GEO_URL);
  }

  // Cache and return
  if (geoData && geoData.country_code) {
    setCachedGeoData(geoData);
    return geoData.country_code;
  }

  // Return null if all fail (fallback to show widget)
  return null;
};
```

#### 3.2 Create ISO2 to ISO3 Converter (Scripttag)

| Action | File | Description |
|--------|------|-------------|
| Create | `packages/scripttag/src/subscription/helpers/countryCodeConverter.js` | Convert ISO2 → ISO3 |

**countryCodeConverter.js**:
```javascript
// Simplified ISO2 → ISO3 mapping (most common countries)
const ISO2_TO_ISO3 = {
  'US': 'USA', 'GB': 'GBR', 'CA': 'CAN', 'AU': 'AUS', 'NZ': 'NZL',
  'FR': 'FRA', 'DE': 'DEU', 'IT': 'ITA', 'ES': 'ESP', 'NL': 'NLD',
  'BE': 'BEL', 'AT': 'AUT', 'CH': 'CHE', 'SE': 'SWE', 'NO': 'NOR',
  'DK': 'DNK', 'FI': 'FIN', 'IE': 'IRL', 'PL': 'POL', 'PT': 'PRT',
  'CZ': 'CZE', 'HU': 'HUN', 'RO': 'ROU', 'BG': 'BGR', 'HR': 'HRV',
  'GR': 'GRC', 'SK': 'SVK', 'SI': 'SVN', 'EE': 'EST', 'LV': 'LVA',
  'LT': 'LTU', 'JP': 'JPN', 'CN': 'CHN', 'KR': 'KOR', 'IN': 'IND',
  'SG': 'SGP', 'HK': 'HKG', 'TW': 'TWN', 'MY': 'MYS', 'TH': 'THA',
  'ID': 'IDN', 'PH': 'PHL', 'VN': 'VNM', 'BR': 'BRA', 'MX': 'MEX',
  'AR': 'ARG', 'CL': 'CHL', 'CO': 'COL', 'PE': 'PER', 'ZA': 'ZAF',
  'EG': 'EGY', 'NG': 'NGA', 'KE': 'KEN', 'AE': 'ARE', 'SA': 'SAU',
  'IL': 'ISR', 'TR': 'TUR', 'RU': 'RUS', 'UA': 'UKR'
  // ... add more as needed
};

export const convertISO2ToISO3 = (iso2Code) => {
  if (!iso2Code) return null;
  return ISO2_TO_ISO3[iso2Code.toUpperCase()] || null;
};
```

#### 3.3 Update DisplayManager to Handle Country Filtering

| Action | File | Description |
|--------|------|-------------|
| Modify | `packages/scripttag/src/subscription/managers/DisplayManager.js` | Add country check before rendering widget |

**Add method to DisplayManager class**:
```javascript
import {getUserCountryCode} from '../helpers/geoIpHelper';
import {convertISO2ToISO3} from '../helpers/countryCodeConverter';

/**
 * Check if widget should be displayed based on country availability
 * @returns {Promise<boolean>}
 */
async shouldDisplayWidget() {
  const countryAvailability = window.AVADA_SUBSCRIPTION?.widgetSettings?.countryAvailability;

  // If feature not enabled or no countries selected, show widget
  if (!countryAvailability?.enabled || !countryAvailability?.selectedCountries?.length) {
    return true;
  }

  try {
    // Get user's country code (ISO2)
    const userCountryISO2 = await getUserCountryCode();

    // If IP detection fails, show widget (fallback to show)
    if (!userCountryISO2) {
      console.log('Country detection failed, showing widget');
      return true;
    }

    // Convert to ISO3 for comparison
    const userCountryISO3 = convertISO2ToISO3(userCountryISO2);

    // Check if user's country is in selected list
    const isAllowed = countryAvailability.selectedCountries.includes(userCountryISO3);

    console.log(`Country check: ${userCountryISO2} (${userCountryISO3}) - ${isAllowed ? 'ALLOWED' : 'BLOCKED'}`);
    return isAllowed;
  } catch (error) {
    console.error('Country availability check error:', error);
    // On error, show widget (fail-open)
    return true;
  }
}
```

**Update initialize() method (around line 119)**:
```javascript
async initialize() {
  console.log('Initializing DisplayManager');
  this.insertCustomCss();
  this.initializeManagementBtn();
  this.bindLogout();

  this.processSubscriptionDataBlocks();
  this.processSubscriptionDataBlockCollection();
  this.processProductBundleDataBlocks();

  const data = this.subscriptionProduct();
  const bundleData = this.productBundle();

  // ADD THIS: Check country availability
  const shouldDisplay = await this.shouldDisplayWidget();
  if (!shouldDisplay) {
    console.log('Widget hidden due to country restrictions');
    return; // Exit early, don't render widget
  }

  // ... rest of existing code
}
```

#### 3.4 Pass Widget Settings to Scripttag

| Action | File | Description |
|--------|------|-------------|
| Modify | Backend handler that generates scripttag data | Ensure widgetSettings (including countryAvailability) is passed to window.AVADA_SUBSCRIPTION |

**Check file**: Likely in `packages/functions/src/handlers/clientApi` or theme integration.

**Ensure this structure**:
```javascript
window.AVADA_SUBSCRIPTION = {
  shopId: '...',
  product: {...},
  subscriptionProduct: {...},
  widgetSettings: {
    layout: '0',
    template: 'classic',
    // ... other widget settings
    countryAvailability: {
      enabled: true,
      selectedCountries: ['USA', 'CAN', 'GBR'],
      infoBannerDismissed: false
    }
  }
};
```

### Phase 4: Testing & Validation

#### 4.1 Backend Testing
- [ ] Widget settings save/load with countryAvailability
- [ ] Default settings applied correctly for new shops
- [ ] Existing shops don't break (null handling)

#### 4.2 Frontend Testing
- [ ] Country selector modal opens/closes
- [ ] Region checkbox behavior (select all, indeterminate)
- [ ] Search filters countries correctly
- [ ] USA states handling (if needed)
- [ ] Selection counter accurate
- [ ] Save persists correctly
- [ ] Plan badge shown for Free/Starter plans
- [ ] Info banner dismissible

#### 4.3 Widget Testing
- [ ] Widget hidden when user in non-selected country
- [ ] Widget shown when user in selected country
- [ ] Widget shown when no countries selected (default)
- [ ] Widget shown when IP detection fails
- [ ] Cache works (no repeated API calls)
- [ ] VPN/proxy handling (detects based on current IP)

---

## Firestore Schema

### Collection: `settings`

**Updated document structure**:
```javascript
{
  id: string,
  shopId: string,
  // ... existing settings fields ...

  // NEW FIELDS:
  countryAvailability: {
    enabled: boolean,              // false = show to all (default)
    selectedCountries: string[],   // ISO3 codes: ['USA', 'CAN', 'GBR']
    infoBannerDismissed: boolean   // UI state
  },

  createdAt: Date,
  updatedAt: Date
}
```

**Notes**:
- No new collection needed
- Uses existing `settings` collection
- shopId scoping already in place
- No indexes needed (single doc per shop)

---

## Data Flow

### Merchant Configuration Flow:
1. Merchant opens Widget Settings page
2. Clicks "Select" button in Country Availability section
3. Modal opens showing 6 regions with countries
4. Merchant selects countries/regions
5. Clicks "Select" to save
6. Frontend calls `PUT /widget-settings` with updated countryAvailability
7. Backend updates Firestore `settings` collection
8. Settings pushed to metafields (existing flow)

### Customer Widget Display Flow:
1. Customer visits product page
2. Widget scripttag loads
3. DisplayManager.initialize() called
4. shouldDisplayWidget() checks:
   - Is feature enabled?
   - Are countries selected?
   - Get user's IP → country code (with cache)
   - Convert ISO2 → ISO3
   - Check if country in selectedCountries
5. If allowed → render widget
6. If blocked → exit early, no widget shown

---

## Edge Cases & Handling

| Case | Handling |
|------|----------|
| **IP detection fails** | Show widget (fail-open, don't block customers) |
| **VPN/Proxy** | Detect based on current IP (merchant accepts this limitation) |
| **No countries selected** | Show widget to all countries (default behavior) |
| **Merchant downgrades from Advanced → Starter** | Settings persist but UI disabled. Widget still respects saved settings. |
| **Search no results** | Show empty state: "No countries found" |
| **Select 0 countries** | Treat as "all countries" (enabled: false) |
| **Cache expiry** | Re-fetch after 60s, seamless background update |
| **Unknown country code** | Show widget (fail-open) |
| **ISO2 not in map** | Log warning, show widget (fail-open) |

---

## Performance Considerations

### Client-side Caching:
- **localStorage cache**: 60 second TTL
- Prevents repeated API calls during page navigation
- Cache key: `avadaSubscriptionGeoData`

### Bundle Size Impact:
- geoIpHelper.js: ~1KB
- countryCodeConverter.js: ~1KB
- Total impact: ~2KB (acceptable for scripttag)

### API Calls:
- **geojs.io**: Free, no API key needed
- **freegeoip.app**: Free backup
- No backend API calls needed for detection
- Cost: $0 (completely client-side)

---

## Plan Access Control

| Plan | Access | Behavior |
|------|--------|----------|
| **Free** | Locked | Button disabled, badge shown, widget shows to all |
| **Starter** | Locked | Button disabled, badge shown, widget shows to all |
| **Advanced** | Unlocked | Full access to feature |

**Validation**:
- Frontend: Disable button based on shop.plan
- Backend: No validation needed (if Free/Starter somehow saves, it still works)
- Widget: Always respects saved settings regardless of plan

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| **IP detection fails** | Low | Fail-open: show widget |
| **Free geo API down** | Low | Multiple fallbacks, fail-open |
| **ISO2/ISO3 mapping incomplete** | Low | Add more mappings as needed, fail-open |
| **VPN false positives** | Medium | Document limitation, merchant accepts |
| **Cache stale during testing** | Low | 60s TTL, localStorage clear option |
| **Large country list bundle size** | Low | Already optimized in regions.js (~10KB) |

---

## Multi-tenant Considerations
- [x] All queries scoped by shopId
- [x] No cross-shop data leakage (settings per shop)
- [x] Shop-specific configuration supported
- [x] Plan check per shop

---

## Testing Strategy

### Unit Tests
- [ ] ISO2 → ISO3 conversion
- [ ] Country code validation
- [ ] Cache get/set logic
- [ ] Region checkbox selection logic

### Integration Tests
- [ ] Widget settings API save/load
- [ ] Country selector save flow
- [ ] shouldDisplayWidget() with various scenarios

### Manual QA
- [ ] Test with VPN (change countries)
- [ ] Test cache expiry (wait 60s)
- [ ] Test with Free/Starter plan (disabled UI)
- [ ] Test with Advanced plan (full access)
- [ ] Test search filtering
- [ ] Test region selection (all/none/partial)
- [ ] Verify widget shows/hides correctly
- [ ] Test info banner dismiss

---

## Files to Create

### Backend:
1. `packages/functions/src/helpers/geo/iso2ToIso3Map.js` - Country code mapping
2. `packages/functions/src/helpers/geo/convertCountryCode.js` - Conversion utility

### Frontend:
3. `packages/assets/src/components/molecules/CountrySelector/CountrySelector.js` - Modal component
4. `packages/assets/src/components/molecules/CountrySelector/index.js` - Export

### Scripttag:
5. `packages/scripttag/src/subscription/helpers/geoIpHelper.js` - IP detection
6. `packages/scripttag/src/subscription/helpers/countryCodeConverter.js` - ISO2→ISO3

## Files to Modify

### Backend:
7. `packages/functions/src/const/default.js` - Add countryAvailability to defaultWidgetSettings

### Frontend:
8. `packages/assets/src/pages/WidgetSettings/WidgetSettings.js` - Add Country Availability section
9. `packages/assets/src/pages/WidgetSettings/WidgetSettings.json` - Add translation keys

### Scripttag:
10. `packages/scripttag/src/subscription/managers/DisplayManager.js` - Add shouldDisplayWidget() check

---

## Implementation Order

### Day 1: Backend Foundation
1. Add countryAvailability to defaultWidgetSettings
2. Create ISO2/ISO3 mapping
3. Test widget settings save/load

### Day 2: Frontend UI
4. Create CountrySelector component
5. Integrate into WidgetSettings page
6. Test UI interactions, save flow

### Day 3: Widget Logic
7. Create geoIpHelper
8. Create countryCodeConverter
9. Update DisplayManager
10. Test widget show/hide logic

### Day 4: Testing & Polish
11. Cross-browser testing
12. VPN testing
13. Plan access testing
14. Edge case handling
15. Documentation

---

## API Endpoints Used

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/widget-settings` | GET | Fetch widget settings |
| `/widget-settings` | PUT | Update widget settings |

**No new endpoints needed** - uses existing widget settings API.

---

## Dependencies

### NPM Packages:
- No new dependencies needed
- Uses existing: Polaris, Preact, Firestore

### External APIs:
- geojs.io (free, no key)
- freegeoip.app (free backup, no key)

---

## Rollout Plan

### Phase 1: Internal Testing
- Deploy to dev environment
- Test with VPN in different countries
- Verify all edge cases

### Phase 2: Beta Testing
- Enable for select Advanced plan merchants
- Monitor for issues
- Gather feedback

### Phase 3: Full Release
- Enable for all Advanced plans
- Update documentation
- Announce feature

---

## Future Enhancements (Out of Scope)

- [ ] Analytics: Track widget views by country
- [ ] More granular controls (state-level for USA)
- [ ] Scheduling (different countries at different times)
- [ ] A/B testing by country
- [ ] Custom messaging per country

---

## Documentation Needs

### Merchant Help Articles:
- How to set up country availability
- Understanding IP detection
- VPN/proxy limitations
- Plan requirements

### Developer Docs:
- API schema changes
- Widget configuration options
- Testing with different IPs

---

## Notes

- **Bundle size**: Minimal impact (~2KB total)
- **Cost**: $0 (client-side detection, free APIs)
- **Performance**: Cached, 60s TTL
- **Reliability**: Multiple fallbacks, fail-open
- **Privacy**: No PII stored, only country code cached
- **Compatibility**: Works with all browsers (localStorage support)

---

## Success Criteria

- [x] Merchants can select countries in Widget Settings
- [x] Widget correctly shows/hides based on customer country
- [x] Plan restrictions enforced (Advanced+ only)
- [x] IP detection works with fallbacks
- [x] No performance degradation
- [x] Zero backend cost
- [x] Fail-open on errors (customer-first)
