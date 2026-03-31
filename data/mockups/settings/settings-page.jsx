import {useState, useEffect} from 'react';
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  Text,
  Button,
  TextField,
  Select,
  Checkbox,
  Box,
  Icon,
  ActionList,
  RadioButton,
  Divider,
  Tabs,
  EmptyState,
  Badge,
  InlineGrid,
  Popover,
  Tooltip,
  Tag,
  ContextualSaveBar,
  Frame,
  Banner,
  Modal,
  Thumbnail,
} from '@shopify/polaris';
import {
  EmailIcon,
  AutomationIcon,
  DeliveryIcon,
  PaymentFilledIcon,
  LinkIcon,
  CollectionIcon,
  ProductIcon,
  OrderIcon,
  LanguageIcon,
  AppsIcon,
  ChevronRightIcon,
  NoteIcon,
  PlusIcon,
  ExternalIcon,
  FileIcon,
  CheckIcon,
  CartUpIcon,
  MenuHorizontalIcon,
  EditIcon,
  PauseCircleIcon,
  ChevronLeftIcon,
  XSmallIcon,
  DeleteIcon,
  SearchIcon,
  XCircleIcon,
} from '@shopify/polaris-icons';
import {FormulaTooltip} from '../analytics/shared';
function UpsellBulletIcon({tone = 'success'}) {
  const colors = {success: '#259b0d', disabled: '#5b5b5b'};
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="0.625" y="0.625" width="6.75" height="6.75" rx="2.375" fill={colors[tone]} stroke="#616161" strokeWidth="1.25" />
    </svg>
  );
}
function UpsellStatusPopover({value, onChange}) {
  const [popoverActive, setPopoverActive] = useState(false);
  return (
    <Popover
      active={popoverActive}
      activator={
        <Button onClick={() => setPopoverActive(true)} disclosure>
          <InlineStack blockAlign="center" gap="200">
            <UpsellBulletIcon tone={value ? 'success' : 'disabled'} />
            <Text as="span" variant="bodySm">{value ? 'Active' : 'Inactive'}</Text>
          </InlineStack>
        </Button>
      }
      autofocusTarget="first-node"
      onClose={() => setPopoverActive(false)}
    >
      <ActionList
        actionRole="menuitem"
        items={[
          {label: 'Active', value: true},
          {label: 'Inactive', value: false},
        ].map(item => ({
          content: (
            <InlineStack gap="100">
              <Text as="span" variant="bodySm">{item.label}</Text>
              {item.value === value && <Icon source={CheckIcon} />}
            </InlineStack>
          ),
          onAction: () => { onChange(item.value); setPopoverActive(false); },
        }))}
      />
    </Popover>
  );
}

// ── Toggle Switch ──
function ToggleSwitch({checked, onChange}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      style={{
        width: '32px',
        height: '20px',
        borderRadius: '6px',
        border: 'none',
        backgroundColor: checked ? '#303030' : '#e3e3e3',
        cursor: 'pointer',
        position: 'relative',
        transition: 'background-color 0.2s',
        flexShrink: 0,
      }}
    >
      <div style={{
        width: '12px',
        height: '12px',
        borderRadius: '3px',
        backgroundColor: '#fff',
        position: 'absolute',
        top: '4px',
        left: checked ? '16px' : '4px',
        transition: 'left 0.2s',
      }} />
    </button>
  );
}

// ── Email Notification Item ──
function EmailNotifItem({title, description, enabled, onToggle, clickable}) {
  return (
    <Box
      borderColor="border"
      borderBlockEndWidth="025"
      style={{cursor: clickable ? 'pointer' : 'default'}}
    >
      <Box padding="400">
        <InlineStack
          blockAlign="center"
          align="space-between"
          wrap={false}
          gap="200"
        >
          <BlockStack gap="050">
            <Text as="span" variant="bodyMd">{title}</Text>
            <Text as="span" variant="bodySm" tone="subdued">{description}</Text>
          </BlockStack>
          <InlineStack gap="200" blockAlign="center" wrap={false}>
            <div onClick={(e) => e.stopPropagation()}>
              <ToggleSwitch checked={enabled} onChange={onToggle} />
            </div>
            {clickable && <Icon source={ChevronRightIcon} tone="subdued" />}
          </InlineStack>
        </InlineStack>
      </Box>
    </Box>
  );
}

// ── Email Notifications Tab ──
function EmailNotificationsTab() {
  const [senderEmail, setSenderEmail] = useState('joy');
  const [toggles, setToggles] = useState({
    activation: true,
    cancellation: true,
    upcoming: true,
    confirmation: true,
    billingFailed: true,
    lowStock: false,
    errorCharge: false,
    chargeConfirmation: false,
  });
  const toggle = (key) => setToggles(prev => ({...prev, [key]: !prev[key]}));

  const handleSenderEmailChange = (value) => {
    setSenderEmail(value);
    console.log('Sender email changed to:', value);
    // API call would go here
  };

  return (
    <BlockStack gap="400">
      <InlineStack align="space-between" blockAlign="center">
        <BlockStack gap="100">
          <Text as="h1" variant="headingLg" fontWeight="semibold">Email notifications</Text>
          <Text as="p" variant="bodySm" tone="subdued">
            Customize your subscription emails for personalized communication.
          </Text>
          <Text as="p" variant="bodySm" tone="subdued">
            Choose the notification emails you want to send and receive.
          </Text>
        </BlockStack>
        <Button>Customize email template</Button>
      </InlineStack>

      <Card>
        <BlockStack gap="300">
          <Text as="h3" variant="headingSm">Sender email</Text>
          <Text as="p" variant="bodySm">Send subscription notifications from:</Text>
          <BlockStack gap="300">
            <RadioButton
              label="Joy Subscription <noreply@joysubscription.com>"
              checked={senderEmail === 'joy'}
              onChange={() => handleSenderEmailChange('joy')}
              id="joy"
            />
            <RadioButton
              label="Custom sender email"
              checked={senderEmail === 'custom'}
              onChange={() => handleSenderEmailChange('custom')}
              id="custom"
            />
          </BlockStack>
        </BlockStack>
      </Card>

      <Card>
        <BlockStack gap="300">
          <Text as="h3" variant="headingSm">Customer notifications</Text>
          <Card padding="0">
            <EmailNotifItem
              title="Subscription activation"
              description="Sent to customers when they first sign up for a subscription"
              enabled={toggles.activation}
              onToggle={() => toggle('activation')}
              clickable={true}
            />
            <EmailNotifItem
              title="Subscription cancellation"
              description="Sent to customers when they cancel a subscription"
              enabled={toggles.cancellation}
              onToggle={() => toggle('cancellation')}
              clickable={true}
            />
            <EmailNotifItem
              title="Subscription upcoming order"
              description="Sent to customers 3 days before their next order is processed"
              enabled={toggles.upcoming}
              onToggle={() => toggle('upcoming')}
              clickable={true}
            />
            <EmailNotifItem
              title="Subscription order confirmation"
              description="Sent to customers when a recurring order is made"
              enabled={toggles.confirmation}
              onToggle={() => toggle('confirmation')}
              clickable={true}
            />
            <EmailNotifItem
              title="Billing failed"
              description="Sent to customers when the automatic billing fails."
              enabled={toggles.billingFailed}
              onToggle={() => toggle('billingFailed')}
              clickable={true}
            />
          </Card>
        </BlockStack>
      </Card>

      <Card>
        <BlockStack gap="300">
          <Text as="h3" variant="headingSm">Store owner notifications</Text>
          <Card padding="0">
            <EmailNotifItem
              title="Low stock alert"
              description="Sent to store owner if a product falls below the predicted stock needed for upcoming subscription orders"
              enabled={toggles.lowStock}
              onToggle={() => toggle('lowStock')}
              clickable={false}
            />
            <EmailNotifItem
              title="Error charge processed"
              description="Sent to store owner when the automatic subscription payment fails."
              enabled={toggles.errorCharge}
              onToggle={() => toggle('errorCharge')}
              clickable={false}
            />
            <EmailNotifItem
              title="Charge confirmation"
              description="Sent to store owner, customer charge confirmation."
              enabled={toggles.chargeConfirmation}
              onToggle={() => toggle('chargeConfirmation')}
              clickable={false}
            />
          </Card>
        </BlockStack>
      </Card>
    </BlockStack>
  );
}

