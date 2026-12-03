import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { Alert, App, Button, Card, Flex, Typography } from 'antd';
import { useEffect, useRef, useState } from 'react';

import { useAuthStore } from '@/core/auth/auth.store';
import { getActiveSessionId, isActiveSession } from '@/core/auth/session-scope';
import { AppError } from '@/core/error/app-error';

import { UserFormModal } from '../components/UserFormModal';
import { UsersFilter } from '../components/UsersFilter';
import { UsersTable } from '../components/UsersTable';
import { useCreateUser } from '../hooks/useCreateUser';
import { useDeleteUser } from '../hooks/useDeleteUser';
import { useUpdateUser } from '../hooks/useUpdateUser';
import { useUsers } from '../hooks/useUsers';
import { useUsersSearchParams } from '../hooks/useUsersSearchParams';

import type { UserFormValues } from '../schemas/user.schema';
import type { SortOrder, User, UserPageSize, UserSortField, UserStatus } from '../types';

import styles from './UsersPage.module.scss';

const SEARCH_DEBOUNCE_MS = 300;

/** null: closed; { user: null }: create mode; { user }: edit mode. */
type UserModalState = { user: User | null } | null;

function getSaveErrorMessage(error: unknown): string {
  if (error instanceof AppError) {
    // The mock contract signals a duplicate email only through HTTP 409.
    return error.status === 409 ? 'Email already exists.' : error.message;
  }

  return 'Unable to save user.';
}

function getDeleteErrorMessage(error: unknown): string {
  if (error instanceof AppError) {
    if (error.status === 403) {
      return 'You do not have permission to delete this user.';
    }

    if (error.status === 409) {
      return 'This user cannot be deleted because of a conflict.';
    }

    // The request may have reached the server: do not claim the user still exists.
    if (error.kind === 'network' || error.kind === 'timeout') {
      return 'Unable to confirm whether the user was deleted. Please refresh the list before trying again.';
    }

    if (error.kind === 'http' && error.status !== undefined && error.status >= 500) {
      return 'Unable to delete user due to a server error. Please try again.';
    }
  }

  return 'Unable to delete user. Please try again.';
}

interface ConfirmDialogHandle {
  destroy: () => void;
}

