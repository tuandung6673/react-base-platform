import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Flex, Input, Select } from 'antd';

import type { ProductStatus } from '../types';

const STATUS_OPTIONS: { label: string; value: ProductStatus }[] = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
];

interface ProductsFilterProps {
  search: string;
  status?: ProductStatus;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: ProductStatus | undefined) => void;
  onReset: () => void;
}

export function ProductsFilter({
  search,
  status,
  onSearchChange,
  onStatusChange,
  onReset,
}: ProductsFilterProps) {
  return (
    <Flex wrap gap={12}>
      <Input
        allowClear
        prefix={<SearchOutlined />}
        placeholder="Search product name"
        aria-label="Search products"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        style={{ width: 300, maxWidth: '100%' }}
      />
      <Select<ProductStatus>
        allowClear
        placeholder="All Status"
        aria-label="Filter by status"
        options={STATUS_OPTIONS}
        value={status}
        onChange={(value) => onStatusChange(value)}
        style={{ width: 160 }}
      />
      <Button icon={<ReloadOutlined />} onClick={onReset}>
        Reset
      </Button>
    </Flex>
  );
}