// ── Automation Tab ──
function AutomationTab() {
  const [syncPrice, setSyncPrice] = useState(true);

  const handleSyncPriceChange = (value) => {
    setSyncPrice(value);
    console.log('Sync product price:', value);
    // API call would go here
  };

  return (
    <BlockStack gap="400">
      <Text as="h2" variant="headingSm">Automation</Text>
      <Card>
        <InlineStack align="space-between" blockAlign="center" wrap={false}>
          <BlockStack gap="050">
            <Text as="span" variant="bodyMd" fontWeight="semibold">Sync product price</Text>
            <Text as="span" variant="bodySm" tone="subdued">
              Automatically sync subscription product prices when you update them in Shopify.
            </Text>
          </BlockStack>
          <ToggleSwitch checked={syncPrice} onChange={handleSyncPriceChange} />
        </InlineStack>
      </Card>
    </BlockStack>
  );
}

// ── Payment Recovery Tab ──
function PaymentRecoveryTab() {
  const [enabled, setEnabled] = useState(true);
  const [maxRetry, setMaxRetry] = useState('3');
  const [delay, setDelay] = useState('3');
  const [action, setAction] = useState('pause-subscription');
  const [sendEmail, setSendEmail] = useState(true);

  return (
    <BlockStack gap="400">
      <InlineStack align="space-between" blockAlign="center">
        <BlockStack gap="100">
          <Text as="h2" variant="headingSm">Payment recovery</Text>
          <Text as="p" variant="bodySm" tone="subdued">
            Automatically retry failed payments and recover lost revenue.
          </Text>
        </BlockStack>
        <ToggleSwitch checked={enabled} onChange={setEnabled} />
      </InlineStack>

      <Card>
        <InlineStack align="space-between" wrap={false} gap="400">
          <div style={{flex: 1}}>
            <TextField
              label="Maximum retry attempts"
              type="number"
              value={maxRetry}
              onChange={setMaxRetry}
              helpText="Number of times to retry a failed payment (1-5)"
              autoComplete="off"
            />
          </div>
          <div style={{flex: 1}}>
            <TextField
              label="Delay before retry (days)"
              type="number"
              value={delay}
              onChange={setDelay}
              helpText="Days to wait before retrying (1-10)"
              autoComplete="off"
            />
          </div>
        </InlineStack>
      </Card>

      <Card>
        <BlockStack gap="300">
          <Select
            label="Action when maximum reached"
            options={[
              {label: 'Do nothing', value: 'do-nothing'},
              {label: 'Pause subscription', value: 'pause-subscription'},
              {label: 'Cancel subscription', value: 'cancel-subscription'},
            ]}
            value={action}
            onChange={setAction}
            helpText="What to do when all retry attempts fail"
          />
          <Checkbox
            label="Send email notification"
            checked={sendEmail}
            onChange={setSendEmail}
            helpText="Notify customer when payment fails"
          />
        </BlockStack>
      </Card>
    </BlockStack>
  );
}

// ── Tag Management Tab ──
function TagManagementTab() {
  const [updateTiming, setUpdateTiming] = useState('immediately');

  return (
    <BlockStack gap="400">
      <BlockStack gap="100">
        <Text as="h2" variant="headingSm">Tag management</Text>
        <Text as="p" variant="bodySm" tone="subdued">
          Automatically tag customers and orders based on subscription status.
        </Text>
      </BlockStack>

      <Card>
        <BlockStack gap="300">
          <Text as="h3" variant="headingSm">Customer tags</Text>
          <Text as="p" variant="bodySm" tone="subdued">
            Tags are automatically added to customers based on their subscription status.
          </Text>
          <Box style={{border: '1px solid #e3e3e3', borderRadius: '8px', overflow: 'hidden'}}>
            {[
              {status: 'Active subscription', tag: 'joy-active-subscriber'},
              {status: 'Paused subscription', tag: 'joy-paused-subscriber'},
              {status: 'Cancelled subscription', tag: 'joy-cancelled-subscriber'},
            ].map((item, i) => (
              <div key={i} style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px 16px',
                borderBottom: i < 2 ? '1px solid #e3e3e3' : 'none',
                backgroundColor: '#fff',
              }}>
                <Text as="span" variant="bodySm">{item.status}</Text>
                <Text as="span" variant="bodySm" tone="subdued">{item.tag}</Text>
              </div>
            ))}
          </Box>
          <Select
            label="Update timing"
            options={[
              {label: 'Update immediately', value: 'immediately'},
              {label: 'Update at end of billing cycle', value: 'end-of-cycle'},
            ]}
            value={updateTiming}
            onChange={setUpdateTiming}
          />
        </BlockStack>
      </Card>

      <Card>
        <BlockStack gap="300">
          <Text as="h3" variant="headingSm">Order tags</Text>
          <Text as="p" variant="bodySm" tone="subdued">
            Tags are automatically added to subscription orders.
          </Text>
          <Box style={{border: '1px solid #e3e3e3', borderRadius: '8px', overflow: 'hidden'}}>
            {[
              {status: 'Subscription order', tag: 'joy-subscription-order'},
              {status: 'First subscription order', tag: 'joy-first-order'},
              {status: 'Recurring order', tag: 'joy-recurring-order'},
            ].map((item, i) => (
              <div key={i} style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px 16px',
                borderBottom: i < 2 ? '1px solid #e3e3e3' : 'none',
                backgroundColor: '#fff',
              }}>
                <Text as="span" variant="bodySm">{item.status}</Text>
                <Text as="span" variant="bodySm" tone="subdued">{item.tag}</Text>
              </div>
            ))}
          </Box>
        </BlockStack>
      </Card>
    </BlockStack>
  );
}

