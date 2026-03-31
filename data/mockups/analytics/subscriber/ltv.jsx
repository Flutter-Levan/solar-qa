import React, {useState} from 'react';
import {
  Card,
  BlockStack,
  InlineStack,
  InlineGrid,
  Text,
  Select,
  Tooltip,
  Button,
  ButtonGroup,
} from '@shopify/polaris';
import {
  ChartVerticalIcon,
  ChartCohortIcon,
} from '@shopify/polaris-icons';
import {LineChartPredictive} from '@shopify/polaris-viz';
import {FormulaTooltip, TrendIndicator} from '../shared';

// ═══════════════════════════════════════════════════════════════
// LTV TAB — Full cohort LTV analysis (moved from Performance)
// ═══════════════════════════════════════════════════════════════

// Generate chart data from cohort table — 12 monthly lines + Average
const cohortColors = [
  '#13ACF0', '#6A42E9', '#597EED', '#D147AC', '#2AB4B6', '#E8903E',
  '#258ED0', '#8F71EF', '#48BB78', '#E8508A', '#9CA3AF', '#F59E0B',
];

function toPercent(val, baseVal) {
  if (!baseVal || baseVal === 0) return 0;
  return Math.round((val / baseVal) * 1000) / 10;
}

function buildLtvChartData(mode = 'dollar') {
  const months = ['M0','M1','M2','M3','M4','M5','M6','M7','M8','M9','M10','M11'];
  const cohortRows = ltvCohortTableData.filter(r => r.cohort !== 'All cohorts');
  const allRow = ltvCohortTableData.find(r => r.cohort === 'All cohorts');

  const transform = (val, row) => mode === 'percent' ? toPercent(val, row.months[0]) : val;

  const lines = cohortRows.map((row, i) => {
    const actualData = [];
    const trendData = {};
    let lastActualIdx = -1;

    row.months.forEach((val, mi) => {
      if (val !== null) {
        actualData.push({key: months[mi], value: transform(val, row)});
        lastActualIdx = mi;
      }
    });

    // Project remaining months as trends (predicted)
    if (lastActualIdx < 11 && lastActualIdx >= 0) {
      const lastVal = row.months[lastActualIdx];
      for (let mi = lastActualIdx; mi <= 11; mi++) {
        const growthRate = allRow.months[mi] / allRow.months[lastActualIdx];
        const projected = Math.round(lastVal * growthRate * 10) / 10;
        trendData[months[mi]] = {value: transform(projected, row)};
      }
    }

    return {
      name: row.cohort,
      color: cohortColors[i % cohortColors.length],
      data: actualData,
      ...(Object.keys(trendData).length > 0 ? {metadata: {trends: trendData}} : {}),
    };
  });

  // Average line (All cohorts) — dashed style to stand out
  const avgLine = {
    name: 'Average (all cohorts)',
    color: '#1a1a1a',
    isComparison: true,
    data: allRow.months.map((val, i) => ({key: months[i], value: transform(val, allRow)})),
  };

  return [...lines, avgLine];
}

// ── Cohort LTV data ──
// Formula: LTV at Month N = Cumulative revenue (M0→MN) ÷ Initial subscribers
// Revenue each month comes only from active subscribers (churn reduces active count)
// Denominator is ALWAYS initial subscriber count (never active count)
//
// Example — Apr 2025 (52 subs, ~$28/active/mo, high churn):
//   M0: 52 active → rev $1,456 → cum $1,456 → LTV = $1,456÷52 = $28
//   M1: 47 active → rev $1,352 → cum $2,808 → LTV = $2,808÷52 = $54
//   M2: 42 active → rev $1,176 → cum $3,984 → LTV = $3,984÷52 = $77
//
const ltvCohortTableData = [
  // Weighted average across all cohorts
  {cohort: 'All cohorts', subs: 842, months: [35, 67, 97, 122, 148, 168, 184, 197, 210, 220, 228, 235]},

  // LOW — low rev/sub, high churn (~12%/mo)
  {cohort: 'Apr 2025', subs: 52, months: [28, 54, 77, 96, 114, 130, 144, 157, 169, 179, 188, 196]},

  // MEDIUM-LOW — moderate rev, moderate churn (~10%/mo)
  {cohort: 'May 2025', subs: 61, months: [31, 59, 85, 108, 130, 149, 166, 182, 196, 208, 219, null]},

  // MEDIUM — decent rev, steady churn (~9%/mo)
  {cohort: 'Jun 2025', subs: 58, months: [34, 66, 96, 123, 148, 170, 190, 208, 224, 238, null, null]},

  // HIGH — high rev/sub ($38), low churn (~7%/mo)
  {cohort: 'Jul 2025', subs: 72, months: [38, 74, 108, 140, 169, 196, 220, 242, 262, null, null, null]},

  // LOW — low rev ($26), high churn (~13%/mo)
  {cohort: 'Aug 2025', subs: 68, months: [26, 49, 70, 89, 106, 121, 135, 148, null, null, null, null]},

  // HIGH — premium cohort ($42/sub), low churn (~6%/mo)
  {cohort: 'Sep 2025', subs: 75, months: [42, 82, 120, 156, 189, 220, 248, null, null, null, null, null]},

  // MEDIUM — average performer
  {cohort: 'Oct 2025', subs: 82, months: [35, 68, 98, 126, 152, 175, null, null, null, null, null, null]},

  // HIGH — strong acquisition cohort, low churn
  {cohort: 'Nov 2025', subs: 78, months: [45, 88, 128, 165, 199, null, null, null, null, null, null, null]},

  // LOW — holiday cohort, many casual subscribers, high churn
  {cohort: 'Dec 2025', subs: 85, months: [24, 44, 62, 78, null, null, null, null, null, null, null, null]},

  // HIGH — new year cohort, motivated subscribers
  {cohort: 'Jan 2026', subs: 91, months: [48, 94, 136, null, null, null, null, null, null, null, null, null]},

  // LOW — smallest cohort, low initial spend
  {cohort: 'Feb 2026', subs: 65, months: [22, 41, null, null, null, null, null, null, null, null, null, null]},

  // MEDIUM — recent cohort, only M0 data
  {cohort: 'Mar 2026', subs: 55, months: [36, null, null, null, null, null, null, null, null, null, null, null]},
];

