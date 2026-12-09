import { z } from 'zod';

import { assertApiSuccess, unwrapApiResponse } from '@/core/http/api-response';
import { httpClient } from '@/core/http/http-client';

import { categoryDetailSchema, categorySchema } from '../schemas/category.schema';

import type { Category, CategoryDetail } from '../schemas/category.schema';
import type { SaveCategoryDetailRequest, SaveCategoryRequest } from '../types';

async function get<T>(
  url: string,
  params: Record<string, string>,
  schema: z.ZodType<T>,
  signal?: AbortSignal,
): Promise<T> {
  const response = await httpClient.get<unknown>(url, { params, signal });

  return unwrapApiResponse(response.data, schema);
}

export async function getCategories(signal?: AbortSignal): Promise<Category[]> {
  const page = await get(
    '/Category/GetCategoryList',
    { filter: '' },
    z.object({ data: z.array(categorySchema) }),
    signal,
  );

  return page.data;
}

export async function getCategoryDetails(signal?: AbortSignal): Promise<CategoryDetail[]> {
  const page = await get(
    '/CategoryDetail/GetCategoryDetailList',
    { category_code: '', screen: 'admin' },
    z.object({ data: z.array(categoryDetailSchema) }),
    signal,
  );

  return page.data;
}

export function getCategory(id: string, signal?: AbortSignal): Promise<Category> {
  return get('/Category/GetCategoryDetail', { id }, categorySchema, signal);
}

export function getCategoryDetail(id: string, signal?: AbortSignal): Promise<CategoryDetail> {
  return get('/CategoryDetail/GetCategoryDetailDetail', { id }, categoryDetailSchema, signal);
}

export async function saveCategory(payload: SaveCategoryRequest): Promise<void> {
  const response = await httpClient.post<unknown>('/Category/PostCategory', payload);
  assertApiSuccess(response.data);
}

export async function saveCategoryDetail(payload: SaveCategoryDetailRequest): Promise<void> {
  const response = await httpClient.post<unknown>('/CategoryDetail/PostCategoryDetail', payload);
  assertApiSuccess(response.data);
}

export async function deleteCategory(id: string): Promise<void> {
  const response = await httpClient.delete<unknown>('/Category/DeleteCategory', {
    params: { id },
  });
  assertApiSuccess(response.data);
}

export async function deleteCategoryDetail(id: string): Promise<void> {
  const response = await httpClient.delete<unknown>('/CategoryDetail/DeleteCategoryDetail', {
    params: { id },
  });
  assertApiSuccess(response.data);
}