// ── Translation Tab ──
function TranslationTab() {
  return (
    <BlockStack gap="400">
      <BlockStack gap="100">
        <Text as="h2" variant="headingSm">Translation</Text>
        <Text as="p" variant="bodySm" tone="subdued">
          Translate widget content and labels for your storefront.
        </Text>
      </BlockStack>

      <Card>
        <BlockStack gap="300">
          <Text as="h3" variant="headingSm">Widget labels</Text>
          <TextField label="One-time purchase" value="One-time purchase" autoComplete="off" readOnly />
          <TextField label="Subscribe & Save" value="Subscribe & Save" autoComplete="off" readOnly />
          <TextField label="Delivery frequency" value="Delivery every" autoComplete="off" readOnly />
          <TextField label="Save badge" value="Save {discount}%" autoComplete="off" readOnly />
        </BlockStack>
      </Card>
    </BlockStack>
  );
}

// ── Shipping Tab ──
function ShippingTab() {
  const [selectedShippingTab, setSelectedShippingTab] = useState(0);
  const [profiles, setProfiles] = useState([
    {
      id: '1',
      name: 'Standard Shipping',
      deliveryProfileId: 'gid123',
      subscriptionItemCount: 5,
      zoneNames: ['United States', 'Canada', 'Mexico']
    },
  ]);

  const shippingTabs = [
    {id: 'profile', content: 'Shipping profile'},
    {id: 'setup', content: 'Shipping setup'},
  ];

  const handleNewProfile = () => {
    console.log('Create new shipping profile');
    // API call would go here
  };

  const handleEditOnShopify = (profileId) => {
    console.log('Edit profile on Shopify:', profileId);
  };

  const handleProfileClick = (profileId) => {
    console.log('Open profile details:', profileId);
  };

  return (
    <BlockStack gap="400">
      <BlockStack gap="100">
        <Text as="h1" fontWeight="semibold" variant="headingLg">
          Shipping
        </Text>
        <InlineStack blockAlign="center" gap="200">
          <Text as="span" tone="subdued" variant="bodySm">
            Create and manage custom shipping profile for your subscription plans
          </Text>
          <Button variant="plain" size="micro" icon={FileIcon}>
            Read guide
          </Button>
        </InlineStack>
      </BlockStack>

      <Tabs tabs={shippingTabs} selected={selectedShippingTab} onSelect={setSelectedShippingTab}>
        {selectedShippingTab === 0 && (
          <Box paddingBlockStart="200">
            {profiles.length === 0 ? (
              <Card>
                <EmptyState
                  heading="Your shipping profile will show here"
                  image=""
                  action={{
                    content: 'New profile',
                    icon: PlusIcon,
                    onAction: handleNewProfile,
                  }}
                />
              </Card>
            ) : (
              <BlockStack gap="400">
                {profiles.map(profile => (
                  <Card
                    key={profile.id}
                    style={{cursor: 'pointer'}}
                    onClick={() => handleProfileClick(profile.id)}
                  >
                    <BlockStack gap="400">
                      {/* Header */}
                      <InlineStack align="space-between" blockAlign="center">
                        <Text variant="headingMd" as="h3">
                          {profile.name}
                        </Text>
                        <Button
                          icon={ExternalIcon}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditOnShopify(profile.id);
                          }}
                        >
                          Edit on Shopify
                        </Button>
                      </InlineStack>

                      {/* Details - Two columns */}
                      <InlineStack gap="600" blockAlign="start">
                        <BlockStack gap="100">
                          <Text variant="bodySm" fontWeight="semibold" as="p">Products included</Text>
                          <Text variant="bodySm" tone="subdued" as="p">
                            {profile.subscriptionItemCount} products
                          </Text>
                        </BlockStack>

                        <BlockStack gap="100">
                          <Text variant="bodySm" fontWeight="semibold" as="p">Rates for</Text>
                          {profile.zoneNames && profile.zoneNames.length > 0 ? (
                            <BlockStack gap="50">
                              {profile.zoneNames.slice(0, 2).map((zone, i) => (
                                <InlineStack key={i} gap="200" blockAlign="center">
                                  <Text variant="bodySm" tone="subdued" as="span">✓</Text>
                                  <Text variant="bodySm" tone="subdued" as="span">{zone}</Text>
                                </InlineStack>
                              ))}
                              {profile.zoneNames.length > 2 && (
                                <Text variant="bodySm" tone="subdued" as="span">
                                  +{profile.zoneNames.length - 2} more zones
                                </Text>
                              )}
                            </BlockStack>
                          ) : (
                            <Text variant="bodySm" tone="subdued" as="span">No zones</Text>
                          )}
                        </BlockStack>

                        <Icon source={ChevronRightIcon} tone="subdued" />
                      </InlineStack>
                    </BlockStack>
                  </Card>
                ))}

                <div style={{display: 'flex', justifyContent: 'flex-end'}}>
                  <Button
                    primary
                    icon={PlusIcon}
                    onClick={handleNewProfile}
                  >
                    New profile
                  </Button>
                </div>
              </BlockStack>
            )}
          </Box>
        )}

        {selectedShippingTab === 1 && (
          <Box paddingBlockStart="200">
            <Card>
              <BlockStack gap="300">
                <Text as="h3" variant="headingSm">Shipping setup</Text>
                <Text as="p" variant="bodySm" tone="subdued">
                  Configure your shipping settings for subscription deliveries.
                </Text>
              </BlockStack>
            </Card>
          </Box>
        )}
      </Tabs>
    </BlockStack>
  );
}