function getLtvHeatMapStyle(value, maxValue = 265) {
  if (value === null) return {color: '#8c9196', fontStyle: 'italic'};
  const intensity = Math.min(value / maxValue, 1);
  const r = Math.round(19 + (1 - intensity) * (255 - 19));
  const g = Math.round(172 + (1 - intensity) * (255 - 172));
  const b = Math.round(240 + (1 - intensity) * (255 - 240));
  return {
    backgroundColor: `rgba(${r}, ${g}, ${b}, ${0.15 + intensity * 0.35})`,
    fontWeight: intensity > 0.5 ? '600' : '400',
  };
}

export function LtvTab({valueMode = 'dollar'}) {
  const [viewMode, setViewMode] = useState('cohort');
  const [cohortRange, setCohortRange] = useState('last12m');

  const monthHeadings = Array.from({length: 12}, (_, i) => ({
    label: `Month ${i}`,
    tooltip: i === 0
      ? 'Average revenue per subscriber at the end of their starting month.'
      : null,
  }));

  return (
    <BlockStack gap="400">
      {/* 3 milestone cards */}
      <InlineGrid columns={3} gap="400">
        <Card>
          <BlockStack gap="200">
            <FormulaTooltip
              title="3-month LTV"
              description="Average revenue a subscriber generates in their first 3 months. Revenue excludes shipping and tax."
              formula={[{text: '3-month LTV = Total revenue at Month 2 ÷ Total subscribers'}]}
            >
              <Text as="span" fontWeight="medium" tone="subdued">3-month LTV</Text>
            </FormulaTooltip>
            <InlineStack gap="200" blockAlign="end">
              <Text as="span" variant="headingLg" fontWeight="semibold">$97</Text>
              <TrendIndicator change={12.5} />
            </InlineStack>
          </BlockStack>
        </Card>
        <Card>
          <BlockStack gap="200">
            <FormulaTooltip
              title="6-month LTV"
              description="Average revenue a subscriber generates in their first 6 months. Revenue excludes shipping and tax."
              formula={[{text: '6-month LTV = Total revenue at Month 5 ÷ Total subscribers'}]}
            >
              <Text as="span" fontWeight="medium" tone="subdued">6-month LTV</Text>
            </FormulaTooltip>
            <InlineStack gap="200" blockAlign="end">
              <Text as="span" variant="headingLg" fontWeight="semibold">$168</Text>
              <TrendIndicator change={8.3} />
            </InlineStack>
          </BlockStack>
        </Card>
        <Card>
          <BlockStack gap="200">
            <FormulaTooltip
              title="12-month LTV"
              description="Average revenue a subscriber generates in their first 12 months. Revenue excludes shipping and tax."
              formula={[{text: '12-month LTV = Total revenue at Month 11 ÷ Total subscribers'}]}
            >
              <Text as="span" fontWeight="medium" tone="subdued">12-month LTV</Text>
            </FormulaTooltip>
            <InlineStack gap="200" blockAlign="end">
              <Text as="span" variant="headingLg" fontWeight="semibold">$235</Text>
              <TrendIndicator change={-2.1} />
            </InlineStack>
          </BlockStack>
        </Card>
      </InlineGrid>

      {/* LTV by month — Chart/Table toggle */}
      <Card>
        <BlockStack gap="300">
          <InlineStack align="space-between" blockAlign="center">
            <FormulaTooltip
              title="LTV by month"
              description="Track how much revenue each subscriber generates over time, grouped by their starting month."
            >
              <Text as="span" variant="headingMd">LTV by month</Text>
            </FormulaTooltip>
            <ButtonGroup variant="segmented">
              <Button pressed={viewMode === 'cohort'} onClick={() => setViewMode('cohort')} icon={ChartCohortIcon}>Cohort</Button>
              <Button pressed={viewMode === 'chart'} onClick={() => setViewMode('chart')} icon={ChartVerticalIcon}>Chart</Button>
            </ButtonGroup>
          </InlineStack>

          {viewMode === 'chart' ? (
            <div style={{height: 350}}>
              <LineChartPredictive
                data={buildLtvChartData(valueMode)}
                isAnimated
                yAxisOptions={{labelFormatter: (v) => valueMode === 'percent' ? `${v}%` : `$${v}`}}
                renderTooltipContent={({data}) => {
                  if (!data || !data.length) return null;
                  const title = data[0]?.key;
                  return (
                    <div style={{padding: '8px 12px', fontSize: '13px'}}>
                      <div style={{fontWeight: 600, marginBottom: '6px'}}>{title}</div>
                      {data.filter(d => d.value != null).map((d, i) => (
                        <div key={i} style={{display: 'flex', justifyContent: 'space-between', gap: '16px', padding: '2px 0'}}>
                          <span style={{display: 'flex', alignItems: 'center', gap: '6px'}}>
                            <span style={{width: 8, height: 8, borderRadius: '50%', backgroundColor: d.color, display: 'inline-block'}} />
                            {d.name}
                          </span>
                          <span style={{fontWeight: 600}}>
                            {valueMode === 'percent' ? `${d.value}%` : `$${d.value}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                }}
              />
            </div>
          ) : (
            <div style={{overflowX: 'auto'}}>
              <table style={{width: '100%', borderCollapse: 'collapse', fontSize: '13px'}}>
                <thead>
                  <tr style={{borderBottom: '1px solid #e1e3e5'}}>
                    <th style={{textAlign: 'left', padding: '8px 12px', fontWeight: '500', color: '#6d7175'}}>
                      <Tooltip content="Each row represents a monthly cohort of new subscribers. Subscribers stay in their original cohort permanently." hasUnderline>
                        <Text as="span" fontWeight="medium" tone="subdued">Month</Text>
                      </Tooltip>
                    </th>
                    <th style={{textAlign: 'right', padding: '8px 12px', fontWeight: '500', color: '#6d7175'}}>
                      <Tooltip content="Total new subscribers whose first subscription was activated during this month." hasUnderline>
                        <Text as="span" fontWeight="medium" tone="subdued">Subscribers</Text>
                      </Tooltip>
                    </th>
                    {monthHeadings.map((h) => (
                      <th key={h.label} style={{textAlign: 'center', padding: '8px 8px', fontWeight: '500', color: '#6d7175', minWidth: '65px'}}>
                        {h.tooltip ? (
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
                  {ltvCohortTableData.map((row) => {
                    const isAllRow = row.cohort === 'All cohorts';
                    return (
                      <tr key={row.cohort} style={{borderBottom: '1px solid #f1f1f1'}}>
                        <td style={{padding: '8px 12px', fontWeight: isAllRow ? '700' : '400', whiteSpace: 'nowrap'}}>
                          {isAllRow ? (
                            <Tooltip content="Weighted average across all cohorts in the selected date range.">
                              <span style={{fontWeight: '700'}}>{row.cohort}</span>
                            </Tooltip>
                          ) : row.cohort}
                        </td>
                        <td style={{padding: '8px 12px', textAlign: 'right', fontWeight: isAllRow ? '700' : '400'}}>
                          {row.subs.toLocaleString()}
                        </td>
                        {row.months.map((val, i) => {
                          if (val === null) return (
                          <td key={i} style={{padding: '8px 8px', textAlign: 'center', color: '#8c9196'}}>
                            <Tooltip content="Not yet available."><span>—</span></Tooltip>
                          </td>
                        );
                          const displayVal = valueMode === 'percent'
                            ? `${toPercent(val, row.months[0])}%`
                            : `$${val.toFixed(0)}`;
                          const heatVal = valueMode === 'percent' ? toPercent(val, row.months[0]) * 2.25 : val;
                          const style = isAllRow ? {} : getLtvHeatMapStyle(heatVal);
                          const totalRevenue = Math.round(val * row.subs);
                          const pctGrowth = toPercent(val, row.months[0]);
                          const atOrAfter = i === 0 ? 'at Month 0' : `after Month ${i}`;
                          const cellTooltip = isAllRow
                            ? `$${val.toFixed(0)} average revenue per subscriber from all cohorts ${atOrAfter}`
                            : valueMode === 'dollar'
                              ? `$${val.toFixed(0)} ($${totalRevenue.toLocaleString()} from ${row.subs.toLocaleString()} subscribers) average revenue per subscriber from ${row.cohort} cohort ${atOrAfter}`
                              : `${pctGrowth}% ($${val.toFixed(0)} vs $${row.months[0].toFixed(0)} at Month 0) revenue growth per subscriber from ${row.cohort} cohort ${atOrAfter}`;
                          return (
                            <td key={i} style={{padding: '2px 2px', textAlign: 'center'}}>
                              <Tooltip content={cellTooltip}>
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
          )}
        </BlockStack>
      </Card>

    </BlockStack>
  );
}
