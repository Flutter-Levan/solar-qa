/**
 * TEMPLATE: List Page
 * Reference: Plans.js, Subscriptions.js, Subscribers.js
 *
 * Dùng cho: Trang hiển thị danh sách resources với search, filter, sort, bulk actions
 *
 * Copy file này → rename → modify theo tính năng cần design
 */
import {useState, useCallback} from 'react';
import {
  Page,
  Layout,
  Card,
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  ChoiceList,
  IndexFilters,
  IndexTable,
  InlineStack,
  Text,
  Tooltip,
  useIndexResourceState,
  useSetIndexFiltersMode,
} from '@shopify/polaris';
import {DeleteIcon, EditIcon, PlusIcon} from '@shopify/polaris-icons';

// Shared components — LUÔN import từ đây
import {readGuideAction} from '../../components/ReadGuideLink';
import StatusPopover from '../../components/StatusPopover';
import PaginationBar from '../../components/PaginationBar';
import EmptyStateDefault from '../../components/EmptyStateDefault';

// ── Sample Data ──────────────────────────────────────────
const SAMPLE_ITEMS = [
  {id: '1', name: 'Item Alpha', status: true, type: 'Type A', createdAt: '2024-03-15'},
  {id: '2', name: 'Item Beta', status: true, type: 'Type B', createdAt: '2024-03-14'},
  {id: '3', name: 'Item Gamma', status: false, type: 'Type A', createdAt: '2024-03-13'},
  {id: '4', name: 'Item Delta', status: true, type: 'Type C', createdAt: '2024-03-12'},
  {id: '5', name: 'Item Epsilon', status: false, type: 'Type B', createdAt: '2024-03-11'},
];

const SORT_OPTIONS = [
  {label: 'Created (newest)', value: 'createdAt desc', directionLabel: 'Newest'},
  {label: 'Created (oldest)', value: 'createdAt asc', directionLabel: 'Oldest'},
  {label: 'Name A-Z', value: 'name asc', directionLabel: 'A-Z'},
  {label: 'Name Z-A', value: 'name desc', directionLabel: 'Z-A'},
];

const STATUS_TABS = [
  {content: 'All', id: 'all'},
  {content: 'Active', id: 'active'},
  {content: 'Inactive', id: 'inactive'},
];

