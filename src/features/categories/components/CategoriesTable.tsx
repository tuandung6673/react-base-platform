import { DownOutlined, MinusOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Image, Space, Table, Tag } from 'antd';

import { RowActions } from './RowActions';

import type { TableProps } from 'antd';
import type { Category, CategoryDetail } from '../schemas/category.schema';

interface CategoriesTableProps {
  categories: Category[];
  details: CategoryDetail[];
  loading: boolean;
  detailsLoading: boolean;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => Promise<void>;
  onAddDetail: (category: Category) => void;
  onEditDetail: (detail: CategoryDetail) => void;
  onDeleteDetail: (detail: CategoryDetail) => Promise<void>;
}

function flagTag(value: number | null | undefined) {
  return value === 1 ? <Tag color="green">Có</Tag> : <Tag>Không</Tag>;
}

export function CategoriesTable({
  categories,
  details,
  loading,
  detailsLoading,
  onEdit,
  onDelete,
  onAddDetail,
  onEditDetail,
  onDeleteDetail,
}: CategoriesTableProps) {
  const detailsOf = (categoryId: string) =>
    details.filter((detail) => detail.category_id === categoryId);

  const columns: TableProps<Category>['columns'] = [
    {
      title: 'Ảnh',
      dataIndex: 'img',
      width: 90,
      render: (img: Category['img'], category) =>
        img ? <Image src={img} alt={category.name} width={48} /> : null,
    },
    { title: 'Tên loại', dataIndex: 'name' },
    { title: 'Mã', dataIndex: 'code' },
    { title: 'Thứ tự', dataIndex: 'order', width: 90 },
    { title: 'Hiển thị', dataIndex: 'status', width: 100, render: flagTag },
    { title: 'Trang chủ', dataIndex: 'is_show_home', width: 110, render: flagTag },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 150,
      render: (_, category) => (
        <Space size={4}>
          <Button
            type="text"
            icon={<PlusOutlined />}
            aria-label={`Thêm loại chi tiết cho ${category.name}`}
            onClick={() => onAddDetail(category)}
          />
          <RowActions
            name={category.name}
            confirmDescription={`Loại này có ${detailsOf(category.id).length} loại chi tiết. Không thể hoàn tác.`}
            onEdit={() => onEdit(category)}
            onDelete={() => onDelete(category)}
          />
        </Space>
      ),
    },
  ];

  const detailColumns: TableProps<CategoryDetail>['columns'] = [
    { title: 'Loại chi tiết', dataIndex: 'name' },
    { title: 'Kích thước', dataIndex: 'size' },
    { title: 'Số sản phẩm', dataIndex: 'product_count', width: 130 },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 110,
      render: (_, detail) => (
        <RowActions
          name={detail.name}
          confirmDescription="Không thể hoàn tác."
          onEdit={() => onEditDetail(detail)}
          onDelete={() => onDeleteDetail(detail)}
        />
      ),
    },
  ];

  return (
    <Table<Category>
      rowKey="id"
      columns={columns}
      dataSource={categories}
      loading={loading}
      pagination={false}
      scroll={{ x: 800 }}
      locale={{ emptyText: loading ? <span /> : 'Chưa có loại sản phẩm' }}
      expandable={{
        expandIcon: ({ expanded, onExpand, record }) => (
          <Button
            type="text"
            size="small"
            icon={expanded ? <MinusOutlined aria-hidden /> : <DownOutlined aria-hidden />}
            aria-label={expanded ? 'Collapse row' : 'Expand row'}
            aria-expanded={expanded}
            onClick={(event) => onExpand(record, event)}
          />
        ),
        expandedRowRender: (category) => (
          <Table<CategoryDetail>
            rowKey="id"
            size="small"
            columns={detailColumns}
            dataSource={detailsOf(category.id)}
            loading={detailsLoading}
            pagination={false}
            locale={{ emptyText: detailsLoading ? <span /> : 'Chưa có loại chi tiết' }}
          />
        ),
      }}
    />
  );
}
