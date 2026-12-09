import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Button,
  Card,
  Col,
  Flex,
  Form,
  Input,
  InputNumber,
  Row,
  Space,
  Spin,
  Switch,
  Typography,
} from 'antd';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { categoryFormSchema } from '../schemas/category.schema';
import { ImagePickerModal } from './ImagePickerModal';
import { ImagePreview } from './ImagePreview';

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
  { name: 'code', label: 'Mã loại', placeholder: 'watch', span: 12 },
  { name: 'name', label: 'Tên loại', placeholder: 'Watch', span: 12 },
  { name: 'img', label: 'Đường dẫn ảnh', placeholder: 'https://…', span: 24 },
] as const;

const FLAG_FIELDS = [
  { name: 'isVisible', label: 'Hiển thị', hint: 'Cho phép loại này xuất hiện.' },
  { name: 'isShowHome', label: 'Hiện trên trang chủ', hint: 'Đưa loại này lên trang chủ.' },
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

  const [pickerOpen, setPickerOpen] = useState(false);
  const img = useWatch({ control, name: 'img' });
  const parsedImg = categoryFormSchema.shape.img.safeParse(img);
  const previewUrl = parsedImg.success ? parsedImg.data : '';

  return (
    <Flex vertical gap={16} style={{ maxWidth: 1080, width: '100%', marginInline: 'auto' }}>
      <Typography.Title level={3} style={{ margin: 0 }}>
        {title}
      </Typography.Title>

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

      {initialValues === undefined ? (
        <Card>
          <Flex vertical align="center" gap={16}>
            {!loadError && <Spin aria-label="Đang tải" />}
            <Button onClick={onCancel}>Quay lại</Button>
          </Flex>
        </Card>
      ) : (
        <form noValidate onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
          <Flex vertical gap={16}>
            {saveError && <Alert type="error" showIcon title={saveError} />}

            <Form layout="vertical" component={false}>
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={8}>
                  <Flex vertical gap={16}>
                    <Card title="Ảnh xem trước">
                      <ImagePreview key={previewUrl} url={previewUrl} />
                    </Card>

                    <Card title="Cài đặt hiển thị">
                      <Flex vertical gap={16}>
                        {FLAG_FIELDS.map(({ name, label, hint }) => (
                          <Controller
                            key={name}
                            name={name}
                            control={control}
                            render={({ field }) => (
                              <Flex justify="space-between" align="center" gap={12}>
                                <Flex vertical>
                                  <label htmlFor={`category-${name}`}>{label}</label>
                                  <Typography.Text type="secondary">{hint}</Typography.Text>
                                </Flex>
                                <Switch
                                  id={`category-${name}`}
                                  checked={field.value ?? false}
                                  onChange={field.onChange}
                                />
                              </Flex>
                            )}
                          />
                        ))}
                      </Flex>
                    </Card>
                  </Flex>
                </Col>
                <Col xs={24} lg={16}>
                  <Card title="Thông tin loại" style={{ height: '100%' }}>
                    <Row gutter={16}>
                      {TEXT_FIELDS.map(({ name, label, placeholder, span }) => (
                        <Col key={name} xs={24} md={span}>
                          <Controller
                            name={name}
                            control={control}
                            render={({ field, fieldState }) => (
                              <Form.Item
                                label={label}
                                required={name !== 'img'}
                                htmlFor={`category-${name}`}
                                validateStatus={fieldState.error ? 'error' : undefined}
                                help={fieldState.error?.message}
                              >
                                {name === 'img' ? (
                                  <Space.Compact block>
                                    <Input
                                      {...field}
                                      value={field.value ?? ''}
                                      id={`category-${name}`}
                                      placeholder={placeholder}
                                    />
                                    <Button onClick={() => setPickerOpen(true)}>Chọn ảnh</Button>
                                  </Space.Compact>
                                ) : (
                                  <Input
                                    {...field}
                                    value={field.value ?? ''}
                                    id={`category-${name}`}
                                    placeholder={placeholder}
                                  />
                                )}
                              </Form.Item>
                            )}
                          />
                        </Col>
                      ))}

                      <Col xs={24} md={12}>
                        <Controller
                          name="order"
                          control={control}
                          render={({ field, fieldState }) => (
                            <Form.Item
                              label="Thứ tự"
                              required
                              htmlFor="category-order"
                              validateStatus={fieldState.error ? 'error' : undefined}
                              help={fieldState.error?.message}
                            >
                              <InputNumber
                                {...field}
                                id="category-order"
                                style={{ width: '100%' }}
                              />
                            </Form.Item>
                          )}
                        />
                      </Col>
                    </Row>
                  </Card>
                </Col>
              </Row>
            </Form>

            <Card size="small">
              <Flex justify="end" gap={8}>
                <Button onClick={onCancel} disabled={saving}>
                  Huỷ
                </Button>
                <Button type="primary" htmlType="submit" loading={saving}>
                  Lưu
                </Button>
              </Flex>
            </Card>
          </Flex>
        </form>
      )}

      {pickerOpen && <ImagePickerModal onClose={() => setPickerOpen(false)} />}
    </Flex>
  );
}
