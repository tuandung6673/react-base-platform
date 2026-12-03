import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Button, Flex, Form, Input, Select } from 'antd';
import { useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { userSchema } from '../schemas/user.schema';

import type { FormEvent } from 'react';
import type { UserFormValues } from '../schemas/user.schema';
import type { UserRole, UserStatus } from '../types';

const ROLE_OPTIONS: { label: string; value: UserRole }[] = [
  { label: 'User', value: 'user' },
  { label: 'Administrator', value: 'admin' },
];

const STATUS_OPTIONS: { label: string; value: UserStatus }[] = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
];

const DEFAULT_SUBMIT_ERROR = 'Unable to save user.';

interface UserFormProps {
  initialValues: UserFormValues;
  submitting: boolean;
  submitLabel: string;
  onSubmit: (values: UserFormValues) => Promise<void>;
  onCancel: () => void;
  /** Called synchronously when a submission (validation + request) starts and ends. */
  onBusyChange?: (busy: boolean) => void;
}

export function UserForm({
  initialValues,
  submitting,
  submitLabel,
  onSubmit,
  onCancel,
  onBusyChange,
}: UserFormProps) {
  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: initialValues,
    mode: 'onBlur',
  });

  // Synchronous guard: state updates are asynchronous, so rapid clicks or
  // repeated Enter presses could otherwise start more than one submission.
  const inFlightRef = useRef(false);

  const busy = submitting || isSubmitting;

  const submitValidValues = async (values: UserFormValues) => {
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
              htmlFor="user-form-name"
              required
              validateStatus={fieldState.error ? 'error' : undefined}
              help={fieldState.error?.message}
            >
              <Input
                {...field}
                id="user-form-name"
                placeholder="Enter user name"
                autoComplete="off"
                disabled={busy}
                aria-invalid={fieldState.invalid}
              />
            </Form.Item>
          )}
        />

        <Controller
          name="email"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Email"
              htmlFor="user-form-email"
              required
              validateStatus={fieldState.error ? 'error' : undefined}
              help={fieldState.error?.message}
            >
              <Input
                {...field}
                id="user-form-email"
                type="email"
                placeholder="Enter email address"
                autoComplete="off"
                disabled={busy}
                aria-invalid={fieldState.invalid}
              />
            </Form.Item>
          )}
        />

        <Controller
          name="role"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Role"
              htmlFor="user-form-role"
              required
              validateStatus={fieldState.error ? 'error' : undefined}
              help={fieldState.error?.message}
            >
              <Select<UserRole>
                {...field}
                id="user-form-role"
                options={ROLE_OPTIONS}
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
              htmlFor="user-form-status"
              required
              validateStatus={fieldState.error ? 'error' : undefined}
              help={fieldState.error?.message}
            >
              <Select<UserStatus>
                {...field}
                id="user-form-status"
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
