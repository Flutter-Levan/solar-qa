import React, {useState, useCallback} from 'react';
import {useHistory} from 'react-router-dom';
import {
  Page,
  Card,
  Box,
  BlockStack,
  InlineStack,
  Text,
  Tabs,
  Button,
  Icon,
  Popover,
  ActionList,
  IndexTable,
  IndexFilters,
  Tooltip,
  Thumbnail,
  ChoiceList,
  Badge,
  EmptySearchResult,
  useSetIndexFiltersMode,
} from '@shopify/polaris';
import {
  RefreshIcon,
  ExportIcon,
  ChevronDownIcon,
  AlertTriangleIcon,
  ImageIcon,
} from '@shopify/polaris-icons';

import PaginationBar from '../../../components/PaginationBar';

// ── Mock Data ──
const PRODUCTS = [
  {id: '1', name: 'NutriBites Premium Canine Cuisine', variant: '150g / Chicken', sku: '123456789', inventory: 0, next7: 9, next1m: 16, next3m: 60, next6m: 110},
  {id: '2', name: 'Pawsitive Bites Organic Dog Treats', variant: '250g / Chicken', sku: '123456789', inventory: 85, next7: 7, next1m: 14, next3m: 52, next6m: 110},
  {id: '3', name: 'Pawsitive Bites Dental Chews', variant: '200g / Mint', sku: '135792468', inventory: 60, next7: 7, next1m: 14, next3m: 52, next6m: 80},
  {id: '4', name: 'Pawsitive Bites Dental Chews', variant: '200g / Mint', sku: '135792468', inventory: 60, next7: 7, next1m: 14, next3m: 52, next6m: 80},
  {id: '5', name: 'Pawsitive Bites Puppy Training Treats', variant: '150g / Salmon', sku: '246813579', inventory: 30, next7: 7, next1m: 14, next3m: 52, next6m: 70},
  {id: '6', name: 'Pawsitive Bites Superfood Dog Biscuits', variant: '300g / Sweet Potato', sku: '864209753', inventory: 20, next7: 7, next1m: 14, next3m: 52, next6m: 70},
  {id: '7', name: 'Pawsitive Bites Grain-Free Kibble', variant: '1kg / Beef', sku: '975312468', inventory: null, next7: 5, next1m: 10, next3m: 35, next6m: 60},
];

const FORECAST_RANGES = [
  {label: 'Next 7 days', value: 'next7'},
  {label: 'Next 1 month', value: 'next1m'},
  {label: 'Next 3 months', value: 'next3m'},
  {label: 'Next 6 months', value: 'next6m'},
];

const SORT_OPTIONS = [
  {label: 'Date created (newest)', value: 'createdAt desc', directionLabel: 'Newest'},
  {label: 'Date created (oldest)', value: 'createdAt asc', directionLabel: 'Oldest'},
  {label: 'Date updated (newest)', value: 'updatedAt desc', directionLabel: 'Newest'},
  {label: 'Date updated (oldest)', value: 'updatedAt asc', directionLabel: 'Oldest'},
  {label: 'Product title (A-Z)', value: 'name asc', directionLabel: 'A-Z'},
  {label: 'Product title (Z-A)', value: 'name desc', directionLabel: 'Z-A'},
];

// ── Warning Badge — Polaris Badge tone="warning" + inline Icon ──
// Badge icon prop renders inside a circle (không giống design). Dùng InlineStack để đặt Icon bên cạnh Badge.
function WarningBadge({value}) {
  return (
    <Badge tone="warning">
      <InlineStack gap="100" blockAlign="center" wrap={false}>
        <Icon source={AlertTriangleIcon} tone="warning" />
        <span>{value}</span>
      </InlineStack>
    </Badge>
  );
}

// ── Forecast Cell with tooltip (matching design: 2 tooltip types) ──
function ForecastCell({value, inventory, timeframeLabel}) {
  const needsWarning = inventory !== null && inventory < value;

  if (needsWarning) {
    return (
      <Tooltip
        content={`You'll need ${value} units to fulfill subscription orders in the ${timeframeLabel}. Current stock may not be enough to meet this forecasted demand. Consider restocking soon.`}
        preferredPosition="above"
        width="wide"
      >
        <WarningBadge value={value} />
      </Tooltip>
    );
  }

  return (
    <Tooltip
      content={`You'll need ${value} units to fulfill subscription orders in the ${timeframeLabel}.`}
      preferredPosition="above"
    >
      <Text as="span" variant="bodyMd">{value}</Text>
    </Tooltip>
  );
}

// ── Product Cell — Polaris Thumbnail ──
function ProductCell({name, variant}) {
  return (
    <InlineStack gap="300" blockAlign="center" wrap={false}>
      <Thumbnail source={ImageIcon} alt={name} size="small" />
      <BlockStack gap="050">
        <Text as="span" variant="bodyMd" fontWeight="semibold">{name}</Text>
        {variant && <Text as="span" variant="bodySm" tone="subdued">{variant}</Text>}
      </BlockStack>
    </InlineStack>
  );
}

