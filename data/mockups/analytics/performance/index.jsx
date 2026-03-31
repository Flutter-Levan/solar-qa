import React, {useState, useCallback} from 'react';
import {useHistory} from 'react-router-dom';
import {
  Page,
  Card,
  BlockStack,
  InlineStack,
  Text,
  Tabs,
  Button,
  Icon,
  Popover,
  ActionList,
} from '@shopify/polaris';
import {RefreshIcon, NoteIcon, ChevronDownIcon, CalendarIcon} from '@shopify/polaris-icons';
import {BarChart} from '@shopify/polaris-viz';
import {FormulaTooltip, TrendIndicator} from '../shared';
import {RevenueTab} from './revenue';
import {OrdersTab} from './orders';
import {SubscriptionsTab} from './subscriptions';

// ── Overview Cards (always visible) ──
function OverviewCards() {
  return (
    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px'}}>
      <Card>
        <BlockStack gap="300">
          <FormulaTooltip
            title="Total revenue"
            description="Total revenue from all orders during the reporting period. Revenue excludes shipping and tax."
            formula={[{text: 'Revenue = Order total - Discount - Shipping - Tax'}]}
          >
            <Text as="span" fontWeight="medium" tone="subdued">Total revenue</Text>
          </FormulaTooltip>
          <InlineStack gap="200" blockAlign="end">
            <Text as="span" variant="headingXl" fontWeight="bold">$45k</Text>
            <TrendIndicator change={23} />
          </InlineStack>
          <div style={{display: 'flex', height: 91, overflow: 'hidden', gap: 3}}>
            <div style={{width: '46.6%', background: 'linear-gradient(90deg, #48B2ED, #258ED0)'}} />
            <div style={{width: '53.4%', background: 'linear-gradient(90deg, #8F71EF, #6A42E9)'}} />
          </div>
          <BlockStack gap="100">
            <InlineStack align="space-between">
              <InlineStack gap="200" blockAlign="center">
                <div style={{width: 10, height: 10, borderRadius: 2, backgroundColor: '#4299e1'}} />
                <Text as="span" variant="bodySm">Subscription revenue</Text>
              </InlineStack>
              <Text as="span" variant="bodySm" fontWeight="semibold">$21k (46.6%)</Text>
            </InlineStack>
            <InlineStack align="space-between">
              <InlineStack gap="200" blockAlign="center">
                <div style={{width: 10, height: 10, borderRadius: 2, backgroundColor: '#9f7aea'}} />
                <Text as="span" variant="bodySm">Non-subscription revenue</Text>
              </InlineStack>
              <Text as="span" variant="bodySm" fontWeight="semibold">$24k (53.4%)</Text>
            </InlineStack>
          </BlockStack>
        </BlockStack>
      </Card>

      <Card>
        <BlockStack gap="300">
          <FormulaTooltip
            title="Total orders"
            description="Total number of orders placed during the reporting period."
          >
            <Text as="span" fontWeight="medium" tone="subdued">Total orders</Text>
          </FormulaTooltip>
          <InlineStack gap="200" blockAlign="end">
            <Text as="span" variant="headingXl" fontWeight="bold">300</Text>
            <TrendIndicator change={23} />
          </InlineStack>
          <div style={{display: 'flex', height: 91, overflow: 'hidden', gap: 3}}>
            <div style={{width: '51.7%', background: 'linear-gradient(90deg, #48B2ED, #258ED0)'}} />
            <div style={{width: '48.3%', background: 'linear-gradient(90deg, #8F71EF, #6A42E9)'}} />
          </div>
          <BlockStack gap="100">
            <InlineStack align="space-between">
              <InlineStack gap="200" blockAlign="center">
                <div style={{width: 10, height: 10, borderRadius: 2, background: 'linear-gradient(135deg, #48B2ED, #258ED0)'}} />
                <Text as="span" variant="bodySm">Subscription orders</Text>
              </InlineStack>
              <Text as="span" variant="bodySm" fontWeight="semibold">155 (51.7%)</Text>
            </InlineStack>
            <InlineStack align="space-between">
              <InlineStack gap="200" blockAlign="center">
                <div style={{width: 10, height: 10, borderRadius: 2, background: 'linear-gradient(135deg, #8F71EF, #6A42E9)'}} />
                <Text as="span" variant="bodySm">Non-subscription orders</Text>
              </InlineStack>
              <Text as="span" variant="bodySm" fontWeight="semibold">145 (48.3%)</Text>
            </InlineStack>
          </BlockStack>
        </BlockStack>
      </Card>

      <Card>
        <BlockStack gap="300">
          <FormulaTooltip
            title="Average order value (AOV)"
            description="Average revenue per order. Excludes shipping and tax."
            formula={[{text: 'AOV = Total Revenue ÷ Total Orders'}]}
          >
            <Text as="span" fontWeight="medium" tone="subdued">Average order value</Text>
          </FormulaTooltip>
          <div style={{height: 220, margin: '0 8px'}}>
            <BarChart
              data={[
                {
                  name: 'AOV',
                  data: [
                    {key: 'Total orders', value: 150},
                    {key: 'Subscription', value: 135.5},
                    {key: 'Non-subscription', value: 165.5},
                  ],
                },
              ]}
              direction="horizontal"
              showLegend={false}
              xAxisOptions={{labelFormatter: (v) => `$${v}`}}
            />
          </div>
        </BlockStack>
      </Card>
    </div>
  );
}

