/**
 * TEMPLATE: Form Builder Page
 * Reference: CodForm/CodForm.js, WidgetSettings/WidgetSettings.js
 *
 * Dùng cho: Trang tạo/chỉnh sửa form với preview bên phải
 *
 * Layout: 2/3 form + 1/3 preview
 * Features: backAction, live preview, save bar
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
  ChoiceList,
  Banner,
  Divider,
  Badge,
} from '@shopify/polaris';
import {readGuideAction} from '../../components/ReadGuideLink';

// ── Component ────────────────────────────────────────────
export default function TemplateFormPage() {
  // Form state
  const [title, setTitle] = useState('Subscribe & Save');
  const [description, setDescription] = useState('Save 10% on every order when you subscribe.');
  const [buttonText, setButtonText] = useState('Subscribe now');
  const [layout, setLayout] = useState('card');
  const [showBadge, setShowBadge] = useState(true);
  const [discountDisplay, setDiscountDisplay] = useState(['percentage']);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const handleChange = (setter) => (value) => {
    setter(value);
    setHasChanges(true);
  };

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setHasChanges(false);
      // In real app: shopify.toast.show("Saved successfully")
    }, 1000);
  };

  return (
    <Page
      title="Widget settings"
      backAction={{
        onAction: () => {
          // In real app: if (hasChanges) await leaveConfirmation(); history.goBack();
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
      {hasChanges && (
        <Box paddingBlockEnd="400">
          <Banner
            tone="warning"
            title="Unsaved changes"
            action={{content: 'Save', onAction: handleSave, loading: saving}}
            secondaryAction={{content: 'Discard', onAction: () => setHasChanges(false)}}
          />
        </Box>
      )}

      <Layout>
        {/* ── Form (2/3) ── */}
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">Content</Text>
              <TextField
                label="Title"
                value={title}
                onChange={handleChange(setTitle)}
              />
              <TextField
                label="Description"
                value={description}
                onChange={handleChange(setDescription)}
                multiline={3}
              />
              <TextField
                label="Button text"
                value={buttonText}
                onChange={handleChange(setButtonText)}
              />
            </BlockStack>
          </Card>

          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">Display options</Text>
              <Select
                label="Layout"
                options={[
                  {label: 'Card', value: 'card'},
                  {label: 'Inline', value: 'inline'},
                  {label: 'Popup', value: 'popup'},
                ]}
                value={layout}
                onChange={handleChange(setLayout)}
              />
              <Checkbox
                label="Show discount badge"
                checked={showBadge}
                onChange={handleChange(setShowBadge)}
              />
              <ChoiceList
                title="Discount display format"
                choices={[
                  {label: 'Percentage (e.g., 10% off)', value: 'percentage'},
                  {label: 'Fixed amount (e.g., $5 off)', value: 'fixed'},
                  {label: 'Both', value: 'both'},
                ]}
                selected={discountDisplay}
                onChange={handleChange(setDiscountDisplay)}
              />
            </BlockStack>
          </Card>
        </Layout.Section>

        {/* ── Preview (1/3) ── */}
        <Layout.Section variant="oneThird">
          <Card>
            <BlockStack gap="300">
              <Text as="h2" variant="headingMd">Preview</Text>
              <Divider />
              {/* Live preview area */}
              <Box
                padding="400"
                background="bg-surface-secondary"
                borderRadius="200"
              >
                <BlockStack gap="200">
                  <InlineStack align="space-between" blockAlign="center">
                    <Text as="h3" variant="headingSm">{title || 'Title'}</Text>
                    {showBadge && <Badge tone="success">Save 10%</Badge>}
                  </InlineStack>
                  <Text as="p" variant="bodySm" tone="subdued">
                    {description || 'Description'}
                  </Text>
                  <Box paddingBlockStart="200">
                    <div
                      style={{
                        display: 'inline-block',
                        padding: '8px 16px',
                        background: '#06038D',
                        color: '#fff',
                        borderRadius: '6px',
                        fontSize: '13px',
                        fontWeight: '600',
                      }}
                    >
                      {buttonText || 'Button'}
                    </div>
                  </Box>
                </BlockStack>
              </Box>
              <Text as="p" variant="bodySm" tone="subdued">
                Layout: {layout}
              </Text>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
