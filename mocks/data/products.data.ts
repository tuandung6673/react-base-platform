import type { Product } from '@/features/products/types';

const PRODUCT_NAMES = [
  'Wireless Mouse',
  'Mechanical Keyboard',
  'USB-C Hub',
  'Laptop Stand',
  'Webcam HD',
  'Noise Cancelling Headset',
  'Portable SSD',
  'Monitor Arm',
  'Desk Lamp',
  'Bluetooth Speaker',
];

const PRODUCT_EDITIONS = ['Basic', 'Plus', 'Pro', 'Max', 'Ultra'];

export const productsData: Product[] = Array.from({ length: 50 }, (_, index) => {
  const baseName = PRODUCT_NAMES[index % PRODUCT_NAMES.length] ?? 'Demo Product';

  const edition = PRODUCT_EDITIONS[Math.floor(index / PRODUCT_NAMES.length)] ?? 'Standard';

  const id = String(index + 1);

  const createdAt = new Date(Date.UTC(2026, 0, 1 + index)).toISOString();

  return {
    id,
    name: `${baseName} ${edition}`,
    code: `SKU-${id.padStart(3, '0')}`,
    price: (50 + index * 17) * 1000,
    status: index % 4 === 0 ? 'inactive' : 'active',
    createdAt,
    updatedAt: createdAt,
  };
});