// ── Main Component ──
export default function PerformanceAnalytics() {
  const history = useHistory();
  const [selectedTab, setSelectedTab] = useState(0); // Revenue tab active
  const [dateRange, setDateRange] = useState('last30');
  const [viewMode, setViewMode] = useState('chart'); // 'chart' | 'table'
  const [titlePopoverActive, setTitlePopoverActive] = useState(false);
  const [granularity, setGranularity] = useState('daily');
  const [datePopoverActive, setDatePopoverActive] = useState(false);
  const [granularityPopoverActive, setGranularityPopoverActive] = useState(false);
  const [productPopoverActive, setProductPopoverActive] = useState(false);

  const handleTabChange = useCallback((index) => setSelectedTab(index), []);
  const handleDateChange = useCallback((value) => setDateRange(value), []);

  const tabs = [
    {id: 'revenue', content: 'Revenue'},
    {id: 'orders', content: 'Orders'},
    {id: 'subscriptions', content: 'Subscriptions'},
  ];

  const dateOptions = [
    {label: 'Yesterday', value: 'yesterday'},
    {label: 'Last 7 days', value: 'last7'},
    {label: 'Last 30 days', value: 'last30'},
    {label: 'Last 90 days', value: 'last90'},
    {label: 'Last 6 months', value: 'last6m'},
    {label: 'Last 9 months', value: 'last9m'},
    {label: 'Last 12 months', value: 'last12m'},
    {label: 'Custom', value: 'custom'},
  ];

  const granularityOptions = [
    {label: 'Daily', value: 'daily'},
    {label: 'Weekly', value: 'weekly'},
    {label: 'Monthly', value: 'monthly'},
  ];

  return (
    <Page
      fullWidth
      title={
        <Popover
          active={titlePopoverActive}
          activator={
            <button
              onClick={() => setTitlePopoverActive(v => !v)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                display: 'inline-flex', alignItems: 'center', gap: '4px',
                fontSize: '20px', fontWeight: 600, lineHeight: '24px', color: '#1a1a1a',
              }}
            >
              Analytics: Performance
              <Icon source={ChevronDownIcon} tone="base" />
            </button>
          }
          onClose={() => setTitlePopoverActive(false)}
          preferredAlignment="left"
        >
          <ActionList
            items={[
              {content: 'Subscriber', onAction: () => { setTitlePopoverActive(false); history.push('/analytics/subscriber'); }},
              {content: 'Performance', active: true, onAction: () => setTitlePopoverActive(false)},
              {content: 'Inventory forecast', onAction: () => { setTitlePopoverActive(false); history.push('/analytics/forecasting'); }},
            ]}
          />
        </Popover>
      }
      secondaryActions={[
        {content: 'Read guide', icon: NoteIcon},
        {content: 'Reload data', icon: RefreshIcon},
      ]}
    >
      <BlockStack gap="400">
        {/* Filters — pill style matching subscriber page */}
        <InlineStack gap="300">
          <Popover
            active={datePopoverActive}
            activator={
              <Button icon={CalendarIcon} disclosure onClick={() => setDatePopoverActive(v => !v)}>
                {dateOptions.find(o => o.value === dateRange)?.label}
              </Button>
            }
            onClose={() => setDatePopoverActive(false)}
            preferredAlignment="left"
          >
            <ActionList
              items={dateOptions.map(o => ({
                content: o.label,
                active: o.value === dateRange,
                onAction: () => { setDateRange(o.value); setDatePopoverActive(false); },
              }))}
            />
          </Popover>

          <Popover
            active={granularityPopoverActive}
            activator={
              <Button disclosure onClick={() => setGranularityPopoverActive(v => !v)}>
                {granularityOptions.find(o => o.value === granularity)?.label}
              </Button>
            }
            onClose={() => setGranularityPopoverActive(false)}
            preferredAlignment="left"
          >
            <ActionList
              items={granularityOptions.map(o => ({
                content: o.label,
                active: o.value === granularity,
                onAction: () => { setGranularity(o.value); setGranularityPopoverActive(false); },
              }))}
            />
          </Popover>

          <Popover
            active={productPopoverActive}
            activator={
              <Button disclosure onClick={() => setProductPopoverActive(v => !v)}>
                All products
              </Button>
            }
            onClose={() => setProductPopoverActive(false)}
            preferredAlignment="left"
          >
            <ActionList
              items={[
                {content: 'All products', active: true, onAction: () => setProductPopoverActive(false)},
                {content: 'Coffee Subscription Box', onAction: () => setProductPopoverActive(false)},
                {content: 'Vitamin Monthly Pack', onAction: () => setProductPopoverActive(false)},
                {content: 'Protein Powder Refill', onAction: () => setProductPopoverActive(false)},
              ]}
            />
          </Popover>
        </InlineStack>

        {/* Overview Cards — always visible */}
        <OverviewCards />

        {/* Tabs */}
        <Tabs tabs={tabs} selected={selectedTab} onSelect={handleTabChange}>
        <div style={{marginTop: '16px'}}>
          {/* Revenue Tab */}
          {selectedTab === 0 && <RevenueTab />}

          {/* Orders Tab */}
          {selectedTab === 1 && <OrdersTab />}

          {/* Subscriptions Tab */}
          {selectedTab === 2 && <SubscriptionsTab />}

        </div>
      </Tabs>
      </BlockStack>
    </Page>
  );
}
