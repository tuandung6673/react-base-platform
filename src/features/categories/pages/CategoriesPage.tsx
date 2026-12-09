import { PlusOutlined } from '@ant-design/icons';
import { Alert, App, Button, Card, Flex, Typography } from 'antd';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { getActiveSessionId, isActiveSession } from '@/core/auth/session-scope';

import { CategoriesTable } from '../components/CategoriesTable';
import { useDeleteCategory, useDeleteCategoryDetail } from '../hooks/useCategoryMutations';
import { useCategories, useCategoryDetails } from '../hooks/useCategoryQueries';
import { CategoryDetailEditor } from './CategoryDetailEditor';

/** The detail type being edited in the dialog; an empty id creates one. */
type Editing = { id: string; categoryId: string } | null;

export function CategoriesPage() {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const categoriesQuery = useCategories();
  const detailsQuery = useCategoryDetails();
  const deleteCategory = useDeleteCategory();
  const deleteDetail = useDeleteCategoryDetail();
  const [editing, setEditing] = useState<Editing>(null);

  const categories = categoriesQuery.data ?? [];

  const remove = async (mutation: typeof deleteCategory, id: string) => {
    const sessionId = getActiveSessionId();

    if (sessionId === null) {
      return;
    }

    try {
      await mutation.mutateAsync({ sessionId, input: id });
    } catch {
      if (isActiveSession(sessionId)) {
        void message.error('Không xoá được. Vui lòng thử lại.');
      }
      return;
    }

    if (isActiveSession(sessionId)) {
      void message.success('Đã xoá.');
    }
  };

  return (
    <Flex vertical gap={16}>
      <Flex justify="space-between" align="center" wrap gap={12}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Loại sản phẩm
        </Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => void navigate('them-moi')}>
          Thêm loại
        </Button>
      </Flex>

      {(categoriesQuery.isError || detailsQuery.isError) && (
        <Alert
          type="error"
          showIcon
          title="Không tải được danh sách loại."
          action={
            <Button
              size="small"
              onClick={() => {
                void categoriesQuery.refetch();
                void detailsQuery.refetch();
              }}
            >
              Thử lại
            </Button>
          }
        />
      )}

      {!(categoriesQuery.isError && categoriesQuery.data === undefined) && (
        <Card>
          <CategoriesTable
            categories={categories}
            details={detailsQuery.data ?? []}
            loading={categoriesQuery.isPending}
            detailsLoading={detailsQuery.isPending}
            onEdit={(category) => void navigate(encodeURIComponent(category.id))}
            onDelete={(category) => remove(deleteCategory, category.id)}
            onAddDetail={(category) => setEditing({ id: '', categoryId: category.id })}
            onEditDetail={(detail) => setEditing({ id: detail.id, categoryId: detail.category_id })}
            onDeleteDetail={(detail) => remove(deleteDetail, detail.id)}
          />
        </Card>
      )}

      {editing && (
        <CategoryDetailEditor
          id={editing.id}
          categoryId={editing.categoryId}
          onClose={() => setEditing(null)}
        />
      )}
    </Flex>
  );
}