// ── Quick Checkout Link Tab ──
function QuickCheckoutLinkTab() {
  const [customUrl, setCustomUrl] = useState('checkout-link');

  return (
    <BlockStack gap="400">
      <BlockStack gap="100">
        <Text as="h2" variant="headingSm">Quick checkout link</Text>
        <Text as="p" variant="bodySm" tone="subdued">
          Generate a unique checkout link that customers can share to subscribe instantly.
        </Text>
      </BlockStack>

      <Card>
        <BlockStack gap="300">
          <Text as="h3" variant="headingSm">Checkout Link Settings</Text>
          <TextField
            label="Custom URL slug"
            value={customUrl}
            onChange={setCustomUrl}
            placeholder="e.g., my-subscription"
            helpText="This will appear in your checkout link URL"
            autoComplete="off"
          />
          <InlineStack gap="200">
            <TextField
              value={`store.myshopify.com/checkout/${customUrl}`}
              readOnly
              label="Your checkout link"
              autoComplete="off"
            />
            <Button>Copy link</Button>
          </InlineStack>
        </BlockStack>
      </Card>
    </BlockStack>
  );
}

// ── Product Bundles Tab ──
function ProductBundlesTab() {
  return (
    <BlockStack gap="400">
      <BlockStack gap="100">
        <Text as="h2" variant="headingSm">Product bundles</Text>
        <Text as="p" variant="bodySm" tone="subdued">
          Create fixed or flexible bundles of subscription products.
        </Text>
      </BlockStack>

      <Card>
        <BlockStack gap="300">
          <InlineStack align="space-between" blockAlign="center">
            <Text as="h3" variant="headingSm">Available Bundles</Text>
            <Button>Create bundle</Button>
          </InlineStack>
          <Text as="p" variant="bodySm" tone="subdued">
            No product bundles yet. Create your first bundle to offer package deals.
          </Text>
        </BlockStack>
      </Card>
    </BlockStack>
  );
}

// ── Subscription Box Tab ──
function SubscriptionBoxTab() {
  const [enabled, setEnabled] = useState(false);
  const [frequency, setFrequency] = useState('monthly');

  return (
    <BlockStack gap="400">
      <InlineStack align="space-between" blockAlign="center">
        <BlockStack gap="100">
          <Text as="h2" variant="headingSm">Subscription box</Text>
          <Text as="p" variant="bodySm" tone="subdued">
            Set up a curated subscription box experience for your customers.
          </Text>
        </BlockStack>
        <ToggleSwitch checked={enabled} onChange={setEnabled} />
      </InlineStack>

      {enabled && (
        <Card>
          <BlockStack gap="300">
            <Select
              label="Default box frequency"
              options={[
                {label: 'Weekly', value: 'weekly'},
                {label: 'Bi-weekly', value: 'biweekly'},
                {label: 'Monthly', value: 'monthly'},
                {label: 'Quarterly', value: 'quarterly'},
              ]}
              value={frequency}
              onChange={setFrequency}
            />
            <TextField
              label="Box name"
              placeholder="e.g., Mystery Box"
              helpText="The name displayed to customers"
              autoComplete="off"
            />
            <TextField
              label="Box description"
              placeholder="Describe what's in your box"
              helpText="Help customers understand what they're subscribing to"
              autoComplete="off"
            />
          </BlockStack>
        </Card>
      )}
    </BlockStack>
  );
}

// ── Integration Tab ──
function IntegrationTab() {
  const integrations = [
    {name: 'Shopify Flow', description: 'Automate workflows with Shopify Flow triggers and actions', connected: true},
    {name: 'Shopify POS', description: 'Accept subscription orders in-store', connected: false},
    {name: 'Klaviyo', description: 'Sync subscriber data for email marketing', connected: false},
    {name: 'Gorgias', description: 'View subscription details in support tickets', connected: false},
  ];

  return (
    <BlockStack gap="400">
      <BlockStack gap="100">
        <Text as="h2" variant="headingSm">Integration</Text>
        <Text as="p" variant="bodySm" tone="subdued">
          Connect Joy Subscriptions with other apps.
        </Text>
      </BlockStack>

      {integrations.map((integration, i) => (
        <Card key={i}>
          <InlineStack align="space-between" blockAlign="center" wrap={false}>
            <BlockStack gap="050">
              <Text as="span" variant="bodyMd" fontWeight="semibold">{integration.name}</Text>
              <Text as="span" variant="bodySm" tone="subdued">{integration.description}</Text>
            </BlockStack>
            <Button variant={integration.connected ? 'plain' : undefined}>
              {integration.connected ? 'Connected' : 'Connect'}
            </Button>
          </InlineStack>
        </Card>
      ))}
    </BlockStack>
  );
}

