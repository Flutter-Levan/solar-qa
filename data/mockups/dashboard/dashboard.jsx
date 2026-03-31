import {useState} from 'react';
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  Text,
  Button,
  Tabs,
  Badge,
  Box,
  Grid,
  Icon,
  ProgressBar,
} from '@shopify/polaris';
import {NoteIcon, ArrowUpIcon, ArrowDownIcon} from '@shopify/polaris-icons';

// ── Stat Card ──
function StatCard({title, value, change, isPositive, subtitle}) {
  return (
    <Card>
      <BlockStack gap="200">
        <Text as="span" variant="bodySm" tone="subdued">{title}</Text>
        <InlineStack gap="200" blockAlign="end">
          <Text as="span" variant="headingLg" fontWeight="semibold">{value}</Text>
          {change !== undefined && (
            <InlineStack gap="100" blockAlign="center">
              <Icon source={isPositive ? ArrowUpIcon : ArrowDownIcon} tone={isPositive ? 'success' : 'critical'} />
              <Text as="span" variant="bodySm" fontWeight="semibold" tone={isPositive ? 'success' : 'critical'}>
                {Math.abs(change)}%
              </Text>
            </InlineStack>
          )}
        </InlineStack>
        {subtitle && <Text as="span" variant="bodySm" tone="subdued">{subtitle}</Text>}
      </BlockStack>
    </Card>
  );
}

// ── Quick Start Task Item ──
function QuickStartTask({title, description, icon, completed, action}) {
  return (
    <Box borderColor="border" borderBlockEndWidth="025" padding="400">
      <InlineStack align="space-between" blockAlign="center" wrap={false}>
        <InlineStack gap="300" blockAlign="start">
          <div style={{fontSize: '24px', display: 'flex', alignItems: 'center'}}>{icon}</div>
          <BlockStack gap="100">
            <Text as="span" variant="bodyMd" fontWeight="semibold">{title}</Text>
            <Text as="span" variant="bodySm" tone="subdued">{description}</Text>
          </BlockStack>
        </InlineStack>
        <Button primary={!completed}>{action}</Button>
      </InlineStack>
    </Box>
  );
}

// ── Main Component ──
export default function Dashboard() {
  const [selectedTab, setSelectedTab] = useState(0);

  const tabs = [
    {id: 'overview', content: 'Overview'},
    {id: 'this-month', content: 'This month'},
    {id: 'all-time', content: 'All time'},
  ];

  return (
    <Page
      title="Dashboard"
      subtitle="Welcome back! Here's your subscription overview."
      secondaryActions={[{content: 'Read guide', icon: NoteIcon}]}
    >
      <Layout>
        {/* Active Banner */}
        <Layout.Section>
          <Card>
            <BlockStack gap="200">
              <InlineStack align="space-between" blockAlign="center">
                <BlockStack gap="100">
                  <Text as="h3" variant="headingMd">🎉 You're all set!</Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Your subscription app is active and ready to accept orders.
                  </Text>
                </BlockStack>
                <Button>View widget</Button>
              </InlineStack>
            </BlockStack>
          </Card>
        </Layout.Section>

        {/* Stats Section */}
        <Layout.Section>
          <Tabs tabs={tabs} selected={selectedTab} onSelect={setSelectedTab}>
            <div style={{marginTop: '16px'}}>
              <BlockStack gap="400">
                <Layout>
                  <Layout.Section variant="oneThird">
                    <StatCard
                      title="Total Revenue"
                      value="$12,459.80"
                      change={24}
                      isPositive={true}
                      subtitle="vs previous period"
                    />
                  </Layout.Section>
                  <Layout.Section variant="oneThird">
                    <StatCard
                      title="Active Subscriptions"
                      value="1,248"
                      change={18}
                      isPositive={true}
                      subtitle="vs previous period"
                    />
                  </Layout.Section>
                  <Layout.Section variant="oneThird">
                    <StatCard
                      title="Churn Rate"
                      value="3.2%"
                      change={2}
                      isPositive={false}
                      subtitle="vs previous period"
                    />
                  </Layout.Section>
                </Layout>

                <Layout>
                  <Layout.Section variant="oneThird">
                    <StatCard
                      title="Total Orders"
                      value="856"
                      change={12}
                      isPositive={true}
                    />
                  </Layout.Section>
                  <Layout.Section variant="oneThird">
                    <StatCard
                      title="One-time Purchases"
                      value="342"
                      change={8}
                      isPositive={true}
                    />
                  </Layout.Section>
                  <Layout.Section variant="oneThird">
                    <StatCard
                      title="Avg Order Value"
                      value="$45.60"
                      change={5}
                      isPositive={true}
                    />
                  </Layout.Section>
                </Layout>
              </BlockStack>
            </div>
          </Tabs>
        </Layout.Section>

        {/* Quick Start Guide */}
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <InlineStack align="space-between" blockAlign="center">
                <BlockStack gap="100">
                  <Text as="h2" variant="headingMd">Business Guide</Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Complete these tasks to unlock the full power of Joy Subscriptions
                  </Text>
                </BlockStack>
                <Badge>3 of 8 completed</Badge>
              </InlineStack>

              <Box paddingBlockStart="200">
                <ProgressBar progress={37.5} />
              </Box>

              <BlockStack gap="0">
                <QuickStartTask
                  title="Create a subscription plan"
                  description="Set up your first subscription plan to start accepting orders"
                  icon="📋"
                  completed={true}
                  action="Completed"
                />
                <QuickStartTask
                  title="Customize widget"
                  description="Match your brand colors and make the widget yours"
                  icon="🎨"
                  completed={true}
                  action="Completed"
                />
                <QuickStartTask
                  title="Set up email notifications"
                  description="Keep your customers informed about their subscriptions"
                  icon="📧"
                  completed={true}
                  action="Completed"
                />
                <QuickStartTask
                  title="Enable payment recovery"
                  description="Automatically recover failed payments"
                  icon="💳"
                  completed={false}
                  action="Set up"
                />
                <QuickStartTask
                  title="Configure shipping"
                  description="Set up shipping profiles for your subscriptions"
                  icon="📦"
                  completed={false}
                  action="Configure"
                />
              </BlockStack>
            </BlockStack>
          </Card>
        </Layout.Section>

        {/* Help & Support */}
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">Need help?</Text>
              <InlineStack gap="200">
                <Button url="#">View documentation</Button>
                <Button url="#">Contact support</Button>
                <Button url="#">Watch tutorials</Button>
              </InlineStack>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
