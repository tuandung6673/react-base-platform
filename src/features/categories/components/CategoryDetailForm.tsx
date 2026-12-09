import { zodResolver } from '@hookform/resolvers/zod';
import { Form, Input } from 'antd';
import { Controller, useForm } from 'react-hook-form';

import { categoryDetailFormSchema } from '../schemas/category.schema';
import { FormModal } from './FormModal';

import type { CategoryDetailFormValues } from '../schemas/category.schema';
import type { FormModalProps } from './FormModal';

interface CategoryDetailFormProps extends FormModalProps {
  initialValues: CategoryDetailFormValues | undefined;
  onSubmit: (values: CategoryDetailFormValues) => void;
}

const FIELDS = [
  { name: 'name', label: 'Tên loại chi tiết', placeholder: 'Apple Watch Series 10' },
  { name: 'size', label: 'Kích thước', placeholder: '42mm,46mm' },
] as const;

export function CategoryDetailForm({ initialValues, onSubmit, ...modal }: CategoryDetailFormProps) {
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(categoryDetailFormSchema),
    values: initialValues,
    resetOptions: { keepDirtyValues: true },
  });

  return (
    <FormModal
      {...modal}
      loading={initialValues === undefined && !modal.loadError}
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
    >
      <Form layout="vertical" component={false}>
        {FIELDS.map(({ name, label, placeholder }) => (
          <Controller
            key={name}
            name={name}
            control={control}
            render={({ field, fieldState }) => (
              <Form.Item
                label={label}
                htmlFor={`category-detail-${name}`}
                validateStatus={fieldState.error ? 'error' : undefined}
                help={fieldState.error?.message}
              >
                <Input
                  {...field}
                  value={field.value ?? ''}
                  id={`category-detail-${name}`}
                  placeholder={placeholder}
                />
              </Form.Item>
            )}
          />
        ))}
      </Form>
    </FormModal>
  );
}