// ── Post-Purchase Upsell Tab ──
function PostPurchaseTab() {
  const [upsellEnabled, setUpsellEnabled] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [isSetup, setIsSetup] = useState(false);

  if (editMode) {
    return <PostPurchaseEditView onBack={() => { setEditMode(false); setIsSetup(true); }} upsellEnabled={upsellEnabled} onUpsellEnabledChange={setUpsellEnabled} />;
  }

  if (!isSetup) {
    return (
      <BlockStack gap="400">
        <BlockStack gap="100">
          <Text as="h1" variant="headingLg" fontWeight="semibold">Post-purchase upsell</Text>
          <Text as="p" variant="bodySm" tone="subdued">
            Show a product offer after checkout, before the Thank You page. <Button variant="plain" url="#">Read guide</Button>
          </Text>
        </BlockStack>
        <Card>
        <EmptyState
          heading="Set up your upsell"
          image={new URL('./post-purchase upsell/post_purchase_illustration_v2 (1)-Photoroom.png', import.meta.url).href}
          fullWidth={false}
          action={{content: 'Set up upsell', onAction: () => setEditMode(true)}}
        >
          <Text as="p" variant="bodySm" tone="subdued">
            Upsell customers with a product offer right after checkout to increase order value.
          </Text>
        </EmptyState>
      </Card>
      </BlockStack>
    );
  }

  return (
    <BlockStack gap="400">
      <BlockStack gap="100">
        <InlineStack gap="300" blockAlign="center">
          <Text as="h1" variant="headingLg" fontWeight="semibold">Post-purchase upsell</Text>
          <ToggleSwitch checked={upsellEnabled} onChange={setUpsellEnabled} />
        </InlineStack>
        <Text as="p" variant="bodySm" tone="subdued">
          Show a product offer after checkout, before the Thank You page. <Button variant="plain" url="#">Read guide</Button>
        </Text>
      </BlockStack>

      {/* Card 1: Performance overview */}
      <Card>
        <BlockStack gap="300">
          <Text as="h2" variant="headingSm" fontWeight="semibold">Performance</Text>
          <InlineGrid columns={3} gap="300">
            <Box borderWidth="025" borderColor="border" padding="300" borderRadius="200">
              <BlockStack gap="100">
                <FormulaTooltip
                  title="Total revenue"
                  description="Total revenue generated from accepted post-purchase offers during the reporting period."
                >
                  <Text as="span" variant="bodySm" tone="subdued">Total revenue</Text>
                </FormulaTooltip>
                <Text as="span" variant="headingLg" fontWeight="bold">$4,830</Text>
                <Text as="span" variant="bodySm" tone="subdued">Last 30 days</Text>
              </BlockStack>
            </Box>
            <Box borderWidth="025" borderColor="border" padding="300" borderRadius="200">
              <BlockStack gap="100">
                <FormulaTooltip
                  title="Post-purchase conversion rate"
                  description="Percentage of customers who accepted your post-purchase offer out of total impressions."
                  formula={[{text: 'Conversion rate = Accepted orders ÷ Impressions × 100%'}]}
                >
                  <Text as="span" variant="bodySm" tone="subdued">Conversion rate</Text>
                </FormulaTooltip>
                <Text as="span" variant="headingLg" fontWeight="bold">26.6%</Text>
                <Text as="span" variant="bodySm" tone="subdued">Last 30 days</Text>
              </BlockStack>
            </Box>
            <Box borderWidth="025" borderColor="border" padding="300" borderRadius="200">
              <BlockStack gap="100">
                <FormulaTooltip
                  title="Impressions"
                  description="The number of times your post-purchase offer was displayed to customers after checkout."
                >
                  <Text as="span" variant="bodySm" tone="subdued">Impressions</Text>
                </FormulaTooltip>
                <Text as="span" variant="headingLg" fontWeight="bold">1,284</Text>
                <Text as="span" variant="bodySm" tone="subdued">Last 30 days</Text>
              </BlockStack>
            </Box>
          </InlineGrid>
        </BlockStack>
      </Card>

      {/* Card 2: Upsell setup */}
      <Box borderWidth="025" borderColor="border" borderRadius="300" background="bg-surface" padding="0">
        <Box padding="400" borderColor="border" borderBlockEndWidth="025">
          <InlineStack align="space-between" blockAlign="center">
            <Text as="h3" variant="headingSm">Upsell setup</Text>
            <Tooltip content="Edit">
              <Button icon={EditIcon} variant="tertiary" onClick={() => setEditMode(true)} accessibilityLabel="Edit" />
            </Tooltip>
          </InlineStack>
        </Box>
        <Box padding="400">
          <div style={{display: 'grid', gridTemplateColumns: '1fr auto 1fr auto 1fr', gap: '16px'}}>
            {/* Col 1: Conditions */}
            <BlockStack gap="300">
              <Text as="span" variant="bodySm" fontWeight="semibold" tone="subdued">Conditions</Text>
              <BlockStack gap="200">
                <BlockStack gap="050">
                  <Text as="span" variant="bodySm" tone="subdued">Purchase type</Text>
                  <Text as="span" variant="bodyMd" fontWeight="semibold">One-time only</Text>
                </BlockStack>
                <BlockStack gap="050">
                  <Text as="span" variant="bodySm" tone="subdued">Customer tag</Text>
                  <Text as="span" variant="bodyMd" fontWeight="semibold">Any customer</Text>
                </BlockStack>
              </BlockStack>
            </BlockStack>
            {/* Divider 1 */}
            <div style={{width: '1px', background: 'var(--p-color-border)', alignSelf: 'stretch'}} />
            {/* Col 2: Upsell product */}
            <BlockStack gap="300">
              <Text as="span" variant="bodySm" fontWeight="semibold" tone="subdued">Upsell product</Text>
              <BlockStack gap="200">
                <BlockStack gap="050">
                  <Text as="span" variant="bodySm" tone="subdued">Product</Text>
                  <Text as="span" variant="bodyMd" fontWeight="semibold">Same as purchased product</Text>
                </BlockStack>
                <BlockStack gap="050">
                  <Text as="span" variant="bodySm" tone="subdued">Purchase options</Text>
                  <Text as="span" variant="bodyMd" fontWeight="semibold">Subscription & one-time</Text>
                </BlockStack>
              </BlockStack>
            </BlockStack>
            {/* Divider 2 */}
            <div style={{width: '1px', background: 'var(--p-color-border)', alignSelf: 'stretch'}} />
            {/* Col 3: Upsell offer detail */}
            <BlockStack gap="300">
              <Text as="span" variant="bodySm" fontWeight="semibold" tone="subdued">Upsell offer detail</Text>
              <BlockStack gap="200">
                <BlockStack gap="050">
                  <Text as="span" variant="bodySm" tone="subdued">Discount</Text>
                  <Text as="span" variant="bodyMd" fontWeight="semibold">15% off</Text>
                </BlockStack>
                <BlockStack gap="050">
                  <Text as="span" variant="bodySm" tone="subdued">Shipping</Text>
                  <Text as="span" variant="bodyMd" fontWeight="semibold">Free shipping</Text>
                </BlockStack>
              </BlockStack>
            </BlockStack>
          </div>
        </Box>
      </Box>
    </BlockStack>
  );
}

