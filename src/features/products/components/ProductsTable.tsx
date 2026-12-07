import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Space, Table, Tag } from 'antd';

import { PRODUCT_PAGE_SIZES, PRODUCT_SORT_FIELDS } from '../types';

import type { TableProps } from 'antd';
import type { Product, ProductPageSize, ProductSortField, SortOrder } from '../types';

interface ProductsTableProps {
  products: Product[];
  total: number;
  page: number;
  pageSize: ProductPageSize;
  sortBy: ProductSortField;
  sortOrder: SortOrder;
  loading: boolean;
  actionsDisabled: boolean;
  onPageChange: (page: number, pageSize: ProductPageSize) => void;
  onSortChange: (sortBy: ProductSortField, sortOrder: SortOrder) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

const DEFAULT_SORT_BY: ProductSortField = 'createdAt';
const DEFAULT_SORT_ORDER: SortOrder = 'desc';

const priceFormatter = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

function isProductPageSize(value: number): value is ProductPageSize {
  return PRODUCT_PAGE_SIZES.some((size) => size === value);
}

function isProductSortField(value: unknown): value is ProductSortField {
  return PRODUCT_SORT_FIELDS.some((field) => field === value);
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

export function ProductsTable({
  products,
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
}: ProductsTableProps) {
  const getSortOrder = (field: ProductSortField) => {
    if (sortBy !== field) {
      return null;
    }

    return sortOrder === 'asc' ? 'ascend' : 'descend';
  };

  const columns: TableProps<Product>['columns'] = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: 240,
      sorter: true,
      sortOrder: getSortOrder('name'),
    },
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      width: 160,
      sorter: true,
      sortOrder: getSortOrder('code'),
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      width: 160,
      align: 'right',
      sorter: true,
      sortOrder: getSortOrder('price'),
      render: (price: Product['price']) => priceFormatter.format(price),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: Product['status']) =>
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
      render: (_, product) => (
        <Space size={4}>
          <Button
            type="text"
            icon={<EditOutlined />}
            aria-label={`Edit ${product.name}`}
            disabled={actionsDisabled}
            onClick={() => onEdit(product)}
          />
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            aria-label={`Delete ${product.name}`}
            disabled={actionsDisabled}
            onClick={() => onDelete(product)}
          />
        </Space>
      ),
    },
  ];

  const handleTableChange: NonNullable<TableProps<Product>['onChange']> = (
    pagination,
    _filters,
    sorter,
    extra,
  ) => {
    if (extra.action === 'paginate') {
      const nextPageSize = pagination.pageSize;

      if (pagination.current !== undefined && nextPageSize !== undefined) {
        if (isProductPageSize(nextPageSize)) {
          onPageChange(pagination.current, nextPageSize);
        }
      }

      return;
    }

    if (extra.action === 'sort') {
      const activeSorter = Array.isArray(sorter) ? sorter.find((item) => item.order) : sorter;
      const field = activeSorter?.field;

      if (activeSorter?.order && isProductSortField(field)) {
        onSortChange(field, activeSorter.order === 'ascend' ? 'asc' : 'desc');
        return;
      }

      onSortChange(DEFAULT_SORT_BY, DEFAULT_SORT_ORDER);
    }
  };

  return (
    <Table<Product>
      rowKey="id"
      columns={columns}
      dataSource={products}
      loading={loading}
      onChange={handleTableChange}
      pagination={{
        current: page,
        pageSize,
        total,
        showSizeChanger: true,
        pageSizeOptions: [...PRODUCT_PAGE_SIZES],
        showTotal: (count) => `Total ${count} products`,
      }}
      scroll={{ x: 1160 }}
      locale={{ emptyText: loading ? <span /> : 'No products found' }}
    />
  );
}
