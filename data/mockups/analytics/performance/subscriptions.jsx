import React, {useState} from 'react';
import {
  Card,
  BlockStack,
  InlineStack,
  Text,
  Button,
  Popover,
  ActionList,
} from '@shopify/polaris';
import {DonutChart, LineChart, BarChart} from '@shopify/polaris-viz';
import {FormulaTooltip, TrendIndicator} from '../shared';

// ── Subscriptions Tab ──
export function SubscriptionsTab() {
  const [cycleFilter, setCycleFilter] = useState('active');
  const [cyclePopoverActive, setCyclePopoverActive] = useState(false);

  const cycleLabels = {active: 'Active', paused: 'Paused (this period)', cancelled: 'Cancelled (this period)'};

  const cycleDataMap = {
    active: [
      {key: '1', value: 6}, {key: '2', value: 8}, {key: '3', value: 12}, {key: '4', value: 15},
      {key: '5', value: 18}, {key: '6', value: 22}, {key: '7', value: 25}, {key: '8', value: 20},
      {key: '9', value: 15}, {key: '10+', value: 28},
    ],
    paused: [
      {key: '1', value: 3}, {key: '2', value: 5}, {key: '3', value: 8}, {key: '4', value: 10},
      {key: '5', value: 7}, {key: '6', value: 12}, {key: '7', value: 25}, {key: '8', value: 8},
      {key: '9', value: 5}, {key: '10+', value: 10},
    ],
    cancelled: [
      {key: '1', value: 8}, {key: '2', value: 6}, {key: '3', value: 5}, {key: '4', value: 7},
      {key: '5', value: 10}, {key: '6', value: 12}, {key: '7', value: 15}, {key: '8', value: 18},
      {key: '9', value: 22}, {key: '10+', value: 28},
    ],
  };

  const cycleColors = {active: '#258ED0', paused: '#E8903E', cancelled: '#E8508A'};

  return (
    <BlockStack gap="400">
      {/* Row 1: 3 Cards */}
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px'}}>
        {/* Total active subscriptions — DonutChart */}
        <Card>
          <BlockStack gap="300">
            <FormulaTooltip
              title="Total active subscriptions"
              description="Total number of active subscriptions at the end of the reporting period."
              formula={[{text: 'Active = Ongoing + Newly started + Re-activated'}]}
            >
              <Text as="span" fontWeight="medium" tone="subdued">Total active subscriptions</Text>
            </FormulaTooltip>
            <div style={{height: 300, width: '100%'}}>
              <DonutChart
                comparisonMetric={{
                  accessibilityLabel: 'trending up 23%',
                  metric: '23%',
                  trend: 'positive',
                }}
                data={[
                  {name: 'Ongoing from before this period', data: [{key: 'subs', value: 1090}], color: '#258ED0'},
                  {name: 'Newly started this period', data: [{key: 'subs', value: 74}], color: '#2AB4B6'},
                  {name: 'Re-activated this period', data: [{key: 'subs', value: 30}], color: '#8F71EF'},
                ]}
                legendPosition="bottom"
                isAnimated
              />
            </div>
          </BlockStack>
        </Card>

        {/* New subscriptions — DonutChart */}
        <Card>
          <BlockStack gap="300">
            <FormulaTooltip
              title="New subscriptions"
              description="Subscriptions created during this period and their current status."
            >
              <Text as="span" fontWeight="medium" tone="subdued">New subscriptions</Text>
            </FormulaTooltip>
            <div style={{height: 300, width: '100%'}}>
              <DonutChart
                comparisonMetric={{
                  accessibilityLabel: 'trending up 23%',
                  metric: '23%',
                  trend: 'positive',
                }}
                data={[
                  {name: 'Still active', data: [{key: 'subs', value: 74}], color: '#258ED0'},
                  {name: 'Paused (within same period)', data: [{key: 'subs', value: 33}], color: '#E8903E'},
                  {name: 'Cancelled (within same period)', data: [{key: 'subs', value: 46}], color: '#E8508A'},
                ]}
                legendPosition="bottom"
                isAnimated
              />
            </div>
          </BlockStack>
        </Card>

        {/* Inactive subscriptions — Stacked bars */}
        <Card>
          <BlockStack gap="300">
            <FormulaTooltip
              title="Inactive subscriptions"
              description="Subscriptions that became inactive during the reporting period, grouped by reason."
              formula={[{text: 'Inactive = Paused + Cancelled + Expired'}]}
            >
              <Text as="span" fontWeight="medium" tone="subdued">Inactive subscriptions</Text>
            </FormulaTooltip>
            <InlineStack gap="200" blockAlign="end">
              <Text as="span" variant="headingXl" fontWeight="bold">144</Text>
              <TrendIndicator change={23} />
            </InlineStack>

            {/* Paused bar */}
            <BlockStack gap="100">
              <Text as="span" variant="bodySm" tone="subdued">Paused</Text>
              <InlineStack gap="200" blockAlign="center">
                <div style={{display: 'flex', height: 40, flex: 1, overflow: 'hidden', gap: 2}}>
                  <div style={{width: '55%', background: 'linear-gradient(90deg, #C84B31, #E8903E)'}} />
                  <div style={{width: '45%', background: 'linear-gradient(90deg, #E8903E, #F0B27A)'}} />
                </div>
                <Text as="span" variant="bodySm" fontWeight="semibold">52</Text>
              </InlineStack>
            </BlockStack>

            {/* Cancelled bar */}
            <BlockStack gap="100">
              <Text as="span" variant="bodySm" tone="subdued">Cancelled</Text>
              <InlineStack gap="200" blockAlign="center">
                <div style={{display: 'flex', height: 40, flex: 1, overflow: 'hidden', gap: 2}}>
                  <div style={{width: '50%', background: 'linear-gradient(90deg, #B91C1C, #E8508A)'}} />
                  <div style={{width: '50%', background: 'linear-gradient(90deg, #E8508A, #F0A0B8)'}} />
                </div>
                <Text as="span" variant="bodySm" fontWeight="semibold">67</Text>
              </InlineStack>
            </BlockStack>

            {/* Expired bar */}
            <BlockStack gap="100">
              <Text as="span" variant="bodySm" tone="subdued">Expired</Text>
              <InlineStack gap="200" blockAlign="center">
                <div style={{display: 'flex', height: 40, width: '40%', overflow: 'hidden'}}>
                  <div style={{width: '100%', background: 'linear-gradient(90deg, #9CA3AF, #D1D5DB)'}} />
                </div>
                <Text as="span" variant="bodySm" fontWeight="semibold">25</Text>
              </InlineStack>
            </BlockStack>
          </BlockStack>
        </Card>
      </div>

      {/* Row 2: 3 Cards */}
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px'}}>
        {/* Active subscriptions growth over time — LineChart */}
        <Card>
          <BlockStack gap="300">
            <FormulaTooltip
              title="Active subscriptions growth over time"
              description="Trend of total active subscriptions over time with comparison to previous period average."
            >
              <Text as="span" fontWeight="medium" tone="subdued">Active subscriptions growth over time</Text>
            </FormulaTooltip>
            <InlineStack gap="200" blockAlign="end">
              <Text as="span" variant="headingXl" fontWeight="bold">1,2k</Text>
              <TrendIndicator change={23} />
            </InlineStack>
            <div style={{height: 260}}>
              <LineChart
                data={[
                  {
                    name: 'Active subscriptions',
                    color: '#258ED0',
                    data: [
                      {key: '01 Jan', value: 1800}, {key: '08 Jan', value: 2200}, {key: '15 Jan', value: 2000},
                      {key: '22 Jan', value: 2500}, {key: '30 Jan', value: 3200},
                    ],
                  },
                  {
                    name: 'Average data from Jan 01 – Jan 30, 2024',
                    color: '#258ED0',
                    isComparison: true,
                    data: [
                      {key: '01 Jan', value: 2000}, {key: '08 Jan', value: 2000}, {key: '15 Jan', value: 2000},
                      {key: '22 Jan', value: 2000}, {key: '30 Jan', value: 2000},
                    ],
                  },
                ]}
                isAnimated
                yAxisOptions={{labelFormatter: (v) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : `${v}`}}
              />
            </div>
          </BlockStack>
        </Card>

        {/* Net subscription change over time — BarChart */}
        <Card>
          <BlockStack gap="300">
            <FormulaTooltip
              title="Net subscription change over time"
              description="Net change in active subscriptions over time. Positive = more new/reactivated than cancelled."
              formula={[{text: 'Net = '}, {text: 'New', color: '#258ED0'}, {text: ' - '}, {text: 'Cancelled', color: '#E8508A'}, {text: ' + '}, {text: 'Reactivated', color: '#8F71EF'}]}
            >
              <Text as="span" fontWeight="medium" tone="subdued">Net subscription change over time</Text>
            </FormulaTooltip>
            <InlineStack gap="200" blockAlign="end">
              <Text as="span" variant="headingXl" fontWeight="bold">-67</Text>
              <TrendIndicator change={23} />
            </InlineStack>
            <div style={{height: 260}}>
              <BarChart
                data={[
                  {
                    name: 'New',
                    color: '#258ED0',
                    data: [
                      {key: '01 Jan', value: 120}, {key: '05 Jan', value: -80}, {key: '08 Jan', value: 150},
                      {key: '10 Jan', value: -60}, {key: '13 Jan', value: 100}, {key: '15 Jan', value: -90},
                      {key: '18 Jan', value: 130}, {key: '20 Jan', value: -70}, {key: '23 Jan', value: 110},
                      {key: '25 Jan', value: -100}, {key: '28 Jan', value: 140}, {key: '30 Jan', value: -50},
                    ],
                  },
                  {
                    name: 'Cancelled',
                    color: '#E8508A',
                    data: [
                      {key: '01 Jan', value: -80}, {key: '05 Jan', value: -120}, {key: '08 Jan', value: -60},
                      {key: '10 Jan', value: -150}, {key: '13 Jan', value: -70}, {key: '15 Jan', value: -100},
                      {key: '18 Jan', value: -50}, {key: '20 Jan', value: -130}, {key: '23 Jan', value: -90},
                      {key: '25 Jan', value: -110}, {key: '28 Jan', value: -40}, {key: '30 Jan', value: -80},
                    ],
                  },
                  {
                    name: 'Reactivated',
                    color: '#8F71EF',
                    data: [
                      {key: '01 Jan', value: 30}, {key: '05 Jan', value: 20}, {key: '08 Jan', value: 40},
                      {key: '10 Jan', value: 15}, {key: '13 Jan', value: 35}, {key: '15 Jan', value: 25},
                      {key: '18 Jan', value: 45}, {key: '20 Jan', value: 10}, {key: '23 Jan', value: 30},
                      {key: '25 Jan', value: 20}, {key: '28 Jan', value: 50}, {key: '30 Jan', value: 15},
                    ],
                  },
                ]}
                isAnimated
                isStacked
                xAxisOptions={{labelFormatter: (v) => v}}
              />
            </div>
          </BlockStack>
        </Card>

        {/* Average order cycles — BarChart with dropdown */}
        <Card>
          <BlockStack gap="300">
            <InlineStack align="space-between" blockAlign="center">
              <FormulaTooltip
                title="Average order cycles"
                description="Distribution of subscriptions by number of completed order cycles. Shows how many renewal cycles subscribers typically complete."
              >
                <Text as="span" fontWeight="medium" tone="subdued">Average order cycles</Text>
              </FormulaTooltip>
              <Popover
                active={cyclePopoverActive}
                activator={
                  <Button size="slim" disclosure onClick={() => setCyclePopoverActive(v => !v)}>
                    {cycleLabels[cycleFilter]}
                  </Button>
                }
                onClose={() => setCyclePopoverActive(false)}
              >
                <ActionList
                  items={Object.entries(cycleLabels).map(([key, label]) => ({
                    content: label,
                    active: cycleFilter === key,
                    onAction: () => { setCycleFilter(key); setCyclePopoverActive(false); },
                  }))}
                />
              </Popover>
            </InlineStack>
            <InlineStack gap="200" blockAlign="end">
              <Text as="span" variant="headingXl" fontWeight="bold">7,3</Text>
              <TrendIndicator change={23} />
            </InlineStack>
            <div style={{height: 260}}>
              <BarChart
                data={[
                  {
                    name: 'Order cycles',
                    color: cycleColors[cycleFilter],
                    data: cycleDataMap[cycleFilter],
                  },
                ]}
                isAnimated
                showLegend={false}
              />
            </div>
          </BlockStack>
        </Card>
      </div>
    </BlockStack>
  );
}
