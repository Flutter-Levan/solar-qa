/**
 * MOCKUP: Post-Purchase Storefront Page
 * What customer sees after checkout, before Thank You page
 *
 * Layout: giữ nguyên từ bản gốc (Polaris structure)
 * Components: simulate Shopify Post-Purchase Extension API
 * Reference: product/SKILLS/create-mockup/SHOPIFY-POST-PURCHASE-COMPONENTS.md
 */
import {useState} from 'react';
import {
  BlockStack,
  InlineStack,
  Box,
  Text,
  Divider,
  Select,
  Checkbox,
  Icon,
} from '@shopify/polaris';
import {CheckCircleIcon} from '@shopify/polaris-icons';

// ── Main Post-Purchase Storefront ──
export default function PostPurchaseStorefront() {
  const [purchaseType, setPurchaseType] = useState('subscribe');
  const [frequency, setFrequency] = useState('1-month');
  const [variant, setVariant] = useState('variant-1');
  const [agreedToTerms, setAgreedToTerms] = useState(true);

  const productTitle = 'Colombian Single Origin Coffee';
  const productPrice = 28.00;
  const discountPercent = 10;
  const discountedPrice = (productPrice * (1 - discountPercent / 100)).toFixed(2);
  const currency = 'USD';

  return (
    <div style={{maxWidth: '960px', margin: '0 auto', fontFamily: '-apple-system, BlinkMacSystemFont, San Francisco, Segoe UI, Roboto, Helvetica Neue, sans-serif'}}>

      {/* ═══ Section 1: Order Confirmation Header ═══ */}
      <div style={{padding: '24px 0', borderBottom: '1px solid #e1e3e5'}}>
        <InlineStack gap="300" blockAlign="center">
          <div style={{color: '#1773b0'}}>
            <Icon source={CheckCircleIcon} />
          </div>
          <BlockStack gap="050">
            <Text as="h2" variant="headingMd" fontWeight="bold">Joy Coffee Store</Text>
            <Text as="p" variant="bodySm" tone="subdued">Confirmation #JOY-1234</Text>
            <Text as="p" variant="bodyMd" fontWeight="semibold">You've paid for your order.</Text>
            <Text as="p" variant="bodySm">
              <span style={{color: '#1773b0', cursor: 'pointer'}}>View order confirmation ›</span>
            </Text>
          </BlockStack>
        </InlineStack>
      </div>

      {/* ═══ Section 2: Offer Headline ═══ */}
      <div style={{padding: '32px 0 24px'}}>
        <BlockStack gap="400">
          <Text as="h1" variant="headingLg" alignment="center">
            Add {productTitle} to your order and save up to {discountPercent}% 🎉
          </Text>
        </BlockStack>
      </div>

      {/* ═══ Section 3: Product Card ═══ */}
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', padding: '0 0 32px'}}>

        {/* Left: Product Image */}
        <div>
          <img
            src="https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=400&fit=crop"
            alt={productTitle}
            style={{width: '100%', borderRadius: '12px', display: 'block'}}
          />
        </div>

        {/* Right: Product Details */}
        <BlockStack gap="400">
          <Text as="h2" variant="headingXl">{productTitle}</Text>
          <Text as="p" variant="headingMd">{currency} ${productPrice.toFixed(2)}</Text>

          <Text as="p" variant="bodyMd">
            Don't miss out on this offer for {productTitle}...it expires after you leave this page!
          </Text>

          {/* Purchase Options */}
          <div style={{border: '1px solid #e1e3e5', borderRadius: '12px', overflow: 'hidden'}}>
            {/* One-time purchase row */}
            <div
              onClick={() => setPurchaseType('one-time')}
              style={{padding: '16px', cursor: 'pointer', background: '#fff'}}
            >
              <InlineStack align="space-between" blockAlign="center">
                <BlockStack gap="050">
                  <Text as="span" variant="bodyMd" fontWeight="semibold">One-time purchase</Text>
                  <Text as="span" variant="bodyMd">${productPrice.toFixed(2)}</Text>
                </BlockStack>
                <div style={{
                  width: '18px', height: '18px', borderRadius: '50%',
                  border: purchaseType === 'one-time' ? '5px solid #1a1a1a' : '2px solid #c9cccf',
                  boxSizing: 'border-box',
                  flexShrink: 0,
                }} />
              </InlineStack>
            </div>

            <div style={{borderTop: '1px solid #e1e3e5'}} />

            {/* Subscribe & save row */}
            <div
              onClick={() => setPurchaseType('subscribe')}
              style={{padding: '16px', cursor: 'pointer', background: '#fff'}}
            >
              <InlineStack align="space-between" blockAlign="center">
                <BlockStack gap="100">
                  <InlineStack gap="200" blockAlign="center">
                    <Text as="span" variant="bodyMd" fontWeight="semibold">Subscribe and save</Text>
                    <div style={{background: '#ffeae9', borderRadius: '4px', padding: '2px 8px'}}>
                      <span style={{fontSize: '12px', fontWeight: 600, color: '#e51c00'}}>Save {discountPercent}%</span>
                    </div>
                  </InlineStack>
                  <InlineStack gap="100" blockAlign="center">
                    <Text as="span" variant="bodyMd" fontWeight="bold">${discountedPrice}</Text>
                    <span style={{fontSize: '14px', color: '#8c9196', textDecoration: 'line-through'}}>${productPrice.toFixed(2)}</span>
                  </InlineStack>
                </BlockStack>
                <div style={{
                  width: '18px', height: '18px', borderRadius: '50%',
                  border: purchaseType === 'subscribe' ? '5px solid #1a1a1a' : '2px solid #c9cccf',
                  boxSizing: 'border-box',
                  flexShrink: 0,
                }} />
              </InlineStack>
            </div>

            {/* Delivery frequency */}
            {purchaseType === 'subscribe' && (
              <>
                <div style={{borderTop: '1px solid #e1e3e5'}} />
                <div style={{padding: '16px'}}>
                  <BlockStack gap="200">
                    <Text as="p" variant="bodyMd">Delivery frequency</Text>
                    <Select
                      label=""
                      labelHidden
                      options={[
                        {label: 'Every 1 month', value: '1-month'},
                        {label: 'Every 2 months', value: '2-month'},
                        {label: 'Every 3 months', value: '3-month'},
                      ]}
                      value={frequency}
                      onChange={setFrequency}
                    />
                  </BlockStack>
                </div>
              </>
            )}
          </div>

          {purchaseType === 'subscribe' && (
            <Text as="p" variant="bodySm" tone="subdued">
              No obligation, modify or cancel your subscription anytime.
            </Text>
          )}

          {/* Variant Selector */}
          <Select
            label="Options"
            options={[
              {label: 'Variant 1 — 250g', value: 'variant-1'},
              {label: 'Variant 2 — 500g', value: 'variant-2'},
              {label: 'Variant 3 — 1kg', value: 'variant-3'},
            ]}
            value={variant}
            onChange={setVariant}
          />

          {/* ═══ Section 4: Pricing Breakdown ═══ */}
          <BlockStack gap="200">
            <Divider />
            <InlineStack align="space-between">
              <Text as="span" variant="bodyMd">Subtotal</Text>
              <Text as="span" variant="bodyMd">{currency} ${purchaseType === 'subscribe' ? discountedPrice : productPrice.toFixed(2)}</Text>
            </InlineStack>
            <InlineStack align="space-between">
              <Text as="span" variant="bodyMd">Shipping</Text>
              <Text as="span" variant="bodyMd">Free</Text>
            </InlineStack>
            <InlineStack align="space-between">
              <Text as="span" variant="bodyMd">Estimated taxes</Text>
              <Text as="span" variant="bodyMd">Free</Text>
            </InlineStack>
            <Divider />
            <InlineStack align="space-between">
              <Text as="span" variant="bodyMd" fontWeight="bold">Total</Text>
              <Text as="span" variant="bodyMd" fontWeight="bold">{currency} ${purchaseType === 'subscribe' ? discountedPrice : productPrice.toFixed(2)}</Text>
            </InlineStack>
            {purchaseType === 'subscribe' && (
              <>
                <InlineStack align="space-between">
                  <Text as="span" variant="bodySm" tone="subdued">Recurring subtotal</Text>
                  <Text as="span" variant="bodySm" tone="subdued">
                    {currency} ${discountedPrice} every {frequency === '1-month' ? '1 month' : frequency === '2-month' ? '2 months' : '3 months'}
                  </Text>
                </InlineStack>
                <Text as="p" variant="bodySm" tone="subdued">
                  Doesn't include shipping, tax, or duties
                </Text>
              </>
            )}
          </BlockStack>

          {/* ═══ Section 5: Subscription Agreement ═══ */}
          {purchaseType === 'subscribe' && (
            <Checkbox
              label="One or more items in your cart is a deferred or subscription purchase. By continuing with your payment, you agree that your payment method will automatically be charged at the price and frequency listed on this page until it ends or you cancel. All cancellations are subject to the cancellation policy."
              checked={agreedToTerms}
              onChange={setAgreedToTerms}
            />
          )}

          {/* ═══ Section 6: CTA Buttons ═══ */}
          <BlockStack gap="300">
            <div
              style={{
                background: '#1773b0',
                borderRadius: '8px',
                padding: '14px 24px',
                textAlign: 'center',
                cursor: agreedToTerms || purchaseType !== 'subscribe' ? 'pointer' : 'default',
                opacity: agreedToTerms || purchaseType !== 'subscribe' ? 1 : 0.5,
              }}
            >
              <Text as="p" variant="bodyMd" fontWeight="bold" alignment="center">
                <span style={{color: '#fff'}}>
                  {purchaseType === 'subscribe'
                    ? `Subscribe & save for ${currency} $${discountedPrice}`
                    : `Add to order for ${currency} $${productPrice.toFixed(2)}`
                  }
                </span>
              </Text>
            </div>

            <div
              style={{
                border: '1px solid #1773b0',
                borderRadius: '8px',
                padding: '14px 24px',
                textAlign: 'center',
                cursor: 'pointer',
              }}
            >
              <Text as="p" variant="bodyMd" fontWeight="medium" alignment="center">
                <span style={{color: '#1773b0'}}>Decline this exclusive offer</span>
              </Text>
            </div>
          </BlockStack>
        </BlockStack>
      </div>
    </div>
  );
}
