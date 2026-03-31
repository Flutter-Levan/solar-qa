import {useState} from 'react';
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  Text,
  Button,
  TextField,
  RadioButton,
  Checkbox,
  Divider,
  Banner,
  Tooltip,
} from '@shopify/polaris';
import {ExternalIcon, ClipboardIcon, NoteIcon} from '@shopify/polaris-icons';

// ── Toggle Switch (dark style like real app) ──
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

// ── Toggle Item Row ──
function ToggleItem({title, description, checked, onChange}) {
  return (
    <div style={{padding: '16px 0'}}>
      <InlineStack align="space-between" blockAlign="center" wrap={false}>
        <BlockStack gap="100">
          <Text as="span" variant="bodyMd">{title}</Text>
          <Text as="span" variant="bodySm" tone="subdued">{description}</Text>
        </BlockStack>
        <ToggleSwitch checked={checked} onChange={onChange} />
      </InlineStack>
    </div>
  );
}

// ── Main Component ──
export default function CustomerPortalSettings() {
  const [portalVersion, setPortalVersion] = useState('legacy');
  const [navMenuChecked, setNavMenuChecked] = useState(false);
  const [showBanner, setShowBanner] = useState(true);

  const [toggles, setToggles] = useState({
    pause: true,
    resume: true,
    cancel: true,
    editFrequency: false,
    editDelivery: true,
    editShipping: false,
    editPayment: true,
    addNew: true,
    // Product actions
    productSwap: true,
    editQuantity: true,
    changeVariant: true,
    cannotEditUntilMin: false,
    addProducts: true,
    removeProducts: true,
    // Upcoming orders
    orderNow: true,
    skipOrders: true,
    cannotSkipUntilMin: false,
    reschedule: true,
    addRemoveOneTime: true,
    editShippingUpcoming: true,
    storeCredit: false,
    editPaymentUpcoming: true,
  });

  const handleToggle = (key) => {
    setToggles(prev => ({...prev, [key]: !prev[key]}));
  };

  const portalUrl = portalVersion === 'customer-accounts'
    ? 'https://philip-store-selling-v2.myshopify.com/account'
    : 'https://philip-store-selling-v2.myshopify.com/pages/joy-subscription';

  return (
    <Page
      title="Customer portal"
      subtitle="Manage all your customer portal settings"
      secondaryActions={[{content: 'Read guide', icon: NoteIcon}]}
    >
      <Layout>
        {/* Section 1: Portal Version */}
        <Layout.Section variant="oneThird">
          <BlockStack gap="100">
            <Text as="h3" variant="headingSm">Customer portal version</Text>
            <Text as="p" variant="bodySm" tone="subdued">
              Choose the customer portal that matches your Shopify customer account type.
            </Text>
          </BlockStack>
        </Layout.Section>
        <Layout.Section>
          <Card>
            <BlockStack gap="300">
              <Text as="span" variant="bodySm" fontWeight="medium">Version</Text>
              <InlineStack gap="400">
                <RadioButton
                  label="Customer accounts"
                  checked={portalVersion === 'customer-accounts'}
                  onChange={() => setPortalVersion('customer-accounts')}
                />
                <RadioButton
                  label="Legacy"
                  checked={portalVersion === 'legacy'}
                  onChange={() => setPortalVersion('legacy')}
                />
              </InlineStack>

              <InlineStack gap="200" blockAlign="end" wrap={false}>
                <div style={{flex: 1}}>
                  <TextField
                    value={portalUrl}
                    readOnly
                    autoComplete="off"
                  />
                </div>
                <Tooltip content="Open link">
                  <Button icon={ExternalIcon} size="large" />
                </Tooltip>
                <Tooltip content="Copy link">
                  <Button icon={ClipboardIcon} size="large" />
                </Tooltip>
              </InlineStack>

              <Text as="p" variant="bodySm" tone="subdued">
                {portalVersion === 'customer-accounts'
                  ? "Recommended for stores using Shopify's new customer account"
                  : "Recommended for stores using Shopify's legacy customer account"}
              </Text>

              {portalVersion === 'customer-accounts' ? (
                <>
                  <Divider />
                  <BlockStack gap="300">
                    <Text as="p" variant="bodySm">
                      To show the Subscriptions portal page, go to your theme settings and add it to your customer account.
                    </Text>
                    <InlineStack gap="200">
                      <Button icon={ExternalIcon}>Go to theme</Button>
                      <Button variant="plain">Contact us</Button>
                    </InlineStack>
                  </BlockStack>
                </>
              ) : (
                <>
                  {showBanner && (
                    <Banner tone="info" onDismiss={() => setShowBanner(false)}>
                      <p><Button variant="plain">Contact us</Button> if you would like to customize your URL.</p>
                    </Banner>
                  )}
                  <Checkbox
                    label="Add link to the Subscriptions portal page to navigation menus"
                    helpText={<span>Manage your navigation menu items <Button variant="plain" url="#">here</Button></span>}
                    checked={navMenuChecked}
                    onChange={setNavMenuChecked}
                  />
                </>
              )}
            </BlockStack>
          </Card>
        </Layout.Section>

        {/* Section 2: Subscription Actions */}
        <Layout.Section variant="oneThird">
          <Text as="h3" variant="headingSm">Subscription actions</Text>
        </Layout.Section>
        <Layout.Section>
          <Card>
            <BlockStack gap="0">
              <ToggleItem title="Pause subscription" description="When turned off, customers need to contact you to pause their subscriptions." checked={toggles.pause} onChange={() => handleToggle('pause')} />
              <Divider />
              <ToggleItem title="Resume subscription" description="When turned on, customers can resume a paused subscription." checked={toggles.resume} onChange={() => handleToggle('resume')} />
              <Divider />
              <ToggleItem title="Cancel subscription" description="When turned off, customers need to contact you to cancel their subscriptions." checked={toggles.cancel} onChange={() => handleToggle('cancel')} />
              <Divider />
              <ToggleItem title="Edit delivery frequency" description="When turned on, customers can select from existing delivery frequencies for their subscription." checked={toggles.editFrequency} onChange={() => handleToggle('editFrequency')} />
              <Divider />
              <ToggleItem title="Edit delivery method" description="When turned on, customers can update their delivery method for all upcoming orders in the subscription." checked={toggles.editDelivery} onChange={() => handleToggle('editDelivery')} />
              <Divider />
              <ToggleItem title="Edit shipping option" description="When turned on, customers can update their shipping option for all upcoming orders in the subscription." checked={toggles.editShipping} onChange={() => handleToggle('editShipping')} />
              <Divider />
              <ToggleItem title="Edit payment information" description="When turned on, customers can update their payment for all upcoming orders in the subscription." checked={toggles.editPayment} onChange={() => handleToggle('editPayment')} />
              <Divider />
              <ToggleItem title="Add new subscription" description="When turned on, customers can add new subscriptions directly from the customer portal." checked={toggles.addNew} onChange={() => handleToggle('addNew')} />
            </BlockStack>
          </Card>
        </Layout.Section>

        {/* Section 3: Product Actions */}
        <Layout.Section variant="oneThird">
          <Text as="h3" variant="headingSm">Subscription product actions</Text>
        </Layout.Section>
        <Layout.Section>
          <Card>
            <BlockStack gap="0">
              <ToggleItem title="Product swap options" description="When turned on, customers can swap their subscribed products." checked={toggles.productSwap} onChange={() => handleToggle('productSwap')} />
              <Divider />
              <ToggleItem title="Edit quantity of products" description="When turned on, customers can change the quantity of products in their subscription." checked={toggles.editQuantity} onChange={() => handleToggle('editQuantity')} />
              <Divider />
              <ToggleItem title="Change product variant" description="When turned on, customers can change the variant of products in their subscription." checked={toggles.changeVariant} onChange={() => handleToggle('changeVariant')} />
              <Divider />
              <ToggleItem title="Cannot edit until minimum payments" description="When turned on, customers cannot edit subscription products until minimum payments are reached." checked={toggles.cannotEditUntilMin} onChange={() => handleToggle('cannotEditUntilMin')} />
              <Divider />
              <ToggleItem title="Add products" description="When turned on, customers can add products to their subscription." checked={toggles.addProducts} onChange={() => handleToggle('addProducts')} />
              <Divider />
              <ToggleItem title="Remove products" description="When turned on, customers can remove products from their subscription." checked={toggles.removeProducts} onChange={() => handleToggle('removeProducts')} />
            </BlockStack>
          </Card>
        </Layout.Section>

        {/* Section 4: Upcoming Orders */}
        <Layout.Section variant="oneThird">
          <Text as="h3" variant="headingSm">Upcoming orders actions</Text>
        </Layout.Section>
        <Layout.Section>
          <Card>
            <BlockStack gap="0">
              <ToggleItem title="Order now option" description="When turned on, customers can place orders immediately." checked={toggles.orderNow} onChange={() => handleToggle('orderNow')} />
              <Divider />
              <ToggleItem title="Skip upcoming orders" description="When turned on, customers can skip their upcoming payments." checked={toggles.skipOrders} onChange={() => handleToggle('skipOrders')} />
              {toggles.skipOrders && (
                <>
                  <Divider />
                  <ToggleItem title="Cannot skip until minimum payments" description="When turned on, customers cannot skip until minimum payments are reached." checked={toggles.cannotSkipUntilMin} onChange={() => handleToggle('cannotSkipUntilMin')} />
                </>
              )}
              <Divider />
              <ToggleItem title="Reschedule upcoming orders" description="When turned on, customers can reschedule their upcoming payment dates." checked={toggles.reschedule} onChange={() => handleToggle('reschedule')} />
              <Divider />
              <ToggleItem title="Add or remove one-time purchase products" description="When turned on, customers can add or remove one-time purchase products to upcoming orders." checked={toggles.addRemoveOneTime} onChange={() => handleToggle('addRemoveOneTime')} />
              <Divider />
              <ToggleItem title="Edit shipping address" description="When turned on, customers can edit the shipping address for upcoming orders." checked={toggles.editShippingUpcoming} onChange={() => handleToggle('editShippingUpcoming')} />
              {portalVersion === 'customer-accounts' && (
                <>
                  <Divider />
                  <ToggleItem title="Allow store credit" description="When turned on, customers can use store credit for upcoming orders." checked={toggles.storeCredit} onChange={() => handleToggle('storeCredit')} />
                </>
              )}
              <Divider />
              <ToggleItem title="Edit payment information" description="When turned on, customers can update their payment method for upcoming orders." checked={toggles.editPaymentUpcoming} onChange={() => handleToggle('editPaymentUpcoming')} />
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
