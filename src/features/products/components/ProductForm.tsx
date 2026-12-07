import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Button, Flex, Form, Input, InputNumber, Select } from 'antd';
import { useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { productSchema } from '../schemas/product.schema';

import type { FormEvent } from 'react';
import type { ProductFormValues } from '../schemas/product.schema';
import type { ProductStatus } from '../types';

const STATUS_OPTIONS: { label: string; value: ProductStatus }[] = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
];

const DEFAULT_SUBMIT_ERROR = 'Unable to save product.';

interface ProductFormProps {
  initialValues: ProductFormValues;
  submitting: boolean;
  submitLabel: string;
  onSubmit: (values: ProductFormValues) => Promise<void>;
  onCancel: () => void;
  /** Called synchronously when a submission (validation + request) starts and ends. */
  onBusyChange?: (busy: boolean) => void;
}

export function ProductForm({
  initialValues,
  submitting,
  submitLabel,
  onSubmit,
  onCancel,
  onBusyChange,
}: ProductFormProps) {
  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: initialValues,
    mode: 'onBlur',
  });

  // Synchronous guard: state updates are asynchronous, so rapid clicks or
  // repeated Enter presses could otherwise start more than one submission.
  const inFlightRef = useRef(false);

  const busy = submitting || isSubmitting;

  const submitValidValues = async (values: ProductFormValues) => {
    clearErrors('root');

    try {
      await onSubmit(values);
    } catch (error) {
      setError('root', {
        type: 'submit',
        message: error instanceof Error && error.message ? error.message : DEFAULT_SUBMIT_ERROR,
      });
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (inFlightRef.current) {
      return;
    }

    inFlightRef.current = true;
    onBusyChange?.(true);

    void handleSubmit(submitValidValues)().finally(() => {
      inFlightRef.current = false;
      onBusyChange?.(false);
    });
  };

  return (
    <form noValidate onSubmit={handleFormSubmit}>
      <Form layout="vertical" component={false}>
        {errors.root?.message && (
          <Alert type="error" showIcon title={errors.root.message} style={{ marginBottom: 16 }} />
        )}

        <Controller
          name="name"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Name"
              htmlFor="product-form-name"
              required
              validateStatus={fieldState.error ? 'error' : undefined}
              help={fieldState.error?.message}
            >
              <Input
                {...field}
                id="product-form-name"
                placeholder="Enter product name"
                autoComplete="off"
                disabled={busy}
                aria-invalid={fieldState.invalid}
              />
            </Form.Item>
          )}
        />

        <Controller
          name="code"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Code"
              htmlFor="product-form-code"
              required
              validateStatus={fieldState.error ? 'error' : undefined}
              help={fieldState.error?.message}
            >
              <Input
                {...field}
                id="product-form-code"
                placeholder="e.g. SKU-001"
                autoComplete="off"
                disabled={busy}
                aria-invalid={fieldState.invalid}
              />
            </Form.Item>
          )}
        />

        <Controller
          name="price"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Price"
              htmlFor="product-form-price"
              required
              validateStatus={fieldState.error ? 'error' : undefined}
              help={fieldState.error?.message}
            >
              <InputNumber
                {...field}
                id="product-form-price"
                placeholder="Enter price"
                min={0}
                precision={0}
                style={{ width: '100%' }}
                disabled={busy}
                aria-invalid={fieldState.invalid}
              />
            </Form.Item>
          )}
        />

        <Controller
          name="status"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Status"
              htmlFor="product-form-status"
              required
              validateStatus={fieldState.error ? 'error' : undefined}
              help={fieldState.error?.message}
            >
              <Select<ProductStatus>
                {...field}
                id="product-form-status"
                options={STATUS_OPTIONS}
                disabled={busy}
                aria-invalid={fieldState.invalid}
              />
            </Form.Item>
          )}
        />

        <Flex justify="end" gap={8}>
          <Button onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button type="primary" htmlType="submit" loading={busy}>
            {submitLabel}
          </Button>
        </Flex>
      </Form>
    </form>
  );
}
