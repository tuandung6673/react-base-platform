import { http, HttpResponse } from 'msw/http';

import { env } from '@/core/config/env';

import { categoriesData, categoryDetailsData } from '../data/categories.data';

const base = env.apiBaseUrl.replace(/\/+$/, '');

const success = (data: unknown) =>
  HttpResponse.json({ statusCode: 200, message: null, status: 'success', data });

const list = (data: unknown[]) => success({ recordsTotal: 0, recordsFiltered: data.length, data });

const find = (items: { id: string }[], request: Request) => {
  const item = items.find(({ id }) => id === new URL(request.url).searchParams.get('id'));

  return item ? success(item) : new HttpResponse(null, { status: 404 });
};

// Stateless: tests assert on the requests that were sent.
export const categoriesHandlers = [
  http.get(`${base}/Category/GetCategoryList`, () => list(categoriesData)),
  http.get(`${base}/Category/GetCategoryDetail`, ({ request }) => find(categoriesData, request)),
  http.post(`${base}/Category/PostCategory`, () => success(null)),
  http.delete(`${base}/Category/DeleteCategory`, () => success(null)),
  http.get(`${base}/CategoryDetail/GetCategoryDetailList`, () => list(categoryDetailsData)),
  http.get(`${base}/CategoryDetail/GetCategoryDetailDetail`, ({ request }) =>
    find(categoryDetailsData, request),
  ),
  http.post(`${base}/CategoryDetail/PostCategoryDetail`, () => success(null)),
  http.delete(`${base}/CategoryDetail/DeleteCategoryDetail`, () => success(null)),
];
