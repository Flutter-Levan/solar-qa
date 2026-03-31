/**
 * TEMPLATE: Detail/Edit Page
 * Reference: Plans/Edit/Edit.js, Subscriptions/Edit.js
 *
 * Dùng cho: Trang xem/sửa chi tiết 1 resource (plan, subscription, bundle...)
 *
 * Layout: 2/3 main + 1/3 sidebar
 * Features: backAction, save bar, destructive action in sidebar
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
  Badge,
  Button,
  Banner,
  Divider,
} from '@shopify/polaris';
import {DeleteIcon} from '@shopify/polaris-icons';
import {readGuideAction} from '../../components/ReadGuideLink';

// ── Sample Data ──────────────────────────────────────────
const SAMPLE_ITEM = {
  id: '1',
  name: 'Subscribe & Save - 10%',
  status: 'active',
  type: 'subscription',
  discount: '10',
  frequency: '30',
  frequencyUnit: 'days',
  createdAt: 'March 15, 2024',
  updatedAt: 'March 18, 2024',
  subscriberCount: 42,
};

// ── Component ────────────────────────────────────────────
export default function TemplateDetailPage() {
  const [item, setItem] = useState(SAMPLE_ITEM);
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleChange = (field, value) => {
    setItem(prev => ({...prev, [field]: value}));
    setHasChanges(true);
  };

  const handleSave = () => {
    setSaving(true);
    // In real app: await handleEdit(item)
    setTimeout(() => {
      setSaving(false);
      setHasChanges(false);
      // In real app: shopify.toast.show("Saved successfully")
    }, 1000);
  };

  const handleDiscard = () => {
    setItem(SAMPLE_ITEM);
    setHasChanges(false);
  };

  const statusBadge = {
    active: <Badge tone="success">Active</Badge>,
    paused: <Badge tone="warning">Paused</Badge>,
    cancelled: <Badge tone="critical">Cancelled</Badge>,
  };

  return (
    <Page
      title={item.name}
      subtitle={`ID: ${item.id}`}
      titleMetadata={statusBadge[item.status]}
      backAction={{
        onAction: () => {
          // In real app: if (hasChanges) await leaveConfirmation(); history.push('/items');
        },
      }}
      secondaryActions={[readGuideAction('#')]}
      primaryAction={{
        content: 'Save',
        disabled: !hasChanges,
        loading: saving,
        onAction: handleSave,
      }}
    >
      {/* Save bar notification */}
      {hasChanges && (
        <Box paddingBlockEnd="400">
          <Banner
            tone="warning"
            title="Unsaved changes"
            action={{content: 'Save', onAction: handleSave, loading: saving}}
            secondaryAction={{content: 'Discard', onAction: handleDiscard}}
          />
        </Box>
      )}

      <Layout>
        {/* ── Main Content (2/3) ── */}
        <Layout.Section>
          {/* Card 1: Basic Info */}
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">Basic information</Text>
              <TextField
                label="Name"
                value={item.name}
                onChange={(val) => handleChange('name', val)}
              />
              <InlineStack gap="400">
                <div style={{flex: 1}}>
                  <TextField
                    label="Discount (%)"
                    type="number"
                    value={item.discount}
                    onChange={(val) => handleChange('discount', val)}
                    suffix="%"
                  />
                </div>
                <div style={{flex: 1}}>
                  <Select
                    label="Frequency"
                    options={[
                      {label: 'Every 30 days', value: '30'},
                      {label: 'Every 60 days', value: '60'},
                      {label: 'Every 90 days', value: '90'},
                    ]}
                    value={item.frequency}
                    onChange={(val) => handleChange('frequency', val)}
                  />
                </div>
              </InlineStack>
            </BlockStack>
          </Card>

          {/* Card 2: Additional Settings */}
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">Additional settings</Text>
              <Select
                label="Type"
                options={[
                  {label: 'Subscription', value: 'subscription'},
                  {label: 'Pre-paid', value: 'prepaid'},
                ]}
                value={item.type}
                onChange={(val) => handleChange('type', val)}
              />
            </BlockStack>
          </Card>
        </Layout.Section>

        {/* ── Sidebar (1/3) ── */}
        <Layout.Section variant="oneThird">
          {/* Summary card */}
          <Card>
            <BlockStack gap="300">
              <Text as="h2" variant="headingMd">Summary</Text>
              <Divider />
              <InlineStack align="space-between">
                <Text as="span" tone="subdued">Status</Text>
                {statusBadge[item.status]}
              </InlineStack>
              <InlineStack align="space-between">
                <Text as="span" tone="subdued">Subscribers</Text>
                <Text as="span" fontWeight="semibold">{item.subscriberCount}</Text>
              </InlineStack>
              <InlineStack align="space-between">
                <Text as="span" tone="subdued">Created</Text>
                <Text as="span">{item.createdAt}</Text>
              </InlineStack>
              <InlineStack align="space-between">
                <Text as="span" tone="subdued">Updated</Text>
                <Text as="span">{item.updatedAt}</Text>
              </InlineStack>
            </BlockStack>
          </Card>

          {/* Destructive action card (codebase pattern: delete in sidebar) */}
          <Card>
            <BlockStack gap="300">
              <Text as="h2" variant="headingMd">Danger zone</Text>
              <Button
                icon={DeleteIcon}
                tone="critical"
                onClick={() => {
                  // In real app: openDeleteModal([item.id])
                }}
              >
                Delete this item
              </Button>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
