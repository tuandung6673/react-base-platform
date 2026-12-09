import { App } from 'antd';

import { getActiveSessionId, isActiveSession } from '@/core/auth/session-scope';

import { CategoryDetailForm } from '../components/CategoryDetailForm';
import { useSaveCategoryDetail } from '../hooks/useCategoryMutations';
import { useCategories, useCategoryDetail } from '../hooks/useCategoryQueries';

const SAVE_ERROR = 'Không lưu được. Vui lòng kiểm tra lại và thử lại.';

interface EditorProps {
  /** Empty when creating. */
  id: string;
  onClose: () => void;
}

export function CategoryDetailEditor({
  id,
  categoryId,
  onClose,
}: EditorProps & { categoryId: string }) {
  const { message } = App.useApp();
  const query = useCategoryDetail(id);
  const mutation = useSaveCategoryDetail();
  const record = query.data;
  const parent = useCategories().data?.find((category) => category.id === categoryId);

  const initialValues =
    id === '' ? { name: '', size: '' } : record && { name: record.name, size: record.size ?? '' };

  return (
    <CategoryDetailForm
      title={id ? 'Sửa loại chi tiết' : 'Thêm loại chi tiết'}
      initialValues={initialValues}
      parentName={parent?.name ?? ''}
      loadError={query.isError && record === undefined}
      saving={mutation.isPending}
      saveError={mutation.isError ? SAVE_ERROR : null}
      onRetry={() => void query.refetch()}
      onClose={onClose}
      onSubmit={(values) => {
        const sessionId = getActiveSessionId();

        if (sessionId === null || mutation.isPending) {
          return;
        }

        mutation.mutate(
          { sessionId, input: { id, category_id: categoryId, ...values } },
          {
            onSuccess: () => {
              if (isActiveSession(sessionId)) {
                void message.success('Đã lưu loại chi tiết.');
                onClose();
              }
            },
          },
        );
      }}
    />
  );
}
