import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Flex,
  Form,
  Input,
  InputNumber,
  Spin,
  Typography,
} from 'antd';
import { Controller, useForm } from 'react-hook-form';

import { categoryFormSchema } from '../schemas/category.schema';

import type { CategoryFormValues } from '../schemas/category.schema';

interface CategoryFormProps {
  title: string;
  loadError: boolean;
  saving: boolean;
  saveError: string | null;
  onRetry: () => void;
  onCancel: () => void;
  /** Undefined while the record is loading or failed to load. */
  initialValues: CategoryFormValues | undefined;
  onSubmit: (values: CategoryFormValues) => void;
}

const TEXT_FIELDS = [
  { name: 'code', label: 'Mã loại' },
  { name: 'name', label: 'Tên loại' },
  { name: 'img', label: 'Đường dẫn ảnh' },
] as const;

const FLAG_FIELDS = [
  { name: 'isVisible', label: 'Hiển thị' },
  { name: 'isShowHome', label: 'Hiện trên trang chủ' },
] as const;

export function CategoryForm({
  title,
  initialValues,
  loadError,
  saving,
  saveError,
  onRetry,
  onCancel,
  onSubmit,
}: CategoryFormProps) {
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(categoryFormSchema),
    // `values` fills the form once the record being edited has arrived.
    values: initialValues,
    resetOptions: { keepDirtyValues: true },
  });

  return (
    <Flex vertical gap={16}>
      <Typography.Title level={3} style={{ margin: 0 }}>
        {title}
      </Typography.Title>

      <Card style={{ maxWidth: 640 }}>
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
            style={{ marginBottom: 16 }}
          />
        )}

        {initialValues === undefined && !loadError && <Spin aria-label="Đang tải" />}

        {initialValues === undefined ? (
          <Button onClick={onCancel}>Quay lại</Button>
        ) : (
          <form noValidate onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
            {saveError && (
              <Alert type="error" showIcon title={saveError} style={{ marginBottom: 16 }} />
            )}
            <Form layout="vertical" component={false}>
              {TEXT_FIELDS.map(({ name, label }) => (
                <Controller
                  key={name}
                  name={name}
                  control={control}
                  render={({ field, fieldState }) => (
                    <Form.Item
                      label={label}
                      htmlFor={`category-${name}`}
                      validateStatus={fieldState.error ? 'error' : undefined}
                      help={fieldState.error?.message}
                    >
                      <Input {...field} value={field.value ?? ''} id={`category-${name}`} />
                    </Form.Item>
                  )}
                />
              ))}

              <Controller
                name="order"
                control={control}
                render={({ field, fieldState }) => (
                  <Form.Item
                    label="Thứ tự"
                    htmlFor="category-order"
                    validateStatus={fieldState.error ? 'error' : undefined}
                    help={fieldState.error?.message}
                  >
                    <InputNumber {...field} id="category-order" style={{ width: '100%' }} />
                  </Form.Item>
                )}
              />

              {FLAG_FIELDS.map(({ name, label }) => (
                <Controller
                  key={name}
                  name={name}
                  control={control}
                  render={({ field }) => (
                    <Form.Item>
                      <Checkbox
                        checked={field.value ?? false}
                        onChange={(event) => field.onChange(event.target.checked)}
                      >
                        {label}
                      </Checkbox>
                    </Form.Item>
                  )}
                />
              ))}
            </Form>
            <Flex justify="end" gap={8}>
              <Button onClick={onCancel} disabled={saving}>
                Huỷ
              </Button>
              <Button type="primary" htmlType="submit" loading={saving}>
                Lưu
              </Button>
            </Flex>
          </form>
        )}
      </Card>
    </Flex>
  );
}
