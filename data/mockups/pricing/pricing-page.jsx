import {useState} from 'react';
import {
  Page,
  Card,
  BlockStack,
  InlineStack,
  InlineGrid,
  Text,
  Button,
  Badge,
  Icon,
  Layout,
  Box,
  Collapsible,
  TextField,
} from '@shopify/polaris';
import {PaymentIcon, CheckIcon, NoteIcon} from '@shopify/polaris-icons';

// ── Plan Usage Card ──
function PlanUsageCard() {
  return (
    <Card>
      <BlockStack gap="300">
        <BlockStack gap="100">
          <Text as="h2" variant="headingMd">Current plan: Free</Text>
          <Text as="p" variant="bodySm" tone="subdued">
            You're on the Free plan. Upgrade to unlock advanced features.
          </Text>
        </BlockStack>
        <InlineStack gap="200">
          <Button variant="primary">Upgrade to Starter</Button>
          <Button>View all plans</Button>
        </InlineStack>
      </BlockStack>
    </Card>
  );
}

// ── Plan Card ──
function PlanCard({name, price, fee, mrrLimit, features, isCurrent, isBestValue, buttonText, includedFrom}) {
  return (
    <Card>
      <BlockStack gap="400">
        <BlockStack gap="200">
          <InlineStack gap="200" blockAlign="center">
            <Text as="h3" variant="headingMd">{name}</Text>
            {isBestValue && <Badge tone="info">Best value</Badge>}
          </InlineStack>

          <InlineStack gap="100" blockAlign="end">
            <Text as="span" variant="headingXl" fontWeight="bold">
              {price === 0 ? 'Free' : `$${price}`}
            </Text>
            {price > 0 && <Text as="span" variant="bodySm" tone="subdued">/month</Text>}
          </InlineStack>

          <Text as="p" variant="bodySm" tone="subdued">
            +{fee}% transaction fee{fee === 0 ? '*' : ''}
          </Text>
          <Text as="p" variant="bodySm" tone="subdued">
            {mrrLimit}
          </Text>
        </BlockStack>

        <Button
          fullWidth
          variant={isCurrent ? undefined : 'primary'}
          disabled={isCurrent}
        >
          {isCurrent ? 'Current plan' : buttonText}
        </Button>

        <div style={{borderTop: '1px solid #ebebeb', paddingTop: '16px'}}>
          <BlockStack gap="200">
            {includedFrom && (
              <Text as="p" variant="bodySm" fontWeight="semibold">
                All in {includedFrom}, plus:
              </Text>
            )}
            {features.map((feature, i) => (
              <InlineStack key={i} gap="200" blockAlign="start" wrap={false}>
                <div style={{flexShrink: 0, marginTop: '2px'}}>
                  <Icon source={CheckIcon} tone="success" />
                </div>
                <Text as="span" variant="bodySm">{feature}</Text>
              </InlineStack>
            ))}
          </BlockStack>
        </div>
      </BlockStack>
    </Card>
  );
}

// ── Pricing Table ──
function PricingTable() {
  return (
    <BlockStack gap="400">
      <Text as="h2" variant="headingLg">Plans & Pricing</Text>
      <InlineGrid columns={{lg: 3, md: 2, xs: 1}} gap="400">
        <PlanCard
          name="Free"
          price={0}
          fee={0}
          mrrLimit="Max $1,000 lifetime revenue"
          isCurrent={true}
          buttonText="Current plan"
          features={[
            'Auto-fit theme widget',
            'Full subscription management',
            'Customer portal (basic)',
            'Basic email notifications',
          ]}
        />
        <PlanCard
          name="Starter"
          price={29}
          fee={1.5}
          mrrLimit="Max $2,000 MRR"
          isBestValue={true}
          buttonText="Select plan"
          includedFrom="Free"
          features={[
            'Widget design customization',
            'Two-language translations',
            'Quick checkout link',
            'Product bundles',
            'Recovery payments (Dunning)',
            'Tag management',
          ]}
        />
        <PlanCard
          name="Advanced"
          price={99}
          fee={1}
          mrrLimit="Unlimited MRR"
          buttonText="Contact us"
          includedFrom="Starter"
          features={[
            'Full customization',
            'Priority feature requests',
            'APIs & Webhooks',
            'Advanced analytics',
            'Store credit',
            'Subscription box',
            'Unlimited translations',
          ]}
        />
      </InlineGrid>

      <Text as="p" variant="bodySm" tone="subdued">
        *0% transaction fee for your first 6 months, or until your store reaches $1,000,000 in subscription revenue.
      </Text>
    </BlockStack>
  );
}