// ── Main Component ──
export default function ForecastingAnalytics() {
  const history = useHistory();
  const [titlePopoverActive, setTitlePopoverActive] = useState(false);
  const [selectedTab, setSelectedTab] = useState(0);
  const [queryValue, setQueryValue] = useState('');
  const [selectedRanges, setSelectedRanges] = useState(['next7', 'next1m', 'next3m', 'next6m']);
  const [rangePopoverActive, setRangePopoverActive] = useState(false);
  const [productPopoverActive, setProductPopoverActive] = useState(false);
  const [sortSelected, setSortSelected] = useState(['createdAt desc']);
  const [pageNum, setPageNum] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState('10');
  const {mode, setMode} = useSetIndexFiltersMode();

  const handleTabChange = useCallback((index) => {
    setSelectedTab(index);
    setPageNum(1);
  }, []);

  // Filter + Search
  const filteredProducts = PRODUCTS.filter(p => {
    const matchesSearch = !queryValue ||
      p.name.toLowerCase().includes(queryValue.toLowerCase()) ||
      p.sku.toLowerCase().includes(queryValue.toLowerCase());

    if (selectedTab === 1) {
      const hasWarning = p.inventory !== null && selectedRanges.some(range => p.inventory < p[range]);
      return matchesSearch && hasWarning;
    }
    return matchesSearch;
  });

  // Sort
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    const [field, dir] = (sortSelected[0] || 'createdAt desc').split(' ');
    if (field === 'name') {
      const cmp = a.name.localeCompare(b.name);
      return dir === 'asc' ? cmp : -cmp;
    }
    // Default: keep original order
    const cmp = parseInt(a.id) - parseInt(b.id);
    return dir === 'asc' ? cmp : -cmp;
  });

  // Pagination
  const perPage = parseInt(itemsPerPage);
  const totalPages = Math.ceil(sortedProducts.length / perPage) || 1;
  const paginatedProducts = sortedProducts.slice(
    (pageNum - 1) * perPage,
    pageNum * perPage
  );

  const restockCount = PRODUCTS.filter(p =>
    p.inventory !== null && selectedRanges.some(range => p.inventory < p[range])
  ).length;

  const tabs = [
    {id: 'all', content: 'All'},
    {id: 'restock', content: `Restock alert (${restockCount})`},
  ];

  // Filters for IndexFilters
  const filters = [
    {
      key: 'forecastRange',
      label: 'Forecast range',
      filter: (
        <ChoiceList
          title="Forecast range"
          titleHidden
          allowMultiple
          choices={FORECAST_RANGES}
          selected={selectedRanges}
          onChange={setSelectedRanges}
        />
      ),
      shortcut: true,
      pinned: true,
    },
  ];

  const appliedFilters = selectedRanges.length > 0 && selectedRanges.length < 4
    ? [{
        key: 'forecastRange',
        label: `Range: ${FORECAST_RANGES.filter(r => selectedRanges.includes(r.value)).map(r => r.label).join(', ')}`,
        onRemove: () => setSelectedRanges(['next7', 'next1m', 'next3m', 'next6m']),
      }]
    : [];

  // Dynamic column headings based on selected ranges
  const columnHeadings = [
    {title: 'Product'},
    {title: 'SKU'},
    {title: 'Current inventory'},
    ...(selectedRanges.includes('next7') ? [{title: 'Next 7 days'}] : []),
    ...(selectedRanges.includes('next1m') ? [{title: 'Next 1 month'}] : []),
    ...(selectedRanges.includes('next3m') ? [{title: 'Next 3 months'}] : []),
    ...(selectedRanges.includes('next6m') ? [{title: 'Next 6 months'}] : []),
  ];

  // Row markup
  const {Row, Cell} = IndexTable;
  const rowMarkup = paginatedProducts.map((product, index) => (
    <Row id={product.id} key={product.id} position={index}>
      <Cell>
        <ProductCell name={product.name} variant={product.variant} />
      </Cell>
      <Cell>
        <Text as="span" variant="bodyMd" tone="subdued">{product.sku}</Text>
      </Cell>
      <Cell>
        {product.inventory === null ? (
          <Text as="span" variant="bodyMd" tone="subdued">Not tracked</Text>
        ) : (
          <Text
            as="span"
            variant="bodyMd"
            tone={product.inventory === 0 ? 'critical' : undefined}
            fontWeight={product.inventory === 0 ? 'semibold' : 'regular'}
          >
            {product.inventory} in stock
          </Text>
        )}
      </Cell>
      {selectedRanges.includes('next7') && (
        <Cell>
          <ForecastCell value={product.next7} inventory={product.inventory} timeframeLabel="next 7 days" />
        </Cell>
      )}
      {selectedRanges.includes('next1m') && (
        <Cell>
          <ForecastCell value={product.next1m} inventory={product.inventory} timeframeLabel="next month" />
        </Cell>
      )}
      {selectedRanges.includes('next3m') && (
        <Cell>
          <ForecastCell value={product.next3m} inventory={product.inventory} timeframeLabel="next 3 months" />
        </Cell>
      )}
      {selectedRanges.includes('next6m') && (
        <Cell>
          <ForecastCell value={product.next6m} inventory={product.inventory} timeframeLabel="next 6 months" />
        </Cell>
      )}
    </Row>
  ));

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
              Analytics: Inventory forecast
              <Icon source={ChevronDownIcon} tone="base" />
            </button>
          }
          onClose={() => setTitlePopoverActive(false)}
          preferredAlignment="left"
        >
          <ActionList
            items={[
              {content: 'Performance', onAction: () => { setTitlePopoverActive(false); history.push('/analytics'); }},
              {content: 'Subscriber', onAction: () => { setTitlePopoverActive(false); history.push('/analytics/subscriber'); }},
              {content: 'Inventory forecast', active: true, onAction: () => setTitlePopoverActive(false)},
            ]}
          />
        </Popover>
      }
      subtitle="Estimated quantity needed to fulfill upcoming subscription orders"
      secondaryActions={[
        {content: 'Export data', icon: ExportIcon},
        {content: 'Reload data', icon: RefreshIcon},
      ]}
    >
      <BlockStack gap="400">
        {/* Pill filters — matching Performance/Subscriber page pattern */}
        <InlineStack gap="300">
          <Popover
            active={rangePopoverActive}
            activator={
              <Button disclosure onClick={() => setRangePopoverActive(v => !v)}>
                Forecast range
              </Button>
            }
            onClose={() => setRangePopoverActive(false)}
            preferredAlignment="left"
          >
            <Box padding="400" minWidth="200px">
              <BlockStack gap="300">
                <ChoiceList
                  title="Forecast range"
                  titleHidden
                  allowMultiple
                  choices={FORECAST_RANGES}
                  selected={selectedRanges}
                  onChange={setSelectedRanges}
                />
                <Button
                  variant="plain"
                  onClick={() => setSelectedRanges([])}
                >
                  Clear
                </Button>
              </BlockStack>
            </Box>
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
                {content: 'NutriBites Premium Canine Cuisine', onAction: () => setProductPopoverActive(false)},
                {content: 'Pawsitive Bites Organic Dog Treats', onAction: () => setProductPopoverActive(false)},
                {content: 'Pawsitive Bites Dental Chews', onAction: () => setProductPopoverActive(false)},
                {content: 'Pawsitive Bites Puppy Training Treats', onAction: () => setProductPopoverActive(false)},
                {content: 'Pawsitive Bites Superfood Dog Biscuits', onAction: () => setProductPopoverActive(false)},
              ]}
            />
          </Popover>
        </InlineStack>

        {/* Tabs */}
        <Tabs tabs={tabs} selected={selectedTab} onSelect={handleTabChange}>
          <Box paddingBlockStart="400">
            <Card padding="0">
              {/* IndexFilters — search + sort, matching codebase pattern */}
              <IndexFilters
                sortOptions={SORT_OPTIONS}
                sortSelected={sortSelected}
                queryValue={queryValue}
                queryPlaceholder="Search by product name or SKU"
                onQueryChange={(val) => { setQueryValue(val); setPageNum(1); }}
                onQueryClear={() => { setQueryValue(''); setPageNum(1); }}
                cancelAction={{onAction: () => {}, disabled: false, loading: false}}
                filters={[]}
                appliedFilters={[]}
                onSort={setSortSelected}
                onClearAll={() => setQueryValue('')}
                tabs={[]}
                selected={0}
                onSelect={() => {}}
                canCreateNewView={false}
                mode={mode}
                setMode={setMode}
                hideFilters
              />

              {/* Data Table */}
              {selectedRanges.length === 0 ? (
                <Box padding="1600">
                  <EmptySearchResult
                    withIllustration
                    title="Select a forecast range"
                    description="Please select at least one timeframe to view forecasting data."
                  />
                </Box>
              ) : (
                <IndexTable
                  resourceName={{singular: 'product', plural: 'products'}}
                  itemCount={paginatedProducts.length}
                  headings={columnHeadings}
                  selectable={false}
                  emptyState={
                    <EmptySearchResult
                      withIllustration
                      title={selectedTab === 1 ? 'No restock alerts' : 'No products found'}
                      description={selectedTab === 1
                        ? 'All products have sufficient inventory for the selected timeframe.'
                        : 'Try changing the search term or filters.'}
                    />
                  }
                >
                  {rowMarkup}
                </IndexTable>
              )}

              {/* Pagination — shared PaginationBar component */}
              {sortedProducts.length > 0 && (
                <PaginationBar
                  pageNum={pageNum}
                  totalPages={totalPages}
                  hasPrevious={pageNum > 1}
                  hasNext={pageNum < totalPages}
                  onPrevious={() => setPageNum(p => p - 1)}
                  onNext={() => setPageNum(p => p + 1)}
                  itemsPerPage={itemsPerPage}
                  onItemsPerPageChange={(val) => { setItemsPerPage(val); setPageNum(1); }}
                />
              )}
            </Card>
          </Box>
        </Tabs>
      </BlockStack>
    </Page>
  );
}
