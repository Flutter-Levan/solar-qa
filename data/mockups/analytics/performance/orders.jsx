import React from 'react';
import {
  Card,
  BlockStack,
  InlineStack,
  Text,
} from '@shopify/polaris';
import {DonutChart, StackedAreaChart, BarChart, FunnelChart} from '@shopify/polaris-viz';
import {FormulaTooltip, TrendIndicator} from '../shared';

// ── Orders Tab ──
export function OrdersTab() {
  return (
    <BlockStack gap="400">
      {/* Row 1: 3 Cards */}
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px'}}>
        {/* Total subscription order — DonutChart */}
        <Card>
          <BlockStack gap="300">
            <FormulaTooltip
              title="Total subscription order"
              description="Total number of subscription orders placed during the reporting period, broken down by recurring and first-time orders."
              formula={[{text: 'Total = '}, {text: 'Recurring', color: '#258ED0'}, {text: ' + '}, {text: 'First time', color: '#8F71EF'}]}
            >
              <Text as="span" fontWeight="medium" tone="subdued">Total subscription order</Text>
            </FormulaTooltip>
            <div style={{height: 300, width: '100%'}}>
              <DonutChart
                comparisonMetric={{
                  accessibilityLabel: 'trending up 23%',
                  metric: '23%',
                  trend: 'positive',
                }}
                data={[
                  {name: 'Recurring order', data: [{key: 'orders', value: 100}], color: '#258ED0'},
                  {name: 'First time order', data: [{key: 'orders', value: 55}], color: '#8F71EF'},
                ]}
                legendPosition="bottom"
                isAnimated
              />
            </div>
          </BlockStack>
        </Card>

        {/* Subscription order over time — LineChart */}
        <Card>
          <BlockStack gap="300">
            <FormulaTooltip
              title="Subscription order over time"
              description="Number of subscription orders placed over time during the reporting period."
            >
              <Text as="span" fontWeight="medium" tone="subdued">Subscription order over time</Text>
            </FormulaTooltip>
            <InlineStack gap="200" blockAlign="end">
              <Text as="span" variant="headingXl" fontWeight="bold">155</Text>
              <TrendIndicator change={23} />
            </InlineStack>
            <div style={{height: 260}}>
              <StackedAreaChart
                data={[
                  {
                    name: 'Recurring',
                    color: '#258ED0',
                    data: [
                      {key: '01 Jan', value: 3}, {key: '08 Jan', value: 4}, {key: '15 Jan', value: 5},
                      {key: '22 Jan', value: 6}, {key: '30 Jan', value: 4},
                    ],
                  },
                  {
                    name: 'First time',
                    color: '#8F71EF',
                    data: [
                      {key: '01 Jan', value: 2}, {key: '08 Jan', value: 2}, {key: '15 Jan', value: 3},
                      {key: '22 Jan', value: 2}, {key: '30 Jan', value: 3},
                    ],
                  },
                ]}
                isAnimated
                xAxisOptions={{labelFormatter: (v) => v}}
                yAxisOptions={{labelFormatter: (v) => `${v}`}}
              />
            </div>
          </BlockStack>
        </Card>

        {/* Other comparisons — Table */}
        <Card>
          <BlockStack gap="400">
            <FormulaTooltip
              title="Other comparisons"
              description="Compare orders, units sold, and AOV between recurring, first-time, and add-on subscription orders."
              formula={[{text: 'AOV = Revenue ÷ Orders'}]}
            >
              <Text as="span" fontWeight="medium" tone="subdued">Other comparisons</Text>
            </FormulaTooltip>
            <table style={{width: '100%', borderCollapse: 'collapse'}}>
              <thead>
                <tr style={{borderBottom: '1px solid #e1e3e5'}}>
                  <th style={{textAlign: 'left', padding: '8px 0', fontWeight: 500, color: '#6d7175', fontSize: 13}}></th>
                  <th style={{textAlign: 'left', padding: '8px 0', fontWeight: 500, color: '#6d7175', fontSize: 13}}>Orders</th>
                  <th style={{textAlign: 'left', padding: '8px 0', fontWeight: 500, color: '#6d7175', fontSize: 13}}>Units</th>
                  <th style={{textAlign: 'left', padding: '8px 0', fontWeight: 500, color: '#6d7175', fontSize: 13}}>AOV</th>
                </tr>
              </thead>
              <tbody>
                {[
                  {label: 'Total subscription', orders: '155', units: '216', aov: '$45', bold: true},
                  {label: 'Recurring', orders: '100', units: '128', aov: '$55'},
                  {label: 'First time', orders: '55', units: '65', aov: '$40'},
                  {label: 'Add-on', orders: '23', units: '23', aov: '$55'},
                ].map((row, i) => (
                  <tr key={i} style={{borderBottom: '1px solid #f1f2f3'}}>
                    <td style={{padding: '14px 0', fontWeight: row.bold ? 600 : 400, fontSize: 14}}>{row.label}</td>
                    <td style={{padding: '14px 0', fontWeight: row.bold ? 600 : 400, fontSize: 14}}>{row.orders}</td>
                    <td style={{padding: '14px 0', fontWeight: row.bold ? 600 : 400, fontSize: 14}}>{row.units}</td>
                    <td style={{padding: '14px 0', fontWeight: row.bold ? 600 : 400, fontSize: 14}}>{row.aov}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </BlockStack>
        </Card>
      </div>

      {/* Row 2: 3 Cards */}
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px'}}>
        {/* Checkout subscription orders by customer type — BarChart */}
        <Card>
          <BlockStack gap="300">
            <FormulaTooltip
              title="Checkout subscription orders by customer type"
              description="Breakdown of first-time subscription orders by customer segment."
            >
              <Text as="span" fontWeight="medium" tone="subdued">Checkout subscription orders by customer type</Text>
            </FormulaTooltip>
            <InlineStack gap="200" blockAlign="end">
              <Text as="span" variant="headingXl" fontWeight="bold">55</Text>
              <TrendIndicator change={23} />
            </InlineStack>
            <div style={{height: 220}}>
              <BarChart
                data={[
                  {name: 'New customers', data: [{key: 'Q1', value: 15}, {key: 'Q2', value: 12}, {key: 'Q3', value: 18}, {key: 'Q4', value: 10}], color: '#258ED0'},
                  {name: 'Returning customers', data: [{key: 'Q1', value: 10}, {key: 'Q2', value: 8}, {key: 'Q3', value: 12}, {key: 'Q4', value: 7}], color: '#8F71EF'},
                  {name: 'Active subscribers', data: [{key: 'Q1', value: 5}, {key: 'Q2', value: 6}, {key: 'Q3', value: 4}, {key: 'Q4', value: 8}], color: '#2AB4B6'},
                  {name: 'Churned subscribers', data: [{key: 'Q1', value: 3}, {key: 'Q2', value: 2}, {key: 'Q3', value: 4}, {key: 'Q4', value: 3}], color: '#E8508A'},
                ]}
                isAnimated
                isStacked
                showLegend={false}
              />
            </div>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 16px'}}>
              {[
                {label: 'New customers', color: '#258ED0'},
                {label: 'Returning customers', color: '#8F71EF'},
                {label: 'Active subscribers', color: '#2AB4B6'},
                {label: 'Churned subscribers', color: '#E8508A'},
              ].map((item, i) => (
                <InlineStack key={i} gap="200" blockAlign="center">
                  <div style={{width: 10, height: 10, borderRadius: 2, backgroundColor: item.color}} />
                  <Text as="span" variant="bodySm">{item.label}</Text>
                </InlineStack>
              ))}
            </div>
          </BlockStack>
        </Card>

        {/* Recurring order rate — FunnelChart (same style as Subscriber churn rate) */}
        <Card>
          <BlockStack gap="300">
            <FormulaTooltip
              title="Recurring order rate"
              description="The percentage of scheduled recurring orders that were successfully processed during the reporting period. This helps you understand how reliably your subscriptions convert into actual orders."
              formula={[
                {text: 'Recurring order rate', color: '#1a6d37'},
                {text: ' = '},
                {text: 'Processed', color: '#2c6ecb'},
                {text: ' ÷ '},
                {text: 'Scheduled', color: '#2c6ecb'},
                {text: ' × 100%'},
              ]}
            >
              <Text as="span" fontWeight="medium" tone="subdued">Recurring order rate</Text>
            </FormulaTooltip>
            <InlineStack gap="200" blockAlign="end">
              <Text as="span" variant="headingXl" fontWeight="bold">60%</Text>
              <TrendIndicator change={23} />
            </InlineStack>
            <Text as="span" variant="bodySm" fontWeight="semibold">Out of the 100 subscriptions scheduled, 60 were successfully processed.</Text>
            <div style={{height: 250, width: '100%'}}>
              <FunnelChart
                data={[
                  {
                    name: 'Order funnel',
                    data: [
                      {key: 'Scheduled', value: 100},
                      {key: 'Attempted', value: 80},
                      {key: 'Processed', value: 60},
                    ],
                  },
                ]}
              />
            </div>
          </BlockStack>
        </Card>

        {/* Recurring order breakdown — Table */}
        <Card>
          <BlockStack gap="400">
            <FormulaTooltip
              title="Recurring order breakdown"
              description="Detailed breakdown of recurring order stages from scheduled to processed, including failures and skips."
            >
              <Text as="span" fontWeight="medium" tone="subdued">Recurring order breakdown</Text>
            </FormulaTooltip>
            <table style={{width: '100%', borderCollapse: 'collapse'}}>
              <thead>
                <tr style={{borderBottom: '1px solid #e1e3e5'}}>
                  <th style={{textAlign: 'left', padding: '8px 0', fontWeight: 500, color: '#6d7175', fontSize: 13}}>Stage</th>
                  <th style={{textAlign: 'left', padding: '8px 0', fontWeight: 500, color: '#6d7175', fontSize: 13}}>Count</th>
                  <th style={{textAlign: 'left', padding: '8px 0', fontWeight: 500, color: '#6d7175', fontSize: 13}}>% of Scheduled</th>
                </tr>
              </thead>
              <tbody>
                {[
                  {stage: 'Scheduled', count: '100', pct: '100%', bold: true},
                  {stage: 'Processed', count: '60', pct: '60%'},
                  {stage: 'Failed - To be retried', count: '10', pct: '10%'},
                  {stage: 'Failed - No retry left', count: '5', pct: '5%'},
                  {stage: 'Skipped', count: '7', pct: '7%'},
                ].map((row, i) => (
                  <tr key={i} style={{borderBottom: '1px solid #f1f2f3'}}>
                    <td style={{padding: '14px 0', fontWeight: row.bold ? 600 : 400, fontSize: 14}}>{row.stage}</td>
                    <td style={{padding: '14px 0', fontWeight: row.bold ? 600 : 400, fontSize: 14}}>{row.count}</td>
                    <td style={{padding: '14px 0', fontWeight: row.bold ? 600 : 400, fontSize: 14}}>{row.pct}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </BlockStack>
        </Card>
      </div>
    </BlockStack>
  );
}
