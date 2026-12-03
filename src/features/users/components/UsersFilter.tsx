import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Flex, Input, Select } from 'antd';

import type { UserStatus } from '../types';

const STATUS_OPTIONS: { label: string; value: UserStatus }[] = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
];

interface UsersFilterProps {
  search: string;
  status?: UserStatus;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: UserStatus | undefined) => void;
  onReset: () => void;
}

export function UsersFilter({
  search,
  status,
  onSearchChange,
  onStatusChange,
  onReset,
}: UsersFilterProps) {
  return (
    <Flex wrap gap={12}>
      <Input
        allowClear
        prefix={<SearchOutlined />}
        placeholder="Search name or email"
        aria-label="Search users"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        style={{ width: 300, maxWidth: '100%' }}
      />
      <Select<UserStatus>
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
