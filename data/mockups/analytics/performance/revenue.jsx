import React from 'react';
import {
  Card,
  BlockStack,
  InlineStack,
  Text,
} from '@shopify/polaris';
import {DonutChart, StackedAreaChart} from '@shopify/polaris-viz';
import {FormulaTooltip, TrendIndicator} from '../shared';

// ── Revenue Tab (only detail cards) ──
export function RevenueTab() {
  return (
    <BlockStack gap="400">
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px'}}>
        <Card>
          <BlockStack gap="300">
            <FormulaTooltip
              title="Total subscription revenue"
              description="Total subscription revenue from recurring, first time, and add-on orders."
              formula={[{text: 'Total subscription revenue', color: '#4299e1'}, {text: ' = '}, {text: 'Recurring order revenue', color: '#4299e1'}, {text: ' + '}, {text: 'First time order revenue', color: '#9f7aea'}, {text: ' + '}, {text: 'Add-on revenue', color: '#48bb78'}]}
            >
              <Text as="span" fontWeight="medium" tone="subdued">Total subscription revenue</Text>
            </FormulaTooltip>
            <div style={{height: 300, width: '100%'}}>
              <DonutChart
                comparisonMetric={{
                  accessibilityLabel: 'trending up 23%',
                  metric: '23%',
                  trend: 'positive',
                }}
                data={[
                  {name: 'Recurring order revenue', data: [{key: 'revenue', value: 12000}], color: '#258ED0'},
                  {name: 'First time order revenue', data: [{key: 'revenue', value: 6000}], color: '#8F71EF'},
                  {name: 'Add-on revenue', data: [{key: 'revenue', value: 3000}], color: '#2AB4B6'},
                ]}
                legendPosition="bottom"
                isAnimated
              />
            </div>
          </BlockStack>
        </Card>

        <Card>
          <BlockStack gap="300">
            <FormulaTooltip
              title="Revenue growth over time"
              description="Subscription revenue over time, broken down by recurring, first time, and add-on revenue."
            >
              <Text as="span" fontWeight="medium" tone="subdued">Revenue growth over time</Text>
            </FormulaTooltip>
            <InlineStack gap="200" blockAlign="end">
              <Text as="span" variant="headingXl" fontWeight="bold">$21k</Text>
              <TrendIndicator change={23} />
            </InlineStack>
            <div style={{height: 260}}>
              <StackedAreaChart
                data={[
                  {
                    name: 'Recurring',
                    color: '#258ED0',
                    data: [
                      {key: '01 Jan', value: 400}, {key: '08 Jan', value: 500}, {key: '15 Jan', value: 650},
                      {key: '22 Jan', value: 900}, {key: '29 Jan', value: 800},
                    ],
                  },
                  {
                    name: 'First time',
                    color: '#8F71EF',
                    data: [
                      {key: '01 Jan', value: 200}, {key: '08 Jan', value: 250}, {key: '15 Jan', value: 300},
                      {key: '22 Jan', value: 350}, {key: '29 Jan', value: 280},
                    ],
                  },
                  {
                    name: 'Add-on',
                    color: '#2AB4B6',
                    data: [
                      {key: '01 Jan', value: 100}, {key: '08 Jan', value: 80}, {key: '15 Jan', value: 120},
                      {key: '22 Jan', value: 150}, {key: '29 Jan', value: 130},
                    ],
                  },
                ]}
                isAnimated
                xAxisOptions={{labelFormatter: (v) => v}}
                yAxisOptions={{labelFormatter: (v) => `$${v}`}}
              />
            </div>
          </BlockStack>
        </Card>

        <Card>
          <BlockStack gap="400">
            <FormulaTooltip
              title="Other comparisons"
              description="Compare revenue, number of orders, and average order value (AOV) between recurring orders, first-time subscription orders, and add-on purchases to see which type drives the most value."
              formula={[{text: 'AOV = Revenue ÷ Orders'}]}
            >
              <Text as="span" fontWeight="medium" tone="subdued">Other comparisons</Text>
            </FormulaTooltip>
            <table style={{width: '100%', borderCollapse: 'collapse'}}>
              <thead>
                <tr style={{borderBottom: '1px solid #e1e3e5'}}>
                  <th style={{textAlign: 'left', padding: '8px 0', fontWeight: 500, color: '#6d7175', fontSize: 13}}></th>
                  <th style={{textAlign: 'left', padding: '8px 0', fontWeight: 500, color: '#6d7175', fontSize: 13}}>Revenue</th>
                  <th style={{textAlign: 'left', padding: '8px 0', fontWeight: 500, color: '#6d7175', fontSize: 13}}>Orders</th>
                  <th style={{textAlign: 'left', padding: '8px 0', fontWeight: 500, color: '#6d7175', fontSize: 13}}>AOV</th>
                </tr>
              </thead>
              <tbody>
                {[
                  {label: 'Total subscription', revenue: '$45k', orders: '300', aov: '$45', bold: true},
                  {label: 'Recurring', revenue: '$21k', orders: '145', aov: '$55'},
                  {label: 'First time', revenue: '$24k', orders: '155', aov: '$40'},
                  {label: 'Add-on', revenue: '$21k', orders: '145', aov: '$55'},
                ].map((row, i) => (
                  <tr key={i} style={{borderBottom: '1px solid #f1f2f3'}}>
                    <td style={{padding: '14px 0', fontWeight: row.bold ? 600 : 400, fontSize: 14}}>{row.label}</td>
                    <td style={{padding: '14px 0', fontWeight: row.bold ? 600 : 400, fontSize: 14}}>{row.revenue}</td>
                    <td style={{padding: '14px 0', fontWeight: row.bold ? 600 : 400, fontSize: 14}}>{row.orders}</td>
                    <td style={{padding: '14px 0', fontWeight: row.bold ? 600 : 400, fontSize: 14}}>{row.aov}</td>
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
