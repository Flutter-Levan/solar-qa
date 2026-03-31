import {useState} from 'react';
import {
  BlockStack,
  InlineStack,
  Text,
  Popover,
} from '@shopify/polaris';

// ═══════════════════════════════════════════════════════════════
// FORMULA TOOLTIP — Rich tooltip with title, description, formula box
// ═══════════════════════════════════════════════════════════════

export function FormulaTooltip({title, description, formula, children}) {
  const [active, setActive] = useState(false);

  const activator = (
    <div
      style={{display: 'inline-block', cursor: 'pointer'}}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
    >
      <span style={{
        borderBottom: '1px dotted #8c9196',
        paddingBottom: '2px',
      }}>
        {children}
      </span>
    </div>
  );

  return (
    <Popover
      active={active}
      activator={activator}
      onClose={() => setActive(false)}
      preferredAlignment="left"
      fluidContent
    >
      <div style={{padding: '16px', maxWidth: '360px'}} onMouseEnter={() => setActive(true)} onMouseLeave={() => setActive(false)}>
        <BlockStack gap="200">
          <Text as="span" variant="bodyMd" fontWeight="bold">{title}</Text>
          {typeof description === 'string' ? (
            <Text as="span" variant="bodySm" tone="subdued">{description}</Text>
          ) : (
            <div style={{fontSize: '13px', color: '#6d7175'}}>{description}</div>
          )}
          {formula && (
            <div style={{
              backgroundColor: '#f6f6f7',
              borderRadius: '8px',
              padding: '10px 12px',
              marginTop: '4px',
            }}>
              <Text as="span" variant="bodySm">
                {formula.map((part, i) => (
                  <span key={i} style={{color: part.color || '#202223'}}>{part.text}</span>
                ))}
              </Text>
            </div>
          )}
        </BlockStack>
      </div>
    </Popover>
  );
}

// ═══════════════════════════════════════════════════════════════
// METRIC CARD — Reusable metric display with tooltip
// ═══════════════════════════════════════════════════════════════

export function TrendIndicator({change}) {
  if (change > 0) {
    return <Text as="span" variant="bodySm" tone="success">↗ {change}%</Text>;
  }
  if (change < 0) {
    return <Text as="span" variant="bodySm" tone="critical">↙ {Math.abs(change)}%</Text>;
  }
  return <Text as="span" variant="bodySm" tone="subdued">— 0%</Text>;
}

export function MetricCard({title, tooltip, value, change, prefix = '', children}) {
  return (
    <BlockStack gap="200">
      <FormulaTooltip title={title} description={tooltip}>
        <Text as="span" fontWeight="medium" tone="subdued">{title}</Text>
      </FormulaTooltip>
      <InlineStack gap="200" blockAlign="end">
        <Text as="span" variant="headingLg" fontWeight="semibold">
          {prefix}{value}
        </Text>
        <TrendIndicator change={change} />
      </InlineStack>
      {children}
    </BlockStack>
  );
}