// ── Post-Purchase Edit View (inline in settings) ──
const sampleProducts = [
  {id: 'p1', title: 'Colombian Single Origin Coffee', image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=80&h=80&fit=crop', price: 28.00},
  {id: 'p2', title: 'Ethiopian Yirgacheffe Beans', image: 'https://images.unsplash.com/photo-1587734195503-904fca47e0e9?w=80&h=80&fit=crop', price: 32.00},
  {id: 'p3', title: 'Organic Matcha Powder', image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=80&h=80&fit=crop', price: 24.00},
  {id: 'p4', title: 'Chamomile Herbal Tea', image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=80&h=80&fit=crop', price: 18.00},
  {id: 'p5', title: 'Cold Brew Concentrate', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=80&h=80&fit=crop', price: 22.00},
  {id: 'p6', title: 'Vanilla Protein Shake Mix', image: 'https://images.unsplash.com/photo-1622485831930-34623dafc5d8?w=80&h=80&fit=crop', price: 35.00},
];

function PostPurchaseEditView({onBack, upsellEnabled, onUpsellEnabledChange}) {
  const editConditionConfig = {
    'Customer tags': {
      operators: ['is equal to', 'is not equal to'],
      type: 'tag',
      availableTags: ['Return customer', 'Return subscriber', 'Return vip member', 'Wholesale', 'VIP', 'Churned'],
    },
    'Contains products': {
      type: 'product-picker',
    },
    'Purchase type': {
      type: 'select',
      selectOptions: ['One-time', 'Subscription', 'Both'],
    },
  };
  const editConditionFields = Object.keys(editConditionConfig).map(k => ({label: k, value: k}));

  const [editConditions, setEditConditions] = useState([
    {id: 1, field: 'Customer tags', operator: 'is equal to', value: []},
  ]);
  const [purchaseOption, setPurchaseOption] = useState('both');
  const [discountEnabled, setDiscountEnabled] = useState(true);
  const [discountValue, setDiscountValue] = useState('15');
  const [shippingOption, setShippingOption] = useState('free');
  const [shippingFee, setShippingFee] = useState('5.00');
  const [productSelection, setProductSelection] = useState('same-product');

  // Product picker modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productModalMode, setProductModalMode] = useState('single'); // 'single' = upsell product, 'multi' = condition
  const [productSearch, setProductSearch] = useState('');
  const [tempChecked, setTempChecked] = useState({});
  const [selectedProducts, setSelectedProducts] = useState({});
  const [conditionProducts, setConditionProducts] = useState({});

  const handleProductModalOpen = () => {
    setProductModalMode('single');
    setTempChecked({...selectedProducts});
    setProductSearch('');
    setProductModalOpen(true);
  };
  const handleConditionProductModalOpen = () => {
    setProductModalMode('multi');
    setTempChecked({...conditionProducts});
    setProductSearch('');
    setProductModalOpen(true);
  };
  const handleProductModalSave = () => {
    if (productModalMode === 'multi') {
      setConditionProducts({...tempChecked});
    } else {
      setSelectedProducts({...tempChecked});
    }
    setProductModalOpen(false);
    setHasChanges(true);
  };
  const toggleProduct = (product) => {
    if (productModalMode === 'multi') {
      setTempChecked(prev => {
        const next = {...prev};
        if (next[product.id]) { delete next[product.id]; } else { next[product.id] = product; }
        return next;
      });
    } else {
      setTempChecked(prev => {
        if (prev[product.id]) return {};
        return {[product.id]: product};
      });
    }
  };
  const selectedCount = Object.keys(selectedProducts).length;
  const conditionProductCount = Object.keys(conditionProducts).length;

  const upsellActive = upsellEnabled;
  const setUpsellActive = onUpsellEnabledChange;
  const [bannerVisible, setBannerVisible] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);

  const cartContainsValue = (editConditions.find(c => c.field === 'Purchase type') || {}).value || 'Any';

  // Auto-switch away from 'same-product' when purchase type is Subscription
  useEffect(() => {
    if (cartContainsValue === 'Subscription' && productSelection === 'same-product') {
      setProductSelection('specific');
    }
  }, [cartContainsValue, productSelection]);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => { setSaving(false); setHasChanges(false); onBack(); }, 1000);
  };

  const handleEditConditionUpdate = (idx, newCond) => { setEditConditions(prev => prev.map((c, i) => i === idx ? newCond : c)); setHasChanges(true); };
  const handleEditConditionDelete = (idx) => { if (editConditions.length <= 1) return; setEditConditions(prev => prev.filter((_, i) => i !== idx)); setHasChanges(true); };
  const handleEditConditionAdd = () => {
    const used = editConditions.map(c => c.field);
    const available = editConditionFields.find(f => !used.includes(f.value));
    if (!available) return;
    const config = editConditionConfig[available.value];
    setEditConditions(prev => [...prev, {
      id: Date.now(), field: available.value,
      operator: config.type === 'product-picker' ? '' : (config.operators || [])[0] || '',
      value: config.type === 'select' ? config.selectOptions[0] : config.type === 'tag' ? [] : '',
    }]);
  };

  return (
    <>
      {hasChanges && (
        <div style={{position: 'fixed', top: 0, left: 0, right: 0, zIndex: 999, background: '#1a1a1a', padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <Text as="span" variant="bodySm" tone="text-inverse">Unsaved changes</Text>
          <InlineStack gap="200">
            <Button onClick={() => { setHasChanges(false); onBack(); }}>Discard</Button>
            <Button variant="primary" onClick={handleSave} loading={saving}>Save</Button>
          </InlineStack>
        </div>
      )}
    <BlockStack gap="400">
      {/* Header with back button */}
      <InlineStack gap="200" blockAlign="center" align="space-between">
        <InlineStack gap="200" blockAlign="center">
          <Button icon={ChevronLeftIcon} variant="tertiary" onClick={onBack} accessibilityLabel="Back" />
          <Text as="h1" variant="headingLg" fontWeight="semibold">Upsell setup</Text>
        </InlineStack>
        <UpsellStatusPopover value={upsellActive} onChange={setUpsellActive} />
      </InlineStack>

      {bannerVisible && (
        <Banner
          title="Enable post-purchase upsell in Shopify"
          tone="warning"
          action={{content: 'Go to settings', url: '#'}}
          onDismiss={() => setBannerVisible(false)}
        >
          <Text as="p" variant="bodySm">To show upsell offers after checkout, select Joy Subscriptions as the post-purchase app in your Shopify Checkout settings.</Text>
        </Banner>
      )}

      {/* Trigger conditions — Reward-style builder */}
      <Card>
        <BlockStack gap="400">
          <BlockStack gap="100">
            <Text as="h2" variant="headingSm">Conditions</Text>
            <Text as="p" variant="bodySm" tone="subdued">Define the conditions that trigger this upsell offer.</Text>
          </BlockStack>
          <Box background="bg-surface-secondary" padding="300" borderRadius="200">
            <BlockStack gap="200">
              {editConditions.map((cond, idx) => {
                const config = editConditionConfig[cond.field] || {};
                const operators = (config.operators || []).map(op => ({label: op, value: op}));
                return (
                  <BlockStack key={cond.id} gap="200">
                    {idx > 0 && (
                      <InlineStack gap="200" blockAlign="center" wrap={false}>
                        <Text variant="bodySm" tone="subdued">And</Text>
                        <div style={{flex: 1}}><Divider /></div>
                      </InlineStack>
                    )}
                    <InlineStack gap="200" blockAlign="center" wrap={false}>
                      <div style={{flex: '2 1 0', minWidth: 0}}>
                        <Select label="" labelHidden
                          options={editConditionFields.filter(f => f.value === cond.field || !editConditions.some(c => c.field === f.value && c.id !== cond.id))}
                          value={cond.field}
                          onChange={(val) => {
                            const nc = editConditionConfig[val] || {};
                            handleEditConditionUpdate(idx, {...cond, field: val, operator: nc.type === 'product-picker' ? '' : (nc.operators || [])[0] || '', value: nc.type === 'select' ? nc.selectOptions[0] : nc.type === 'tag' ? [] : ''});
                          }}
                        />
                      </div>
                      {config.type === 'product-picker' && (
                        <div style={{flex: '2.7 1 0', minWidth: 0}}>
                          <Button icon={ProductIcon} fullWidth fontWeight="regular" onClick={handleConditionProductModalOpen}>{conditionProductCount > 0 ? `${conditionProductCount} product(s) selected` : 'Select products'}</Button>
                        </div>
                      )}
                      {config.type !== 'product-picker' && operators.length > 0 && (
                        <div style={{flex: '1.2 1 0', minWidth: 0}}>
                          <Select label="" labelHidden options={operators} value={cond.operator}
                            onChange={(val) => handleEditConditionUpdate(idx, {...cond, operator: val})}
                          />
                        </div>
                      )}
                      {config.type === 'select' && (
                        <div style={{flex: '1.5 1 0', minWidth: 0}}>
                          <Select label="" labelHidden options={config.selectOptions.map(o => ({label: o, value: o}))} value={cond.value}
                            onChange={(val) => handleEditConditionUpdate(idx, {...cond, value: val})}
                          />
                        </div>
                      )}
                      {config.type === 'tag' && (
                        <div style={{flex: '1.5 1 0', minWidth: 0}}>
                          <Popover
                            active={cond._popoverOpen}
                            activator={
                              <TextField label="" labelHidden placeholder="Search tags"
                                value={cond._search || ''}
                                onChange={(val) => handleEditConditionUpdate(idx, {...cond, _search: val, _popoverOpen: true})}
                                onFocus={() => handleEditConditionUpdate(idx, {...cond, _popoverOpen: true})}
                                autoComplete="off"
                              />
                            }
                            onClose={() => handleEditConditionUpdate(idx, {...cond, _popoverOpen: false})}
                            fullWidth
                          >
                            <ActionList
                              items={(config.availableTags || [])
                                .filter(t => !cond._search || t.toLowerCase().includes((cond._search || '').toLowerCase()))
                                .map(t => ({
                                  content: t,
                                  active: (cond.value || []).includes(t),
                                  onAction: () => {
                                    const tags = cond.value || [];
                                    const newTags = tags.includes(t) ? tags.filter(x => x !== t) : [...tags, t];
                                    handleEditConditionUpdate(idx, {...cond, value: newTags, _popoverOpen: true});
                                  },
                                }))}
                            />
                          </Popover>
                        </div>
                      )}
                      {editConditions.length > 1 && (
                        <Button icon={DeleteIcon} variant="plain" onClick={() => handleEditConditionDelete(idx)} accessibilityLabel="Delete" />
                      )}
                    </InlineStack>
                    {config.type === 'tag' && (cond.value || []).length > 0 && (
                      <InlineStack gap="100">
                        {(cond.value || []).map(t => (
                          <Tag key={t} onRemove={() => handleEditConditionUpdate(idx, {...cond, value: cond.value.filter(x => x !== t)})}>{t}</Tag>
                        ))}
                      </InlineStack>
                    )}
                  </BlockStack>
                );
              })}
              {editConditions.length < 3 && (
                <div style={{alignSelf: 'flex-start'}}>
                  <Button variant="plain" onClick={handleEditConditionAdd}>+ Add condition</Button>
                </div>
              )}
            </BlockStack>
          </Box>
        </BlockStack>
      </Card>

      {/* Upsell product */}
      <Card>
        <BlockStack gap="400">
          <Text as="h2" variant="headingSm">Upsell product</Text>

          <BlockStack gap="400">
            <BlockStack gap="200">
              <RadioButton label="Specific product" checked={productSelection === 'specific'} onChange={() => setProductSelection('specific')} id="edit-specific" />
              {cartContainsValue !== 'Subscription' && (
                <RadioButton label="Same as purchased product" helpText="Offer the one-time product as a subscription at post purchase page" checked={productSelection === 'same-product'} onChange={() => setProductSelection('same-product')} id="edit-same" />
              )}
              {productSelection === 'specific' && (
                <BlockStack gap="300">
                  <InlineStack gap="200">
                    <div style={{flex: 1}}>
                      <TextField
                        placeholder="Search products..."
                        autoComplete="off"
                        prefix={<Icon source={SearchIcon} />}
                        onFocus={handleProductModalOpen}
                      />
                    </div>
                    <Button onClick={handleProductModalOpen}>Browse</Button>
                  </InlineStack>
                  {selectedCount > 0 && Object.values(selectedProducts).map((product) => (
                    <Box key={product.id} borderWidth="025" borderColor="border" borderRadius="200" padding="300">
                      <InlineStack gap="300" blockAlign="center">
                        <Thumbnail source={product.image} alt={product.title} size="small" />
                        <div style={{flex: 1, minWidth: 0}}>
                          <Text as="span" variant="bodyMd" truncate>{product.title}</Text>
                        </div>
                        <Button variant="plain" icon={XSmallIcon} tone="subdued" onClick={() => {
                          setSelectedProducts({});
                          setHasChanges(true);
                        }} accessibilityLabel="Remove" />
                      </InlineStack>
                    </Box>
                  ))}
                </BlockStack>
              )}
            </BlockStack>

            <BlockStack gap="200">
              <Text as="h3" variant="bodyMd">Purchase options</Text>
              <Select
                label=""
                labelHidden
                options={[
                  {label: 'Subscription and one-time', value: 'both'},
                  {label: 'Subscription only', value: 'subscription'},
                  {label: 'One-time only', value: 'one-time'},
                ]}
                value={purchaseOption}
                onChange={setPurchaseOption}
              />
            </BlockStack>
          </BlockStack>
        </BlockStack>
      </Card>

      {/* Upsell offer details */}
      <Card>
        <BlockStack gap="300">
          <BlockStack gap="200">
            <Text as="h3" variant="headingSm">Upsell offer detail</Text>
            <Checkbox label="Offer a discount" checked={discountEnabled} onChange={setDiscountEnabled} />
            {discountEnabled && (
              <Box paddingInlineStart="800">
                <BlockStack gap="100">
                  <div style={{maxWidth: '150px'}}>
                    <TextField label="" labelHidden type="number" value={discountValue} onChange={setDiscountValue} suffix="%" autoComplete="off" />
                  </div>
                  <Text as="p" variant="bodySm" tone="subdued">Applied once on the first order only.</Text>
                </BlockStack>
              </Box>
            )}
          </BlockStack>

          <BlockStack gap="200">
            <Text as="h3" variant="bodyMd">Shipping</Text>
            <RadioButton label="Free shipping" checked={shippingOption === 'free'} onChange={() => setShippingOption('free')} id="edit-ship-free" />
            <RadioButton label="Charge for shipping" checked={shippingOption === 'charge'} onChange={() => setShippingOption('charge')} id="edit-ship-charge" />
            {shippingOption === 'charge' && (
              <Box paddingInlineStart="800">
                <TextField label="" labelHidden type="number" value={shippingFee} onChange={setShippingFee} prefix="$" autoComplete="off" />
              </Box>
            )}
          </BlockStack>
        </BlockStack>
      </Card>

    </BlockStack>

      {/* ── Modal: Select Products ── */}
      <Modal
        open={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title="Select products"
        primaryAction={{content: `Select${Object.keys(tempChecked).length > 0 ? ` (${Object.keys(tempChecked).length})` : ''}`, onAction: handleProductModalSave, disabled: Object.keys(tempChecked).length === 0}}
        secondaryActions={[{content: 'Cancel', onAction: () => setProductModalOpen(false)}]}
      >
        <Modal.Section>
          <TextField
            placeholder="Search products..."
            value={productSearch}
            onChange={setProductSearch}
            prefix={<Icon source={SearchIcon} />}
            clearButton
            onClearButtonClick={() => setProductSearch('')}
            autoComplete="off"
          />
        </Modal.Section>
        <div style={{height: '25rem', overflowY: 'auto'}}>
          {sampleProducts
            .filter(p => !productSearch || p.title.toLowerCase().includes(productSearch.toLowerCase()))
            .map((product, idx) => (
              <div key={product.id}>
                <Box paddingBlock="200" paddingInline="400">
                  <InlineStack align="space-between" blockAlign="center">
                    {productModalMode === 'multi' ? (
                      <Checkbox
                        label={
                          <InlineStack blockAlign="center" gap="300">
                            <Thumbnail size="small" source={product.image} alt={product.title} />
                            <Text as="span" fontWeight="medium">{product.title}</Text>
                          </InlineStack>
                        }
                        checked={!!tempChecked[product.id]}
                        onChange={() => toggleProduct(product)}
                      />
                    ) : (
                      <RadioButton
                        label={
                          <InlineStack blockAlign="center" gap="300">
                            <Thumbnail size="small" source={product.image} alt={product.title} />
                            <Text as="span" fontWeight="medium">{product.title}</Text>
                          </InlineStack>
                        }
                        id={`product-${product.id}`}
                        name="upsell-product"
                        checked={!!tempChecked[product.id]}
                        onChange={() => toggleProduct(product)}
                      />
                    )}
                    <Text as="span" variant="headingSm">${product.price.toFixed(2)}</Text>
                  </InlineStack>
                </Box>
                {idx < sampleProducts.length - 1 && <Divider />}
              </div>
            ))}
        </div>
      </Modal>

    </>
  );
}

// ── Settings Tabs Config ──
const settingsTabs = [
  {id: 'email', label: 'Email notifications', icon: EmailIcon},
  {id: 'automation', label: 'Automation', icon: AutomationIcon},
  {id: 'shipping', label: 'Shipping', icon: DeliveryIcon},
  {id: 'payment-recovery', label: 'Payment recovery', icon: PaymentFilledIcon},
  {id: 'quick-checkout', label: 'Quick checkout link', icon: LinkIcon},
  {id: 'tags', label: 'Tag management', icon: CollectionIcon},
  {id: 'cancellation-flow', label: 'Cancellation flow', icon: XCircleIcon, href: '/cancellation-flow'},
  {id: 'bundles', label: 'Product Bundles', icon: ProductIcon},
  {id: 'subscription-box', label: 'Subscription box', icon: OrderIcon},
  {id: 'post-purchase', label: 'Post-purchase upsell', icon: CartUpIcon},
  {id: 'translation', label: 'Translation', icon: LanguageIcon},
  {id: 'integration', label: 'Integration', icon: AppsIcon},
];

// ── Main Component ──
export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('email');

  const tabContent = {
    'email': <EmailNotificationsTab />,
    'automation': <AutomationTab />,
    'shipping': <ShippingTab />,
    'payment-recovery': <PaymentRecoveryTab />,
    'quick-checkout': <QuickCheckoutLinkTab />,
    'tags': <TagManagementTab />,
    'bundles': <ProductBundlesTab />,
    'subscription-box': <SubscriptionBoxTab />,
    'post-purchase': <PostPurchaseTab />,
    'translation': <TranslationTab />,
    'integration': <IntegrationTab />,
  };

  return (
    <Page
      title="Settings"
    >
      <Layout>
        {/* Left Sidebar Navigation */}
        <Layout.Section variant="oneThird">
          <Card padding="200">
            <ActionList
              actionRole="menuitem"
              items={settingsTabs.map((tab) => ({
                content: tab.label,
                icon: tab.icon,
                onAction: tab.href
                  ? () => { window.location.href = tab.href; }
                  : () => setActiveTab(tab.id),
                active: activeTab === tab.id,
              }))}
            />
          </Card>
        </Layout.Section>

        {/* Main Content Area */}
        <Layout.Section>
          {tabContent[activeTab]}
        </Layout.Section>
      </Layout>
    </Page>
  );
}
