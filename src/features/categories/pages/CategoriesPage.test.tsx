import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw/http';
import { Routes, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';

import { env } from '@/core/config/env';

import { server } from '../../../../mocks/server';
import { recordRequests } from '../../../../tests/msw-utils';
import { renderWithProviders, TEST_ACCESS_TOKEN } from '../../../../tests/render-with-providers';
import { categoriesRoutes } from '../routes';

const LIST_URL = `${env.apiBaseUrl}/Category/GetCategoryList`;

function LocationProbe() {
  return <output data-testid="location">{useLocation().pathname}</output>;
}

function renderPage(url = '/categories') {
  return renderWithProviders(
    <>
      <Routes>{categoriesRoutes}</Routes>
      <LocationProbe />
    </>,
    { authenticated: true, initialEntries: [url] },
  );
}

const currentPath = () => screen.getByTestId('location').textContent;

/** Records the JSON bodies posted to the given path. */
function captureBodies(path: string) {
  const bodies: unknown[] = [];

  server.use(
    http.post(`${env.apiBaseUrl}${path}`, async ({ request }) => {
      bodies.push(await request.json());
      return HttpResponse.json({ statusCode: 200, status: 'success', data: null });
    }),
  );

  return bodies;
}

describe('CategoriesPage', () => {
  it('lists categories and reveals only their own detail types on expand', async () => {
    const recorder = recordRequests();
    const { user } = renderPage();

    await screen.findByText('Watch');
    expect(screen.queryByText('Apple Watch Series 10')).not.toBeInTheDocument();

    const [expand] = screen.getAllByRole('button', { name: 'Expand row' });
    if (!expand) {
      throw new Error('Expand button not found');
    }
    await user.click(expand);

    expect(await screen.findByText('Apple Watch Series 10')).toBeInTheDocument();
    expect(screen.queryByText('iPad Air')).not.toBeInTheDocument();

    const [details] = recorder.find('GET', '/GetCategoryDetailList');
    expect(details?.url.searchParams.get('screen')).toBe('admin');
    expect(details?.authorization).toBe(`Bearer ${TEST_ACCESS_TOKEN}`);
    recorder.stop();
  });

  it('shows the empty state', async () => {
    server.use(
      http.get(LIST_URL, () =>
        HttpResponse.json({ statusCode: 200, status: 'success', data: { data: [] } }),
      ),
    );
    renderPage();

    expect(await screen.findByText('Chưa có loại sản phẩm')).toBeInTheDocument();
  });

  it('shows an error and recovers on retry', async () => {
    server.use(http.get(LIST_URL, () => new HttpResponse(null, { status: 500 })));
    const { user } = renderPage();

    await screen.findByText('Không tải được danh sách loại.');
    server.resetHandlers();
    await user.click(screen.getByRole('button', { name: 'Thử lại' }));

    expect(await screen.findByText('Watch')).toBeInTheDocument();
  });

  it('validates, then creates a category with an empty id', async () => {
    const bodies = captureBodies('/Category/PostCategory');
    const { user } = renderPage();
    await screen.findByText('Watch');

    await user.click(screen.getByRole('button', { name: /Thêm loại$/ }));
    await waitFor(() => expect(currentPath()).toBe('/categories/them-moi'));
    await screen.findByLabelText('Mã loại');
    await user.click(screen.getByRole('button', { name: 'Lưu' }));

    expect(await screen.findByText('Vui lòng nhập mã loại.')).toBeInTheDocument();
    expect(bodies).toHaveLength(0);

    await user.type(screen.getByLabelText('Mã loại'), 'airpods');
    await user.type(screen.getByLabelText('Tên loại'), 'Airpods');
    await user.click(screen.getByRole('button', { name: 'Lưu' }));

    expect(await screen.findByText('Đã lưu loại.')).toBeInTheDocument();
    await waitFor(() => expect(currentPath()).toBe('/categories'));
    expect(bodies).toEqual([
      { id: '', code: 'airpods', name: 'Airpods', img: '', order: 3, status: 1, is_show_home: 0 },
    ]);
  });

  it('updates the preview when a link is pasted and offers an image picker', async () => {
    const { user } = renderPage('/categories/them-moi');
    const link = await screen.findByLabelText('Đường dẫn ảnh');
    expect(screen.getByText('Chưa có ảnh')).toBeInTheDocument();

    await user.click(link);
    await user.paste('https://example.com/watch.png');
    expect(await screen.findByRole('img', { name: 'Xem trước ảnh' })).toHaveAttribute(
      'src',
      'https://example.com/watch.png',
    );

    await user.click(screen.getByRole('button', { name: 'Chọn ảnh' }));
    const dialog = within(await screen.findByRole('dialog'));
    expect(dialog.getByRole('tab', { name: 'Chọn từ Firebase' })).toBeInTheDocument();
    expect(dialog.getByText('Đang phát triển')).toBeInTheDocument();
    await user.click(dialog.getByRole('tab', { name: 'Chọn từ máy' }));
    expect(await dialog.findByText('Bấm hoặc kéo thả ảnh vào đây')).toBeInTheDocument();
  });

  it('loads the record before editing and sends its id', async () => {
    const bodies = captureBodies('/Category/PostCategory');
    const { user } = renderPage();
    await screen.findByText('Watch');

    await user.click(screen.getByRole('button', { name: 'Sửa Watch' }));
    await waitFor(() => expect(currentPath()).toBe('/categories/c1'));
    const name = await screen.findByLabelText('Tên loại');
    expect(name).toHaveValue('Watch');

    await user.clear(name);
    await user.type(name, 'Apple Watch');
    await user.click(screen.getByRole('button', { name: 'Lưu' }));

    await waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]).toMatchObject({ id: 'c1', name: 'Apple Watch', is_show_home: 1 });
  });

  it('adds a detail type under the chosen category', async () => {
    const bodies = captureBodies('/CategoryDetail/PostCategoryDetail');
    const { user } = renderPage();
    await screen.findByText('Watch');

    await user.click(screen.getByRole('button', { name: 'Thêm loại chi tiết cho iPad' }));
    const dialog = within(await screen.findByRole('dialog'));
    const parent = dialog.getByLabelText('Loại');
    expect(parent).toHaveValue('iPad');
    expect(parent).toBeDisabled();
    await user.type(dialog.getByLabelText('Tên loại chi tiết'), 'iPad Pro');
    await user.click(dialog.getByRole('button', { name: 'Lưu' }));

    await waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]).toEqual({ id: '', category_id: 'c2', name: 'iPad Pro', size: '' });
  });

  it('turns each entered size into a chip and sends them comma-separated', async () => {
    const bodies = captureBodies('/CategoryDetail/PostCategoryDetail');
    const { user } = renderPage();
    await screen.findByText('Watch');

    await user.click(screen.getByRole('button', { name: 'Thêm loại chi tiết cho iPad' }));
    const dialog = within(await screen.findByRole('dialog'));
    await user.type(dialog.getByLabelText('Tên loại chi tiết'), 'iPad Pro');
    const size = dialog.getByLabelText('Kích thước');
    await user.type(size, '11inch{Enter}');
    await user.type(size, '13inch{Enter}');

    expect(dialog.getByTitle('11inch')).toBeInTheDocument();
    expect(dialog.getByTitle('13inch')).toBeInTheDocument();
    // Enter adds a chip and must not submit the form.
    expect(bodies).toHaveLength(0);

    await user.click(dialog.getByRole('button', { name: 'Lưu' }));

    await waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]).toMatchObject({ size: '11inch,13inch' });
  });

  it('shows the parent category when editing a detail type', async () => {
    const { user } = renderPage();
    await screen.findByText('Watch');
    const [expand] = screen.getAllByRole('button', { name: 'Expand row' });
    if (!expand) {
      throw new Error('Expand button not found');
    }
    await user.click(expand);

    await user.click(await screen.findByRole('button', { name: 'Sửa Apple Watch Series 10' }));
    const dialog = within(await screen.findByRole('dialog'));

    expect(await dialog.findByLabelText('Loại')).toHaveValue('Watch');
    expect(dialog.getByLabelText('Loại')).toBeDisabled();
    expect(dialog.getByTitle('42mm')).toBeInTheDocument();
  });

  it('deletes only after confirmation', async () => {
    const recorder = recordRequests();
    const { user } = renderPage();
    await screen.findByText('Watch');

    await user.click(screen.getByRole('button', { name: 'Xoá Watch' }));
    await screen.findByText('Xoá "Watch"?');
    expect(recorder.find('DELETE', '/DeleteCategory')).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: 'Xoá' }));

    expect(await screen.findByText('Đã xoá.')).toBeInTheDocument();
    const [request] = recorder.find('DELETE', '/DeleteCategory');
    expect(request?.url.searchParams.get('id')).toBe('c1');
    recorder.stop();
  });

  it('reports a failure returned inside an HTTP 200 response', async () => {
    server.use(
      http.post(`${env.apiBaseUrl}/Category/PostCategory`, () =>
        HttpResponse.json({ statusCode: 400, status: 'error', message: 'internal detail' }),
      ),
    );
    const { user } = renderPage();
    await screen.findByText('Watch');

    await user.click(screen.getByRole('button', { name: 'Sửa Watch' }));
    await waitFor(() => expect(currentPath()).toBe('/categories/c1'));
    await screen.findByLabelText('Tên loại');
    await user.click(screen.getByRole('button', { name: 'Lưu' }));

    expect(await screen.findByText(/Không lưu được/)).toBeInTheDocument();
    expect(screen.queryByText('internal detail')).not.toBeInTheDocument();
  });

  it('opens a category directly from its URL and returns to the list on cancel', async () => {
    const { user } = renderPage('/categories/c2');

    expect(await screen.findByLabelText('Tên loại')).toHaveValue('iPad');
    await user.click(screen.getByRole('button', { name: 'Huỷ' }));

    expect(await screen.findByText('Watch')).toBeInTheDocument();
    expect(currentPath()).toBe('/categories');
  });

  it('shows a load error with a way back for an unknown id', async () => {
    const { user } = renderPage('/categories/missing');

    expect(await screen.findByText('Không tải được dữ liệu.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Quay lại' }));

    await waitFor(() => expect(currentPath()).toBe('/categories'));
  });
});