export function UsersPage() {
  const { params, updateParams, resetParams } = useUsersSearchParams();
  const usersQuery = useUsers(params);
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  const deleteUserMutation = useDeleteUser();
  const { message, modal } = App.useApp();

  const [modalState, setModalState] = useState<UserModalState>(null);

  // The open delete confirmation. The ref is the synchronous guard against opening a
  // second dialog; the state drives rendering (disabled actions).
  const deleteDialogRef = useRef<ConfirmDialogHandle | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // The confirmation is rendered by the App-level holder, so it outlives this page.
  // Close it without deleting when the session changes or the page unmounts.
  useEffect(() => {
    // Reads the ref at call time on purpose: the dialog open at that moment must close.
    const closeDeleteDialog = () => deleteDialogRef.current?.destroy();

    const unsubscribe = useAuthStore.subscribe((state, previousState) => {
      if (state.sessionId !== previousState.sessionId) {
        closeDeleteDialog();
      }
    });

    return () => {
      unsubscribe();
      closeDeleteDialog();
    };
  }, []);

  const appliedSearch = params.search ?? '';
  const [searchInput, setSearchInput] = useState(appliedSearch);
  const [previousAppliedSearch, setPreviousAppliedSearch] = useState(appliedSearch);

  // Sync the draft with the URL when it changes externally (Back/Forward, reset).
  // A draft that only differs by whitespace is kept so typing is not interrupted.
  if (previousAppliedSearch !== appliedSearch) {
    setPreviousAppliedSearch(appliedSearch);

    if (searchInput.trim() !== appliedSearch) {
      setSearchInput(appliedSearch);
    }
  }

  useEffect(() => {
    const keyword = searchInput.trim();

    if (keyword === appliedSearch) {
      return;
    }

    const timer = setTimeout(() => {
      updateParams({ search: keyword || undefined, page: 1 }, { replace: true });
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchInput, appliedSearch, updateParams]);

  const handleStatusChange = (status: UserStatus | undefined) => {
    updateParams({ status, page: 1 });
  };

  const handlePageChange = (page: number, pageSize: UserPageSize) => {
    updateParams({ page: pageSize === params.pageSize ? page : 1, pageSize });
  };

  const handleSortChange = (sortBy: UserSortField, sortOrder: SortOrder) => {
    updateParams({ sortBy, sortOrder, page: 1 });
  };

  const handleReset = () => {
    setSearchInput('');
    resetParams();
  };

  // Reconcile the page after an authoritative response for the current URL and session:
  // only settled, non-placeholder, successful data for this query key is used.
  const listData = usersQuery.data;
  const isListSettled =
    usersQuery.isSuccess && !usersQuery.isPlaceholderData && !usersQuery.isFetching;

  useEffect(() => {
    if (!isListSettled || listData === undefined) {
      return;
    }

    const lastPage = Math.max(1, Math.ceil(listData.total / params.pageSize));

    if (params.page > lastPage) {
      updateParams({ page: lastPage }, { replace: true });
    }
  }, [isListSettled, listData, params.page, params.pageSize, updateParams]);

  const isSaving = createUserMutation.isPending || updateUserMutation.isPending;
  const isDeleting = deleteUserMutation.isPending || isDeleteDialogOpen;
  const actionsDisabled =
    isSaving ||
    isDeleting ||
    usersQuery.isFetching ||
    usersQuery.isPlaceholderData ||
    usersQuery.isError;

  const handleCreate = () => {
    if (isSaving || isDeleting || modalState !== null || deleteDialogRef.current !== null) {
      return;
    }

    setModalState({ user: null });
  };

  const handleEdit = (user: User) => {
    if (actionsDisabled || modalState !== null || deleteDialogRef.current !== null) {
      return;
    }

    setModalState({ user });
  };

  const handleDelete = (user: User) => {
    if (actionsDisabled || modalState !== null || deleteDialogRef.current !== null) {
      return;
    }

    // Operation scope is fixed when the dialog opens: the session and the record.
    const sessionId = getActiveSessionId();
    const { id, name } = user;

    if (sessionId === null) {
      return;
    }

    const setDialogBusy = (busy: boolean) => {
      dialog.update({
        cancelButtonProps: { disabled: busy },
        keyboard: !busy,
      });
    };

    const dialog = modal.confirm({
      title: 'Delete user',
      content: `Are you sure you want to delete "${name}"? This action cannot be undone.`,
      okText: 'Delete',
      okButtonProps: { danger: true },
      cancelText: 'Cancel',
      autoFocusButton: 'cancel',
      // Resolving closes the dialog; rejecting keeps it open for a retry.
      onOk: async () => {
        if (!isActiveSession(sessionId)) {
          return;
        }

        setDialogBusy(true);

        try {
          await deleteUserMutation.mutateAsync({ sessionId, id });
        } catch (error) {
          if (!isActiveSession(sessionId)) {
            return;
          }

          if (error instanceof AppError && error.status === 404) {
            void message.warning('This user no longer exists. The list has been refreshed.');
            return;
          }

          setDialogBusy(false);
          void message.error(getDeleteErrorMessage(error));
          throw error;
        }

        if (!isActiveSession(sessionId)) {
          return;
        }

        void message.success('User deleted successfully.');
      },
      afterClose: () => {
        if (deleteDialogRef.current === dialog) {
          deleteDialogRef.current = null;
          setIsDeleteDialogOpen(false);
        }
      },
    });

    // Subscribing switches the dialog to "await" mode, so a rejected onOk (kept open
    // for retry) does not surface as an unhandled promise rejection.
    void dialog.then(
      () => undefined,
      () => undefined,
    );

    deleteDialogRef.current = dialog;
    setIsDeleteDialogOpen(true);
  };

  const handleCloseModal = () => {
    if (isSaving) {
      return;
    }

    setModalState(null);
  };

  const handleSubmitUser = async (values: UserFormValues) => {
    // Operation scope is fixed at submission: the session, the mode and the record.
    const sessionId = getActiveSessionId();
    const editingUser = modalState?.user ?? null;

    if (sessionId === null) {
      throw new Error('Your session has expired. Please sign in again.');
    }

    try {
      if (editingUser) {
        await updateUserMutation.mutateAsync({ sessionId, id: editingUser.id, payload: values });
      } else {
        await createUserMutation.mutateAsync({ sessionId, payload: values });
      }
    } catch (error) {
      // A different session now owns the UI: do not report the old operation's result.
      if (!isActiveSession(sessionId)) {
        return;
      }

      throw new Error(getSaveErrorMessage(error), { cause: error });
    }

    if (!isActiveSession(sessionId)) {
      return;
    }

    setModalState(null);
    void message.success(editingUser ? 'User updated successfully.' : 'User created successfully.');
  };

  const hasInitialError = usersQuery.isError && usersQuery.data === undefined;

  return (
    <div className={styles.page}>
      <Flex justify="space-between" align="center" wrap gap={12}>
        <div>
          <Typography.Title level={3} className={styles.title}>
            Users Management
          </Typography.Title>
          <Typography.Text type="secondary">Manage application users</Typography.Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          disabled={isSaving || isDeleting}
          onClick={handleCreate}
        >
          Add User
        </Button>
      </Flex>

      <Card>
        <Flex vertical gap={20}>
          <Flex justify="space-between" wrap gap={12}>
            <UsersFilter
              search={searchInput}
              status={params.status}
              onSearchChange={setSearchInput}
              onStatusChange={handleStatusChange}
              onReset={handleReset}
            />
            <Button
              icon={<ReloadOutlined />}
              loading={usersQuery.isFetching}
              onClick={() => void usersQuery.refetch()}
            >
              Refresh
            </Button>
          </Flex>

          {usersQuery.isError && (
            <Alert
              type="error"
              showIcon
              title="Unable to load users"
              description={usersQuery.error.message}
              action={
                <Button size="small" onClick={() => void usersQuery.refetch()}>
                  Retry
                </Button>
              }
            />
          )}

          {!hasInitialError && (
            <UsersTable
              users={usersQuery.data?.items ?? []}
              total={usersQuery.data?.total ?? 0}
              page={params.page}
              pageSize={params.pageSize}
              sortBy={params.sortBy}
              sortOrder={params.sortOrder}
              loading={usersQuery.isFetching}
              actionsDisabled={actionsDisabled}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
        </Flex>
      </Card>

      <UserFormModal
        open={modalState !== null}
        user={modalState?.user ?? null}
        submitting={isSaving}
        onSubmit={handleSubmitUser}
        onClose={handleCloseModal}
      />
    </div>
  );
}
