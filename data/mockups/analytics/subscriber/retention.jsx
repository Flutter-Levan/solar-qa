import React from 'react';
import {
  Card,
  BlockStack,
  Text,
  Tooltip,
  Divider,
} from '@shopify/polaris';
import {FormulaTooltip} from '../shared';

// ═══════════════════════════════════════════════════════════════
// RETENTION TAB
// ═══════════════════════════════════════════════════════════════

const retentionCohortData = [
  {cohort: 'All cohorts', subs: 10506, months: [100, 79, 72, 65, 59, 48, 42, 37, 36, 29, 19, 18]},
  {cohort: 'Jul 2023', subs: 662, months: [100, 82, 75, 69, 62, 48, 42, 36, 29, 25, 18, 15]},
  {cohort: 'Aug 2023', subs: 577, months: [100, 82, 75, 69, 62, 48, 42, 36, 29, 25, 18, 15]},
  {cohort: 'Sep 2023', subs: 673, months: [100, 70, 56, 42, 40, 38, 33, 26, 18, 10, 5, 3]},
  {cohort: 'Oct 2023', subs: 576, months: [100, 82, 75, 69, 62, 48, 42, 36, 29, 25, 18, 15]},
  {cohort: 'Nov 2023', subs: 922, months: [100, 78, 75, 69, 62, 48, 38, 36, 29, 25, 18, 15]},
  {cohort: 'Dec 2023', subs: 1232, months: [100, 82, 75, 69, 62, 48, 42, 36, 29, 25, 18, 15]},
  {cohort: 'Jan 2024', subs: 1231, months: [100, 82, 75, 69, 62, 48, 42, 36, 29, 25, 18, 15]},
  {cohort: 'Feb 2024', subs: 1343, months: [100, 88, 85, 80, 75, 69, 66, 65, 60, 59, 55, 54]},
  {cohort: 'Mar 2024', subs: 871, months: [100, 82, 75, 69, 62, 48, 42, 36, 29, 25, 18, 15]},
  {cohort: 'Apr 2024', subs: 775, months: [100, 79, 75, 69, 59, 55, 46, 46, 42, 40, 20, 15]},
  {cohort: 'May 2024', subs: 1031, months: [100, 82, 75, 69, 62, 48, 42, 36, 29, 25, 18, 15]},
  {cohort: 'Jun 2024', subs: 613, months: [100, 95, 94, 90, 85, 82, 59, 39, 35, 29, 18, 15]},
];

function getRetentionHeatMapStyle(value) {
  if (value === null || value === undefined) return {color: '#8c9196', fontStyle: 'italic'};
  const t = Math.min(value / 100, 1);
  // Solid blue gradient: light (#dbedf8) at low → strong (#1a8fcb) at high
  const r = Math.round(219 - t * 193);
  const g = Math.round(237 - t * 94);
  const b = Math.round(248 - t * 45);
  return {
    backgroundColor: `rgb(${r}, ${g}, ${b})`,
    color: t > 0.7 ? '#ffffff' : '#1a1a1a',
  };
}

export function RetentionTab({dateRange, showCount = false}) {
  const monthHeadings = Array.from({length: 12}, (_, i) => ({
    label: `Month ${i}`,
    tooltip: i === 0
      ? 'Percentage of subscribers still active at the end of their starting month.'
      : `Percentage of subscribers still active ${i} month(s) after their starting month.`,
  }));

  return (
    <BlockStack gap="400">
      <Card>
        <BlockStack gap="300">
          <div style={{display: 'inline-block'}}>
            <Tooltip content="Track how many new subscribers from each month remain active over time." hasUnderline>
              <Text as="span" variant="headingMd">Subscriber retention by month</Text>
            </Tooltip>
          </div>
          <Divider />
          <div style={{overflowX: 'auto'}}>
            <table style={{width: '100%', borderCollapse: 'collapse', fontSize: '13px'}}>
              <thead>
                <tr style={{borderBottom: '1px solid #e1e3e5'}}>
                  <th style={{textAlign: 'left', padding: '8px 12px', fontWeight: '500', color: '#6d7175'}}>
                    <Tooltip content="Each row represents a monthly cohort of new subscribers." hasUnderline>
                      <Text as="span" fontWeight="medium" tone="subdued">Month</Text>
                    </Tooltip>
                  </th>
                  <th style={{textAlign: 'right', padding: '8px 12px', fontWeight: '500', color: '#6d7175'}}>
                    <Tooltip content="Total new subscribers who started their first active subscription during this month." hasUnderline>
                      <Text as="span" fontWeight="medium" tone="subdued">Subscribers</Text>
                    </Tooltip>
                  </th>
                  {monthHeadings.map((h, idx) => (
                    <th key={h.label} style={{textAlign: 'center', padding: '8px 8px', fontWeight: '500', color: '#6d7175', minWidth: '65px'}}>
                      {idx === 0 ? (
                        <Tooltip content={h.tooltip} hasUnderline>
                          <Text as="span" fontWeight="medium" tone="subdued">{h.label}</Text>
                        </Tooltip>
                      ) : (
                        <Text as="span" fontWeight="medium" tone="subdued">{h.label}</Text>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {retentionCohortData.map((row) => {
                  const isAllRow = row.cohort === 'All cohorts';
                  return (
                    <tr key={row.cohort} style={{borderBottom: '1px solid #f1f1f1'}}>
                      <td style={{padding: '8px 12px', fontWeight: isAllRow ? '700' : '400', whiteSpace: 'nowrap'}}>
                        {row.cohort}
                      </td>
                      <td style={{padding: '8px 12px', textAlign: 'right', fontWeight: isAllRow ? '700' : '400'}}>
                        {row.subs.toLocaleString()}
                      </td>
                      {row.months.map((val, i) => {
                        if (val === null) return <td key={i} style={{padding: '8px 8px', textAlign: 'center', color: '#8c9196'}}>—</td>;
                        // All cohorts row → no heat map (plain bold text to stand out)
                        const showHeatMap = !isAllRow;
                        const style = showHeatMap ? getRetentionHeatMapStyle(val) : {};
                        const actualCount = Math.round(row.subs * val / 100);
                        const displayVal = showCount ? actualCount.toLocaleString() : `${val}%`;
                        return (
                          <td key={i} style={{padding: '2px 2px', textAlign: 'center'}}>
                            <Tooltip content={`${val}% (${actualCount.toLocaleString()} of ${row.subs.toLocaleString()}) subscribers from ${row.cohort} remained active after Month ${i}`}>
                              <span style={{
                                display: 'inline-block',
                                padding: '6px 8px',
                                borderRadius: '3px',
                                minWidth: '48px',
                                fontWeight: isAllRow ? '700' : '400',
                                ...style,
                              }}>
                                {displayVal}
                              </span>
                            </Tooltip>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </BlockStack>
      </Card>
    </BlockStack>
  );
}
