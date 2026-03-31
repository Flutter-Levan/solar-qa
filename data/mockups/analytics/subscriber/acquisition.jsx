import React from 'react';
import {
  Layout,
  Text,
  Banner,
  BlockStack,
} from '@shopify/polaris';
import {MetricCard} from '../shared';

// ═══════════════════════════════════════════════════════════════
// ACQUISITION TAB (Placeholder)
// ═══════════════════════════════════════════════════════════════

export function AcquisitionTab() {
  return (
    <BlockStack gap="400">
      <Banner tone="info">
        <Text as="p" variant="bodySm">
          Acquisition tab — Coming soon. Will show subscriber acquisition trends, sources, and conversion metrics.
        </Text>
      </Banner>
      <Layout>
        <Layout.Section variant="oneThird">
          <MetricCard
            title="New subscribers"
            tooltip="Subscribers who activated their first subscription during this period."
            value="335"
            change={14.2}
          />
        </Layout.Section>
        <Layout.Section variant="oneThird">
          <MetricCard
            title="Conversion rate"
            tooltip="Percentage of store visitors who became subscribers."
            value="3.2%"
            change={0.8}
          />
        </Layout.Section>
        <Layout.Section variant="oneThird">
          <MetricCard
            title="Avg time to subscribe"
            tooltip="Average days from first store visit to first subscription."
            value="4.2 days"
            change={-12}
          />
        </Layout.Section>
      </Layout>
    </BlockStack>
  );
}
