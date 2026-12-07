import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { Alert, App, Button, Card, Flex, Typography } from 'antd';
import { useEffect, useRef, useState } from 'react';

import { useAuthStore } from '@/core/auth/auth.store';
import { getActiveSessionId, isActiveSession } from '@/core/auth/session-scope';
import { AppError } from '@/core/error/app-error';

import { ProductFormModal } from '../components/ProductFormModal';
import { ProductsFilter } from '../components/ProductsFilter';
import { ProductsTable } from '../components/ProductsTable';
import { useCreateProduct } from '../hooks/useCreateProduct';
import { useDeleteProduct } from '../hooks/useDeleteProduct';
import { useProducts } from '../hooks/useProducts';
import { useProductsSearchParams } from '../hooks/useProductsSearchParams';
import { useUpdateProduct } from '../hooks/useUpdateProduct';

import type { ProductFormValues } from '../schemas/product.schema';
import type {
  Product,
  ProductPageSize,
  ProductSortField,
  ProductStatus,
  SortOrder,
} from '../types';

import styles from './ProductsPage.module.scss';

const SEARCH_DEBOUNCE_MS = 300;

/** null: closed; { product: null }: create mode; { product }: edit mode. */
type ProductModalState = { product: Product | null } | null;

function getSaveErrorMessage(error: unknown): string {
  if (error instanceof AppError) {
    // The mock contract signals a duplicate product code only through HTTP 409.
    return error.status === 409 ? 'Product code already exists.' : error.message;
  }

  return 'Unable to save product.';
}

function getDeleteErrorMessage(error: unknown): string {
  if (error instanceof AppError) {
    if (error.status === 403) {
      return 'You do not have permission to delete this product.';
    }

    if (error.status === 409) {
      return 'This product cannot be deleted because of a conflict.';
    }

    // The request may have reached the server: do not claim the product still exists.
    if (error.kind === 'network' || error.kind === 'timeout') {
      return 'Unable to confirm whether the product was deleted. Please refresh the list before trying again.';
    }

    if (error.kind === 'http' && error.status !== undefined && error.status >= 500) {
      return 'Unable to delete product due to a server error. Please try again.';
    }
  }

  return 'Unable to delete product. Please try again.';
}

interface ConfirmDialogHandle {
  destroy: () => void;
}

