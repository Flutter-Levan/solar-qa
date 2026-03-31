/**
 * TEMPLATE: Settings Page
 * Reference: Settings/Settings.js + Settings tabs
 *
 * Dùng cho: Trang cài đặt có sidebar navigation + multiple sections
 *
 * Layout: 1/3 sidebar nav + 2/3 content
 * Features: Tab navigation via ActionList, save per section, toggle patterns
 */
import {useState} from 'react';
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  Box,
  Text,
  TextField,
  Select,
  Checkbox,
  Divider,
  ActionList,
  Banner,
} from '@shopify/polaris';
import {readGuideAction} from '../../components/ReadGuideLink';

// ── Settings Tabs ────────────────────────────────────────
const SETTING_TABS = [
  {id: 'general', content: 'General'},
  {id: 'notifications', content: 'Notifications'},
  {id: 'automation', content: 'Automation'},
  {id: 'advanced', content: 'Advanced'},
];

// ── Component ────────────────────────────────────────────
export default function TemplateSettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [saving, setSaving] = useState(false);

  // General settings
  const [storeName, setStoreName] = useState('My Store');
  const [timezone, setTimezone] = useState('utc');
  const [autoRenew, setAutoRenew] = useState(true);

  // Notification settings
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [emailFrom, setEmailFrom] = useState('noreply@mystore.com');
  const [webhookEnabled, setWebhookEnabled] = useState(false);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      // In real app: shopify.toast.show("Settings saved")
    }, 1000);
  };

  // ── Tab Content ──
  const generalContent = (
    <BlockStack gap="400">
      <Card>
        <BlockStack gap="400">
          <Text as="h2" variant="headingMd">Store settings</Text>
          <TextField
            label="Store name"
            value={storeName}
            onChange={setStoreName}
          />
          <Select
            label="Timezone"
            options={[
              {label: 'UTC', value: 'utc'},
              {label: 'US/Eastern', value: 'us-east'},
              {label: 'US/Pacific', value: 'us-west'},
              {label: 'Asia/Ho_Chi_Minh', value: 'asia-hcm'},
            ]}
            value={timezone}
            onChange={setTimezone}
          />
        </BlockStack>
      </Card>

      <Card>
        <BlockStack gap="400">
          <Text as="h2" variant="headingMd">Subscription defaults</Text>
          {/* Toggle pattern (codebase): InlineStack label left + checkbox right */}
          <InlineStack align="space-between" blockAlign="center">
            <BlockStack gap="100">
              <Text as="span" fontWeight="semibold">Auto-renew subscriptions</Text>
              <Text as="span" tone="subdued" variant="bodySm">
                Automatically renew subscriptions when they expire
              </Text>
            </BlockStack>
            <Checkbox
              label=""
              labelHidden
              checked={autoRenew}
              onChange={setAutoRenew}
            />
          </InlineStack>
        </BlockStack>
      </Card>
    </BlockStack>
  );

  const notificationContent = (
    <BlockStack gap="400">
      <Card>
        <BlockStack gap="400">
          <Text as="h2" variant="headingMd">Email notifications</Text>
          <InlineStack align="space-between" blockAlign="center">
            <BlockStack gap="100">
              <Text as="span" fontWeight="semibold">Enable email notifications</Text>
              <Text as="span" tone="subdued" variant="bodySm">
                Send emails for subscription events
              </Text>
            </BlockStack>
            <Checkbox
              label=""
              labelHidden
              checked={emailEnabled}
              onChange={setEmailEnabled}
            />
          </InlineStack>
          {emailEnabled && (
            <TextField
              label="From email"
              type="email"
              value={emailFrom}
              onChange={setEmailFrom}
            />
          )}
        </BlockStack>
      </Card>

      <Card>
        <BlockStack gap="400">
          <Text as="h2" variant="headingMd">Webhook</Text>
          <InlineStack align="space-between" blockAlign="center">
            <BlockStack gap="100">
              <Text as="span" fontWeight="semibold">Enable webhook</Text>
              <Text as="span" tone="subdued" variant="bodySm">
                Send webhook for subscription events
              </Text>
            </BlockStack>
            <Checkbox
              label=""
              labelHidden
              checked={webhookEnabled}
              onChange={setWebhookEnabled}
            />
          </InlineStack>
        </BlockStack>
      </Card>
    </BlockStack>
  );

  const tabContent = {
    general: generalContent,
    notifications: notificationContent,
    automation: (
      <Card>
        <Text as="p" tone="subdued">Automation settings content here...</Text>
      </Card>
    ),
    advanced: (
      <Card>
        <Text as="p" tone="subdued">Advanced settings content here...</Text>
      </Card>
    ),
  };

  return (
    <Page
      title="Settings"
      secondaryActions={[readGuideAction('#')]}
    >
      <Layout>
        {/* Sidebar Navigation — 1/3 (codebase pattern: ActionList in Card) */}
        <Layout.Section variant="oneThird">
          <Card padding="200">
            <ActionList
              actionRole="menuitem"
              items={SETTING_TABS.map(tab => ({
                content: tab.content,
                active: activeTab === tab.id,
                onAction: () => setActiveTab(tab.id),
              }))}
            />
          </Card>
        </Layout.Section>

        {/* Content — 2/3 */}
        <Layout.Section>
          {tabContent[activeTab]}
        </Layout.Section>

        {/* Footer spacer (codebase pattern) */}
        <Layout.Section variant="fullWidth" />
      </Layout>
    </Page>
  );
}
