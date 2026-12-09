import { Alert, Button, Flex, Modal, Spin } from 'antd';

import type { FormEvent, ReactNode } from 'react';

export interface FormModalProps {
  title: string;
  loadError: boolean;
  saving: boolean;
  saveError: string | null;
  onRetry: () => void;
  onClose: () => void;
}

/** Dialog shell shared by the two category forms. It cannot be closed while saving. */
export function FormModal({
  title,
  loading,
  loadError,
  saving,
  saveError,
  onRetry,
  onSubmit,
  onClose,
  children,
}: FormModalProps & {
  loading: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
}) {
  const handleClose = () => {
    if (!saving) {
      onClose();
    }
  };

  return (
    <Modal
      open
      title={title}
      footer={null}
      onCancel={handleClose}
      closable={!saving}
      keyboard={!saving}
      mask={{ closable: !saving }}
    >
      {loading && (
        <Flex justify="center">
          <Spin aria-label="Đang tải" />
        </Flex>
      )}

      {loadError && (
        <Alert
          type="error"
          showIcon
          title="Không tải được dữ liệu."
          action={
            <Button size="small" onClick={onRetry}>
              Thử lại
            </Button>
          }
        />
      )}

      {!loading && !loadError && (
        <form noValidate onSubmit={onSubmit}>
          {saveError && (
            <Alert type="error" showIcon title={saveError} style={{ marginBottom: 16 }} />
          )}

          {children}

          <Flex justify="end" gap={8}>
            <Button onClick={handleClose} disabled={saving}>
              Huỷ
            </Button>
            <Button type="primary" htmlType="submit" loading={saving}>
              Lưu
            </Button>
          </Flex>
        </form>
      )}
    </Modal>
  );
}