// ── Billing Calculator ──
function BillingCalculator() {
  const [orders, setOrders] = useState('100');
  const [aov, setAov] = useState('50');

  const ordersNum = parseInt(orders) || 0;
  const aovNum = parseFloat(aov) || 0;
  const totalRevenue = ordersNum * aovNum;
  const transactionFee = totalRevenue * 0.015;
  const monthlyFee = 29;
  const totalJoyFee = monthlyFee + transactionFee;
  const netRevenue = totalRevenue - totalJoyFee;

  return (
    <Card>
      <BlockStack gap="400">
        <BlockStack gap="100">
          <Text as="h2" variant="headingMd">Billing calculator</Text>
          <Text as="p" variant="bodySm" tone="subdued">
            Estimate your monthly costs based on your subscription volume.
          </Text>
        </BlockStack>

        <InlineStack gap="400">
          <div style={{flex: 1}}>
            <TextField
              label="Orders per month"
              type="number"
              value={orders}
              onChange={setOrders}
              autoComplete="off"
            />
          </div>
          <div style={{flex: 1}}>
            <TextField
              label="Average order value ($)"
              type="number"
              value={aov}
              onChange={setAov}
              autoComplete="off"
            />
          </div>
        </InlineStack>

        <div style={{borderTop: '1px solid #ebebeb', paddingTop: '16px'}}>
          <BlockStack gap="200">
            <InlineStack align="space-between">
              <Text as="span" variant="bodySm" tone="subdued">Total subscription revenue</Text>
              <Text as="span" variant="bodyMd" fontWeight="semibold">${totalRevenue.toLocaleString()}</Text>
            </InlineStack>
            <InlineStack align="space-between">
              <Text as="span" variant="bodySm" tone="subdued">Monthly fee (Starter)</Text>
              <Text as="span" variant="bodyMd">${monthlyFee}</Text>
            </InlineStack>
            <InlineStack align="space-between">
              <Text as="span" variant="bodySm" tone="subdued">Transaction fee (1.5%)</Text>
              <Text as="span" variant="bodyMd">${transactionFee.toFixed(2)}</Text>
            </InlineStack>
            <InlineStack align="space-between" blockAlign="center">
              <Text as="span" variant="bodySm" fontWeight="semibold">Total Joy fee</Text>
              <Text as="span" variant="bodyMd" fontWeight="semibold">${totalJoyFee.toFixed(2)}</Text>
            </InlineStack>
            <InlineStack align="space-between" blockAlign="center">
              <Text as="span" variant="bodyMd" fontWeight="semibold">Estimated net revenue</Text>
              <Text as="span" variant="headingSm" fontWeight="bold" tone="success">${netRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</Text>
            </InlineStack>
          </BlockStack>
        </div>
      </BlockStack>
    </Card>
  );
}

// ── Trusted By Section ──
function TrustedBy() {
  const reviews = [
    {
      name: 'CoffeeBox Co.',
      store: 'coffeebox.myshopify.com',
      rating: 5,
      quote: 'Joy Subscriptions made it incredibly easy to set up our monthly coffee subscription. Highly recommend!',
    },
    {
      name: 'PureVita Supplements',
      store: 'purevita.myshopify.com',
      rating: 5,
      quote: 'Switched from Recharge and saved 60% on fees. The migration tool made it seamless.',
    },
    {
      name: 'FreshPet Supplies',
      store: 'freshpet.myshopify.com',
      rating: 5,
      quote: 'The customer portal is fantastic. Our subscribers love it.',
    },
  ];

  return (
    <BlockStack gap="400">
      <BlockStack gap="100">
        <Text as="h2" variant="headingLg">Trusted by 5,000+ Shopify merchants</Text>
        <Text as="p" variant="bodySm" tone="subdued">
          Join thousands of successful stores using Joy Subscriptions.
        </Text>
      </BlockStack>
      <InlineGrid columns={{lg: 3, md: 2, xs: 1}} gap="400">
        {reviews.map((review, i) => (
          <Card key={i}>
            <BlockStack gap="200">
              <Text as="span" variant="bodyMd" fontWeight="semibold">{review.name}</Text>
              <Text as="span" variant="bodySm" tone="subdued">{review.store}</Text>
              <Text as="span" variant="bodySm">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</Text>
              <Text as="p" variant="bodySm">"{review.quote}"</Text>
            </BlockStack>
          </Card>
        ))}
      </InlineGrid>
    </BlockStack>
  );
}

// ── Pricing FAQs ──
function PricingFaqs() {
  const [expanded, setExpanded] = useState(null);

  const faqs = [
    {q: 'Can I switch plans at any time?', a: 'Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.'},
    {q: 'What happens when my free trial ends?', a: 'You\'ll be charged the monthly subscription fee. You can cancel before the trial ends to avoid charges.'},
    {q: 'What is the transaction fee?', a: 'The transaction fee is a percentage of each subscription order processed through Joy Subscriptions.'},
    {q: 'Do you offer annual billing?', a: 'Currently, Joy Subscriptions is billed monthly through Shopify. Contact us for custom billing arrangements.'},
  ];

  return (
    <Card>
      <BlockStack gap="400">
        <Text as="h2" variant="headingMd">Frequently asked questions</Text>
        {faqs.map((faq, i) => (
          <div key={i}>
            <button
              onClick={() => setExpanded(expanded === i ? null : i)}
              style={{
                width: '100%',
                padding: '12px 0',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                borderBottom: i < faqs.length - 1 ? '1px solid #ebebeb' : 'none',
              }}
            >
              <InlineStack align="space-between" blockAlign="center">
                <Text as="span" variant="bodyMd" fontWeight="semibold">{faq.q}</Text>
                <Text as="span" variant="bodyMd">{expanded === i ? '−' : '+'}</Text>
              </InlineStack>
            </button>
            {expanded === i && (
              <Box paddingBlockStart="200">
                <Text as="p" variant="bodySm" tone="subdued">{faq.a}</Text>
              </Box>
            )}
          </div>
        ))}
      </BlockStack>
    </Card>
  );
}

// ── Main Component ──
export default function PricingPage() {
  return (
    <Page
      title="Pricing"
      secondaryActions={[
        {
          content: 'Billing history',
          icon: PaymentIcon,
          onAction: () => alert('Open billing history modal'),
        },
        {content: 'Read guide', icon: NoteIcon},
      ]}
    >
      <Layout>
        <Layout.Section>
          <PlanUsageCard />
        </Layout.Section>

        <Layout.Section>
          <PricingTable />
        </Layout.Section>

        <Layout.Section>
          <BillingCalculator />
        </Layout.Section>

        <Layout.Section>
          <TrustedBy />
        </Layout.Section>

        <Layout.Section>
          <PricingFaqs />
        </Layout.Section>
      </Layout>
    </Page>
  );
}