// ── Component ────────────────────────────────────────────
export default function TemplateListPage() {
  // State
  const [items, setItems] = useState(SAMPLE_ITEMS);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedTab, setSelectedTab] = useState(0);
  const [sortSelected, setSortSelected] = useState(['createdAt desc']);
  const [statusFilter, setStatusFilter] = useState([]);
  const [pageNum, setPageNum] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState('10');

  // IndexTable state
  const {selectedResources, allResourcesSelected, handleSelectionChange} =
    useIndexResourceState(items);
  const {mode, setMode} = useSetIndexFiltersMode();

  // Empty state detection (codebase pattern)
  const isEmptyState = items.length === 0 && searchText === '' && statusFilter.length === 0;

  // Filters (codebase pattern: ChoiceList inside filter)
  const filters = [
    {
      key: 'status',
      label: 'Status',
      filter: (
        <ChoiceList
          title="Status"
          titleHidden
          choices={[
            {label: 'Active', value: 'active'},
            {label: 'Inactive', value: 'inactive'},
          ]}
          selected={statusFilter}
          onChange={setStatusFilter}
        />
      ),
      shortcut: true,
      pinned: true,
    },
  ];

  const appliedFilters = statusFilter.length > 0
    ? [{key: 'status', label: `Status: ${statusFilter.join(', ')}`, onRemove: () => setStatusFilter([])}]
    : [];

  // Bulk actions (codebase pattern: Text with tone for destructive)
  const promotedBulkActions = [
    {
      content: <Text as="span">Set as inactive</Text>,
      onAction: () => {/* In real app: handleEdit */},
      disabled: loading,
    },
    {
      content: <Text as="span" tone="critical">Delete selected</Text>,
      onAction: () => {/* In real app: openDeleteModal */},
      disabled: loading,
    },
  ];

  // Row markup (codebase pattern)
  const {Row, Cell} = IndexTable;
  const rowMarkup = items.map((item, index) => (
    <Row
      id={item.id}
      key={item.id}
      selected={selectedResources.includes(item.id) || allResourcesSelected}
      position={index}
    >
      {/* Column 1: Name link — variant="monochromePlain" (codebase rule) */}
      <Cell>
        <Button
          onClick={() => {/* In real app: history.push(`/items/${item.id}`) */}}
          variant="monochromePlain"
        >
          <Text alignment="start" variant="bodyMd" fontWeight="bold" as="span">
            {item.name}
          </Text>
        </Button>
      </Cell>

      {/* Column 2: Status — StatusPopover shared component */}
      <Cell>
        <StatusPopover
          value={item.status}
          onChange={(newStatus) => {
            setItems(prev => prev.map(i => i.id === item.id ? {...i, status: newStatus} : i));
          }}
        />
      </Cell>

      {/* Column 3: Type */}
      <Cell>
        <Text as="span">{item.type}</Text>
      </Cell>

      {/* Column 4: Date */}
      <Cell>
        <Text as="span">{item.createdAt}</Text>
      </Cell>

      {/* Column 5: Actions — ButtonGroup plain + icon (codebase rule) */}
      <Cell>
        <ButtonGroup>
          <Tooltip content="Edit">
            <Button variant="plain" icon={EditIcon} onClick={() => {}} />
          </Tooltip>
          <Tooltip content="Delete">
            <Button variant="plain" icon={DeleteIcon} onClick={() => {}} />
          </Tooltip>
        </ButtonGroup>
      </Cell>
    </Row>
  ));

  const totalPages = Math.ceil(items.length / parseInt(itemsPerPage));

  return (
    <Page
      title="Items"
      primaryAction={
        isEmptyState ? null : (
          <Button variant="primary" icon={PlusIcon} url="#">
            Create item
          </Button>
        )
      }
      secondaryActions={[readGuideAction('#')]}
      fullWidth={!isEmptyState}
    >
      <Layout>
        <Layout.Section>
          <Card padding="0">
            <IndexFilters
              sortOptions={SORT_OPTIONS}
              sortSelected={sortSelected}
              queryValue={searchText}
              queryPlaceholder="Search items..."
              onQueryChange={setSearchText}
              onQueryClear={() => setSearchText('')}
              cancelAction={{onAction: () => {}, disabled: false, loading: false}}
              filters={filters}
              appliedFilters={appliedFilters}
              onSort={setSortSelected}
              onClearAll={() => {
                setStatusFilter([]);
                setSearchText('');
              }}
              tabs={STATUS_TABS}
              selected={selectedTab}
              onSelect={setSelectedTab}
              canCreateNewView={false}
              mode={mode}
              setMode={setMode}
            />
            <IndexTable
              loading={loading}
              resourceName={{singular: 'item', plural: 'items'}}
              itemCount={items.length}
              selectedItemsCount={allResourcesSelected ? 'All' : selectedResources.length}
              onSelectionChange={handleSelectionChange}
              headings={[
                {title: 'Name'},
                {title: 'Status'},
                {title: 'Type'},
                {title: 'Created'},
                {title: 'Actions'},
              ]}
              promotedBulkActions={promotedBulkActions}
              emptyState={
                <EmptyStateDefault
                  isEmptyState={isEmptyState}
                  heading="No items yet"
                  description="Create your first item to get started."
                  actionContent="Create item"
                  actionUrl="#"
                  searchTitle="No items found"
                  searchDescription="Try changing the filters or search term."
                />
              }
            >
              {rowMarkup}
            </IndexTable>
            <PaginationBar
              pageNum={pageNum}
              totalPages={totalPages}
              loading={loading}
              hasPrevious={pageNum > 1}
              hasNext={pageNum < totalPages}
              onPrevious={() => setPageNum(p => p - 1)}
              onNext={() => setPageNum(p => p + 1)}
              itemsPerPage={itemsPerPage}
              onItemsPerPageChange={setItemsPerPage}
            />
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
