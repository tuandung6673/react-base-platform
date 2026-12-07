import { httpClient } from '@/core/http/http-client';

import type {
  CreateProductRequest,
  Product,
  ProductsQueryParams,
  ProductsResponse,
  UpdateProductRequest,
} from '../types';

const PRODUCTS_ENDPOINT = '/products';

export async function getProducts(
  params: ProductsQueryParams,
  signal?: AbortSignal,
): Promise<ProductsResponse> {
  const response = await httpClient.get<ProductsResponse>(PRODUCTS_ENDPOINT, {
    params,
    signal,
  });

  return response.data;
}

export async function createProduct(payload: CreateProductRequest): Promise<Product> {
  const response = await httpClient.post<Product>(PRODUCTS_ENDPOINT, payload);

  return response.data;
}

export async function updateProduct(id: string, payload: UpdateProductRequest): Promise<Product> {
  const response = await httpClient.put<Product>(
    `${PRODUCTS_ENDPOINT}/${encodeURIComponent(id)}`,
    payload,
  );

  return response.data;
}

export async function deleteProduct(id: string): Promise<void> {
  await httpClient.delete(`${PRODUCTS_ENDPOINT}/${encodeURIComponent(id)}`);
}
