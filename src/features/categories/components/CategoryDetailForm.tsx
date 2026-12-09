import { zodResolver } from '@hookform/resolvers/zod';
import { Form, Input, Select } from 'antd';
import { Controller, useForm } from 'react-hook-form';

import { categoryDetailFormSchema } from '../schemas/category.schema';
import { FormModal } from './FormModal';

import type { CategoryDetailFormValues } from '../schemas/category.schema';
import type { FormModalProps } from './FormModal';

interface CategoryDetailFormProps extends FormModalProps {
  initialValues: CategoryDetailFormValues | undefined;
  /** Shown read-only for context; it is not a form value. */
  parentName: string;
  onSubmit: (values: CategoryDetailFormValues) => void;
}

/** The API keeps sizes as one comma-separated string; the UI shows one chip per size. */
function toSizes(value: string) {
  return value
    .split(',')
    .map((size) => size.trim())
    .filter((size) => size !== '');
}

function fromSizes(sizes: string[]) {
  return [...new Set(sizes.flatMap(toSizes))].join(',');
}

export function CategoryDetailForm({
  initialValues,
  parentName,
  onSubmit,
  ...modal
}: CategoryDetailFormProps) {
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
        <Form.Item label="Loại" htmlFor="category-detail-parent">
          <Input id="category-detail-parent" value={parentName} disabled />
        </Form.Item>

        <Controller
          name="name"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Tên loại chi tiết"
              htmlFor="category-detail-name"
              validateStatus={fieldState.error ? 'error' : undefined}
              help={fieldState.error?.message}
            >
              <Input
                {...field}
                value={field.value ?? ''}
                id="category-detail-name"
                placeholder="Apple Watch Series 10"
              />
            </Form.Item>
          )}
        />

        <Controller
          name="size"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Kích thước"
              htmlFor="category-detail-size"
              validateStatus={fieldState.error ? 'error' : undefined}
              help={fieldState.error?.message}
            >
              <Select
                ref={field.ref}
                id="category-detail-size"
                mode="tags"
                value={toSizes(field.value ?? '')}
                onChange={(sizes: string[]) => field.onChange(fromSizes(sizes))}
                onBlur={field.onBlur}
                tokenSeparators={[',']}
                open={false}
                suffixIcon={null}
                placeholder="42mm, 46mm, 13inch, 15inch"
                style={{ width: '100%' }}
              />
            </Form.Item>
          )}
        />
      </Form>
    </FormModal>
  );
}
