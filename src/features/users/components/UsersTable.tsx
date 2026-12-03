import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Space, Table, Tag } from 'antd';

import { USER_PAGE_SIZES, USER_SORT_FIELDS } from '../types';

import type { TableProps } from 'antd';
import type { SortOrder, User, UserPageSize, UserSortField } from '../types';

interface UsersTableProps {
  users: User[];
  total: number;
  page: number;
  pageSize: UserPageSize;
  sortBy: UserSortField;
  sortOrder: SortOrder;
  loading: boolean;
  actionsDisabled: boolean;
  onPageChange: (page: number, pageSize: UserPageSize) => void;
  onSortChange: (sortBy: UserSortField, sortOrder: SortOrder) => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

const DEFAULT_SORT_BY: UserSortField = 'createdAt';
const DEFAULT_SORT_ORDER: SortOrder = 'desc';

function isUserPageSize(value: number): value is UserPageSize {
  return USER_PAGE_SIZES.some((size) => size === value);
}

function isUserSortField(value: unknown): value is UserSortField {
  return USER_SORT_FIELDS.some((field) => field === value);
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

export function UsersTable({
  users,
  total,
  page,
  pageSize,
  sortBy,
  sortOrder,
  loading,
  actionsDisabled,
  onPageChange,
  onSortChange,
  onEdit,
  onDelete,
}: UsersTableProps) {
  const getSortOrder = (field: UserSortField) => {
    if (sortBy !== field) {
      return null;
    }

    return sortOrder === 'asc' ? 'ascend' : 'descend';
  };

  const columns: TableProps<User>['columns'] = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      sorter: true,
      sortOrder: getSortOrder('name'),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      width: 280,
      sorter: true,
      sortOrder: getSortOrder('email'),
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      width: 140,
      render: (role: User['role']) =>
        role === 'admin' ? <Tag color="blue">Administrator</Tag> : <Tag>User</Tag>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: User['status']) =>
        status === 'active' ? <Tag color="green">Active</Tag> : <Tag>Inactive</Tag>,
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      sorter: true,
      sortDirections: ['descend', 'ascend'],
      sortOrder: getSortOrder('createdAt'),
      render: formatDate,
    },
    {
      title: 'Updated At',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 180,
      sorter: true,
      sortDirections: ['descend', 'ascend'],
      sortOrder: getSortOrder('updatedAt'),
      render: formatDate,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      align: 'center',
      fixed: 'right',
      render: (_, user) => (
        <Space size={4}>
          <Button
            type="text"
            icon={<EditOutlined />}
            aria-label={`Edit ${user.name}`}
            disabled={actionsDisabled}
            onClick={() => onEdit(user)}
          />
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            aria-label={`Delete ${user.name}`}
            disabled={actionsDisabled}
            onClick={() => onDelete(user)}
          />
        </Space>
      ),
    },
  ];

  const handleTableChange: NonNullable<TableProps<User>['onChange']> = (
    pagination,
    _filters,
    sorter,
    extra,
  ) => {
    if (extra.action === 'paginate') {
      const nextPageSize = pagination.pageSize;

      if (pagination.current !== undefined && nextPageSize !== undefined) {
        if (isUserPageSize(nextPageSize)) {
          onPageChange(pagination.current, nextPageSize);
        }
      }

      return;
    }

    if (extra.action === 'sort') {
      const activeSorter = Array.isArray(sorter) ? sorter.find((item) => item.order) : sorter;
      const field = activeSorter?.field;

      if (activeSorter?.order && isUserSortField(field)) {
        onSortChange(field, activeSorter.order === 'ascend' ? 'asc' : 'desc');
        return;
      }

      onSortChange(DEFAULT_SORT_BY, DEFAULT_SORT_ORDER);
    }
  };

  return (
    <Table<User>
      rowKey="id"
      columns={columns}
      dataSource={users}
      loading={loading}
      onChange={handleTableChange}
      pagination={{
        current: page,
        pageSize,
        total,
        showSizeChanger: true,
        pageSizeOptions: [...USER_PAGE_SIZES],
        showTotal: (count) => `Total ${count} users`,
      }}
      scroll={{ x: 1220 }}
      locale={{ emptyText: loading ? <span /> : 'No users found' }}
    />
  );
}