export function ProductsPage() {
  const { params, updateParams, resetParams } = useProductsSearchParams();
  const productsQuery = useProducts(params);
  const createProductMutation = useCreateProduct();
  const updateProductMutation = useUpdateProduct();
  const deleteProductMutation = useDeleteProduct();
  const { message, modal } = App.useApp();

  const [modalState, setModalState] = useState<ProductModalState>(null);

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

  const handleStatusChange = (status: ProductStatus | undefined) => {
    updateParams({ status, page: 1 });
  };

  const handlePageChange = (page: number, pageSize: ProductPageSize) => {
    updateParams({ page: pageSize === params.pageSize ? page : 1, pageSize });
  };

  const handleSortChange = (sortBy: ProductSortField, sortOrder: SortOrder) => {
    updateParams({ sortBy, sortOrder, page: 1 });
  };

  const handleReset = () => {
    setSearchInput('');
    resetParams();
  };

  // Reconcile the page after an authoritative response for the current URL and session:
  // only settled, non-placeholder, successful data for this query key is used.
  const listData = productsQuery.data;
  const isListSettled =
    productsQuery.isSuccess && !productsQuery.isPlaceholderData && !productsQuery.isFetching;

  useEffect(() => {
    if (!isListSettled || listData === undefined) {
      return;
    }

    const lastPage = Math.max(1, Math.ceil(listData.total / params.pageSize));

    if (params.page > lastPage) {
      updateParams({ page: lastPage }, { replace: true });
    }
  }, [isListSettled, listData, params.page, params.pageSize, updateParams]);

  const isSaving = createProductMutation.isPending || updateProductMutation.isPending;
  const isDeleting = deleteProductMutation.isPending || isDeleteDialogOpen;
  const actionsDisabled =
    isSaving ||
    isDeleting ||
    productsQuery.isFetching ||
    productsQuery.isPlaceholderData ||
    productsQuery.isError;

  const handleCreate = () => {
    if (isSaving || isDeleting || modalState !== null || deleteDialogRef.current !== null) {
      return;
    }

    setModalState({ product: null });
  };

  const handleEdit = (product: Product) => {
    if (actionsDisabled || modalState !== null || deleteDialogRef.current !== null) {
      return;
    }

    setModalState({ product });
  };

  const handleDelete = (product: Product) => {
    if (actionsDisabled || modalState !== null || deleteDialogRef.current !== null) {
      return;
    }

    // Operation scope is fixed when the dialog opens: the session and the record.
    const sessionId = getActiveSessionId();
    const { id, name } = product;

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
      title: 'Delete product',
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
          await deleteProductMutation.mutateAsync({ sessionId, id });
        } catch (error) {
          if (!isActiveSession(sessionId)) {
            return;
          }

          if (error instanceof AppError && error.status === 404) {
            void message.warning('This product no longer exists. The list has been refreshed.');
            return;
          }

          setDialogBusy(false);
          void message.error(getDeleteErrorMessage(error));
          throw error;
        }

        if (!isActiveSession(sessionId)) {
          return;
        }

        void message.success('Product deleted successfully.');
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

  const handleSubmitProduct = async (values: ProductFormValues) => {
    // Operation scope is fixed at submission: the session, the mode and the record.
    const sessionId = getActiveSessionId();
    const editingProduct = modalState?.product ?? null;

    if (sessionId === null) {
      throw new Error('Your session has expired. Please sign in again.');
    }

    try {
      if (editingProduct) {
        await updateProductMutation.mutateAsync({
          sessionId,
          id: editingProduct.id,
          payload: values,
        });
      } else {
        await createProductMutation.mutateAsync({ sessionId, payload: values });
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
    void message.success(
      editingProduct ? 'Product updated successfully.' : 'Product created successfully.',
    );
  };

  const hasInitialError = productsQuery.isError && productsQuery.data === undefined;

  return (
    <div className={styles.page}>
      <Flex justify="space-between" align="center" wrap gap={12}>
        <div>
          <Typography.Title level={3} className={styles.title}>
            Products Management
          </Typography.Title>
          <Typography.Text type="secondary">Manage application products</Typography.Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          disabled={isSaving || isDeleting}
          onClick={handleCreate}
        >
          Add Product
        </Button>
      </Flex>

      <Card>
        <Flex vertical gap={20}>
          <Flex justify="space-between" wrap gap={12}>
            <ProductsFilter
              search={searchInput}
              status={params.status}
              onSearchChange={setSearchInput}
              onStatusChange={handleStatusChange}
              onReset={handleReset}
            />
            <Button
              icon={<ReloadOutlined />}
              loading={productsQuery.isFetching}
              onClick={() => productsQuery.refetch()}
            >
              Refresh
            </Button>
          </Flex>

          {productsQuery.isError && (
            <Alert
              type="error"
              showIcon
              title="Unable to load products"
              description={productsQuery.error.message}
              action={
                <Button size="small" onClick={() => void productsQuery.refetch()}>
                  Retry
                </Button>
              }
            />
          )}

          {!hasInitialError && (
            <ProductsTable
              products={productsQuery.data?.items ?? []}
              total={productsQuery.data?.total ?? 0}
              page={params.page}
              pageSize={params.pageSize}
              sortBy={params.sortBy}
              sortOrder={params.sortOrder}
              loading={productsQuery.isFetching}
              actionsDisabled={actionsDisabled}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
        </Flex>
      </Card>

      <ProductFormModal
        open={modalState !== null}
        product={modalState?.product ?? null}
        submitting={isSaving}
        onSubmit={handleSubmitProduct}
        onClose={handleCloseModal}
      />
    </div>
  );
}
