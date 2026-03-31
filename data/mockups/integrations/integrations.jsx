import {useState} from 'react';
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  Text,
  Button,
  Badge,
  Box,
  Icon,
  Divider,
} from '@shopify/polaris';
import {ExternalIcon, NoteIcon, CheckIcon} from '@shopify/polaris-icons';

// ── Integration Card ──
function IntegrationCard({name, description, icon, connected, features, action}) {
  return (
    <Card>
      <BlockStack gap="300">
        <InlineStack align="space-between" blockAlign="start" wrap={false}>
          <InlineStack gap="300" blockAlign="start">
            <div style={{
              fontSize: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '56px',
              height: '56px',
              backgroundColor: '#f5f5f5',
              borderRadius: '8px',
            }}>
              {icon}
            </div>
            <BlockStack gap="100">
              <InlineStack gap="200" blockAlign="center">
                <Text as="h3" variant="headingMd">{name}</Text>
                {connected && <Badge tone="success"><Icon source={CheckIcon} /> Connected</Badge>}
              </InlineStack>
              <Text as="p" variant="bodySm" tone="subdued">{description}</Text>
            </BlockStack>
          </InlineStack>
          <Button
            primary={!connected}
            onClick={() => console.log(`${name} integration ${connected ? 'disconnect' : 'connect'}`)}
          >
            {connected ? 'Disconnect' : 'Connect'}
          </Button>
        </InlineStack>

        {features.length > 0 && (
          <>
            <Divider />
            <BlockStack gap="200">
              <Text as="span" variant="bodySm" fontWeight="semibold">Features:</Text>
              {features.map((feature, i) => (
                <InlineStack key={i} gap="200" blockAlign="start">
                  <Icon source={CheckIcon} tone="success" />
                  <Text as="span" variant="bodySm">{feature}</Text>
                </InlineStack>
              ))}
            </BlockStack>
          </>
        )}
      </BlockStack>
    </Card>
  );
}

// ── Category Section ──
function IntegrationCategory({title, subtitle, integrations}) {
  return (
    <Layout.Section>
      <BlockStack gap="400">
        <BlockStack gap="100">
          <Text as="h2" variant="headingLg">{title}</Text>
          <Text as="p" variant="bodySm" tone="subdued">{subtitle}</Text>
        </BlockStack>

        <BlockStack gap="300">
          {integrations.map((integration, i) => (
            <IntegrationCard key={i} {...integration} />
          ))}
        </BlockStack>
      </BlockStack>
    </Layout.Section>
  );
}

// ── Main Component ──
export default function Integrations() {
  const ecommerceIntegrations = [
    {
      name: 'Shopify Flow',
      description: 'Automate workflows with Shopify Flow triggers and actions for subscriptions',
      icon: '⚡',
      connected: true,
      features: [
        'Trigger actions on subscription events',
        'Create automated workflows',
        'Send customer notifications',
      ],
    },
    {
      name: 'Shopify POS',
      description: 'Accept subscription orders directly in your physical store',
      icon: '💳',
      connected: false,
      features: [
        'In-store subscription sales',
        'Sync inventory with subscriptions',
        'Receipt printing',
      ],
    },
  ];

  const emailMarketingIntegrations = [
    {
      name: 'Klaviyo',
      description: 'Sync subscriber data and send targeted email campaigns',
      icon: '📧',
      connected: true,
      features: [
        'Sync subscriber lists',
        'Track subscription events',
        'Automated email campaigns',
        'Segmentation based on behavior',
      ],
    },
    {
      name: 'Postmark',
      description: 'Send transactional emails with high deliverability',
      icon: '✉️',
      connected: false,
      features: [
        'Transactional email delivery',
        'Templates support',
        'Bounce management',
      ],
    },
  ];

  const supportIntegrations = [
    {
      name: 'Gorgias',
      description: 'View subscription details directly in your support tickets',
      icon: '🎧',
      connected: false,
      features: [
        'Subscription info in tickets',
        'Quick order lookup',
        'Customer history',
      ],
    },
    {
      name: 'Zendesk',
      description: 'Integrate subscription management with your help desk',
      icon: '🛠️',
      connected: false,
      features: [
        'Customer context',
        'Ticket enrichment',
        'Knowledge base integration',
      ],
    },
  ];

  const shippingIntegrations = [
    {
      name: 'Shipandco',
      description: 'Automate shipping and tracking for subscription orders',
      icon: '📦',
      connected: true,
      features: [
        'Auto label generation',
        'Carrier rate comparison',
        'Tracking updates',
        'Multi-carrier support',
      ],
    },
  ];

  return (
    <Page
      title="Integrations"
      subtitle="Connect with your favorite tools to enhance Joy Subscriptions"
      secondaryActions={[{content: 'Read guide', icon: NoteIcon}]}
    >
      <Layout>
        <IntegrationCategory
          title="E-commerce"
          subtitle="Connect with Shopify and other commerce platforms"
          integrations={ecommerceIntegrations}
        />

        <IntegrationCategory
          title="Email & Marketing"
          subtitle="Sync data and automate campaigns with email platforms"
          integrations={emailMarketingIntegrations}
        />

        <IntegrationCategory
          title="Customer Support"
          subtitle="Streamline customer service with integrated tools"
          integrations={supportIntegrations}
        />

        <IntegrationCategory
          title="Shipping & Fulfillment"
          subtitle="Automate order fulfillment and shipping"
          integrations={shippingIntegrations}
        />

        <Layout.Section>
          <Card>
            <BlockStack gap="200">
              <Text as="p" variant="bodyMd">
                Can't find the integration you need?
              </Text>
              <Button url="#" icon={ExternalIcon}>
                Request an integration
              </Button>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
