import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { z } from 'zod';

import { env } from '@/core/config/env';
import { productSchema } from '@/features/products/schemas/product.schema';

import { PRODUCT_SORT_FIELDS, PRODUCT_STATUSES } from '@/features/products/types';

import type { Product, ProductsResponse } from '@/features/products/types';

import { productsData } from '../data/products.data';

const BASE_URL = `${env.apiBaseUrl.replace(/\/+$/, '')}/products`;

// Simulated latency for the browser mock; tests run without delay.
const RESPONSE_DELAY = import.meta.env.MODE === 'test' ? 0 : 500;

const productsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),

  pageSize: z.coerce
    .number()
    .pipe(z.union([z.literal(10), z.literal(20), z.literal(50)]))
    .default(10),

  search: z.string().trim().default(''),

  status: z.enum(PRODUCT_STATUSES).optional(),

  sortBy: z.enum(PRODUCT_SORT_FIELDS).default('createdAt'),

  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

let products = productsData.map((product) => ({ ...product }));

/** Restores the mutable mock database to the seed data. Used by tests. */
export function resetMockProducts() {
  products = productsData.map((product) => ({ ...product }));
}

function isAuthenticated(request: Request): boolean {
  return request.headers.get('Authorization') === 'Bearer demo-access-token';
}

function unauthorizedResponse() {
  return HttpResponse.json(
    {
      code: 'UNAUTHORIZED',
      message: 'Authentication is required.',
    },
    { status: 401 },
  );
}

function notFoundResponse() {
  return HttpResponse.json(
    {
      code: 'PRODUCT_NOT_FOUND',
      message: 'Product not found.',
    },
    { status: 404 },
  );
}

function validationErrorResponse() {
  return HttpResponse.json(
    {
      code: 'VALIDATION_ERROR',
      message: 'Invalid product data.',
    },
    { status: 422 },
  );
}

function codeExists(code: string, excludedId?: string) {
  return products.some((product) => product.code === code && product.id !== excludedId);
}

function codeConflictResponse() {
  return HttpResponse.json(
    {
      code: 'PRODUCT_CODE_ALREADY_EXISTS',
      message: 'Product code already exists.',
    },
    { status: 409 },
  );
}

function compareProducts(a: Product, b: Product, sortBy: (typeof PRODUCT_SORT_FIELDS)[number]) {
  if (sortBy === 'price') {
    return a.price - b.price;
  }

  return a[sortBy].localeCompare(b[sortBy]);
}

export const productsHandlers = [
  // GET /products
  http.get(BASE_URL, async ({ request }) => {
    await delay(RESPONSE_DELAY);

    if (!isAuthenticated(request)) {
      return unauthorizedResponse();
    }

    const url = new URL(request.url);

    const result = productsQuerySchema.safeParse(Object.fromEntries(url.searchParams));

    if (!result.success) {
      return HttpResponse.json(
        {
          code: 'INVALID_QUERY_PARAMS',
          message: 'Invalid query parameters.',
        },
        { status: 400 },
      );
    }

    const { page, pageSize, search, status, sortBy, sortOrder } = result.data;

    const keyword = search.toLowerCase();

    const filteredProducts = products.filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(keyword);

      const matchesStatus = !status || product.status === status;

      return matchesSearch && matchesStatus;
    });

    const sortedProducts = filteredProducts.sort((a, b) => {
      const comparison = compareProducts(a, b, sortBy);

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    const startIndex = (page - 1) * pageSize;

    const items = sortedProducts.slice(startIndex, startIndex + pageSize);

    const response: ProductsResponse = {
      items,
      total: filteredProducts.length,
      page,
      pageSize,
    };

    return HttpResponse.json(response);
  }),

  // POST /products
  http.post(BASE_URL, async ({ request }) => {
    await delay(RESPONSE_DELAY);

    if (!isAuthenticated(request)) {
      return unauthorizedResponse();
    }

    const body: unknown = await request.json().catch(() => undefined);

    const result = productSchema.safeParse(body);

    if (!result.success) {
      return validationErrorResponse();
    }

    if (codeExists(result.data.code)) {
      return codeConflictResponse();
    }

    const now = new Date().toISOString();

    const newProduct: Product = {
      id: crypto.randomUUID(),
      ...result.data,
      createdAt: now,
      updatedAt: now,
    };

    products.push(newProduct);

    return HttpResponse.json(newProduct, {
      status: 201,
    });
  }),

  // PUT /products/:id
  http.put(`${BASE_URL}/:id`, async ({ request, params }) => {
    await delay(RESPONSE_DELAY);

    if (!isAuthenticated(request)) {
      return unauthorizedResponse();
    }

    const existingProduct = products.find((product) => product.id === params.id);

    if (!existingProduct) {
      return notFoundResponse();
    }

    const body: unknown = await request.json().catch(() => undefined);

    const result = productSchema.safeParse(body);

    if (!result.success) {
      return validationErrorResponse();
    }

    if (codeExists(result.data.code, existingProduct.id)) {
      return codeConflictResponse();
    }

    const updatedProduct: Product = {
      ...existingProduct,
      ...result.data,
      updatedAt: new Date().toISOString(),
    };

    products = products.map((product) =>
      product.id === updatedProduct.id ? updatedProduct : product,
    );

    return HttpResponse.json(updatedProduct);
  }),

  // DELETE /products/:id
  http.delete(`${BASE_URL}/:id`, async ({ request, params }) => {
    await delay(RESPONSE_DELAY);

    if (!isAuthenticated(request)) {
      return unauthorizedResponse();
    }

    const productExists = products.some((product) => product.id === params.id);

    if (!productExists) {
      return notFoundResponse();
    }

    products = products.filter((product) => product.id !== params.id);

    return new HttpResponse(null, {
      status: 204,
    });
  }),
];
