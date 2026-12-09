import { App } from 'antd';
import { useNavigate, useParams } from 'react-router';

import { getActiveSessionId, isActiveSession } from '@/core/auth/session-scope';

import { CategoryForm } from '../components/CategoryForm';
import { useSaveCategory } from '../hooks/useCategoryMutations';
import { useCategories, useCategory } from '../hooks/useCategoryQueries';

const SAVE_ERROR = 'Không lưu được. Vui lòng kiểm tra lại và thử lại.';

/** `categories/them-moi` creates; `categories/:id` shows and edits one category. */
export function CategoryFormPage() {
  const { id = '' } = useParams();

  // A different record gets a fresh form and mutation state.
  return <CategoryFormContent key={id} id={id} />;
}

function CategoryFormContent({ id }: { id: string }) {
  const isNew = id === '';
  const { message } = App.useApp();
  const navigate = useNavigate();
  const recordQuery = useCategory(id);
  // Only needed to propose the next order number for a new category.
  const listQuery = useCategories();
  const mutation = useSaveCategory();
  const record = recordQuery.data;
  const source = isNew ? listQuery : recordQuery;

  const newValues = listQuery.data && {
    code: '',
    name: '',
    img: '',
    order: Math.max(0, ...listQuery.data.map((category) => category.order ?? 0)) + 1,
    isVisible: true,
    isShowHome: false,
  };
  const recordValues = record && {
    code: record.code,
    name: record.name,
    img: record.img ?? '',
    order: record.order ?? 0,
    isVisible: record.status === 1,
    isShowHome: record.is_show_home === 1,
  };

  const backToList = () => void navigate('..', { relative: 'path' });

  return (
    <CategoryForm
      title={isNew ? 'Thêm loại' : 'Chi tiết loại'}
      initialValues={isNew ? newValues : recordValues}
      loadError={source.isError && source.data === undefined}
      saving={mutation.isPending}
      saveError={mutation.isError ? SAVE_ERROR : null}
      onRetry={() => void source.refetch()}
      onCancel={backToList}
      onSubmit={({ isVisible, isShowHome, ...values }) => {
        const sessionId = getActiveSessionId();

        if (sessionId === null || mutation.isPending) {
          return;
        }

        const input = {
          id,
          ...values,
          status: isVisible ? 1 : 0,
          is_show_home: isShowHome ? 1 : 0,
        };

        mutation.mutate(
          { sessionId, input },
          {
            onSuccess: () => {
              if (isActiveSession(sessionId)) {
                void message.success('Đã lưu loại.');
                backToList();
              }
            },
          },
        );
      }}
    />
  );
}
