import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Popconfirm, Space } from 'antd';

interface RowActionsProps {
  name: string;
  confirmDescription: string;
  onEdit: () => void;
  /** The confirmation stays in its loading state until the promise settles. */
  onDelete: () => Promise<void>;
}

export function RowActions({ name, confirmDescription, onEdit, onDelete }: RowActionsProps) {
  return (
    <Space size={4}>
      <Button type="text" icon={<EditOutlined />} aria-label={`Sửa ${name}`} onClick={onEdit} />
      <Popconfirm
        title={`Xoá "${name}"?`}
        description={confirmDescription}
        okText="Xoá"
        cancelText="Huỷ"
        okButtonProps={{ danger: true }}
        onConfirm={onDelete}
      >
        <Button type="text" danger icon={<DeleteOutlined />} aria-label={`Xoá ${name}`} />
      </Popconfirm>
    </Space>
  );
}
