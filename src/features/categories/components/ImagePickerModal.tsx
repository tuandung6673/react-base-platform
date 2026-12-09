import { InboxOutlined } from '@ant-design/icons';
import { Alert, Empty, Modal, Tabs, Upload } from 'antd';
import { useState } from 'react';

import type { UploadFile } from 'antd';

interface ImagePickerModalProps {
  onClose: () => void;
}

const MAX_SIZE_MB = 5;

function LocalTab() {
  const [files, setFiles] = useState<UploadFile[]>([]);

  return (
    <>
      <Upload.Dragger
        accept="image/*"
        maxCount={1}
        listType="picture"
        fileList={files}
        // Returning false keeps the file in the browser; nothing is uploaded.
        beforeUpload={(file) => {
          if (!file.type.startsWith('image/') || file.size > MAX_SIZE_MB * 1024 * 1024) {
            return Upload.LIST_IGNORE;
          }
          return false;
        }}
        onChange={({ fileList }) => setFiles(fileList)}
      >
        <p className="ant-upload-drag-icon">
          <InboxOutlined />
        </p>
        <p className="ant-upload-text">Bấm hoặc kéo thả ảnh vào đây</p>
        <p className="ant-upload-hint">Chỉ nhận file ảnh, tối đa {MAX_SIZE_MB}MB.</p>
      </Upload.Dragger>

      {files.length > 0 && (
        <Alert
          type="warning"
          showIcon
          style={{ marginTop: 16 }}
          title="Chưa thể dùng ảnh từ máy"
          description="Hệ thống chưa có chỗ lưu ảnh tải lên. Hãy dán đường dẫn ảnh vào ô “Đường dẫn ảnh”."
        />
      )}
    </>
  );
}

/** Dialog for choosing a category image. Pasting a link stays in the form field. */
export function ImagePickerModal({ onClose }: ImagePickerModalProps) {
  return (
    <Modal open title="Chọn ảnh" footer={null} onCancel={onClose}>
      <Tabs
        items={[
          {
            key: 'firebase',
            label: 'Chọn từ Firebase',
            children: <Empty description="Đang phát triển" />,
          },
          { key: 'local', label: 'Chọn từ máy', children: <LocalTab /> },
        ]}
      />
    </Modal>
  );
}
