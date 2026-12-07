import { Modal } from 'antd';
import { useState } from 'react';

import { ProductForm } from './ProductForm';

import type { ProductFormValues } from '../schemas/product.schema';
import type { Product } from '../types';

const CREATE_DEFAULT_VALUES: ProductFormValues = {
  name: '',
  code: '',
  price: 0,
  status: 'active',
};

function toFormValues(product: Product | null): ProductFormValues {
  if (!product) {
    return CREATE_DEFAULT_VALUES;
  }

  return {
    name: product.name,
    code: product.code,
    price: product.price,
    status: product.status,
  };
}

interface ProductFormModalProps {
  open: boolean;
  product: Product | null;
  submitting: boolean;
  onSubmit: (values: ProductFormValues) => Promise<void>;
  onClose: () => void;
}

export function ProductFormModal({
  open,
  product,
  submitting,
  onSubmit,
  onClose,
}: ProductFormModalProps) {
  // Busy covers client-side validation as well, before the mutation is pending.
  const [formBusy, setFormBusy] = useState(false);
  const [openCount, setOpenCount] = useState(0);
  const [previousOpen, setPreviousOpen] = useState(open);
  // Keeps the last opened record while the close animation runs, so the title and
  // fields do not switch to create mode when the parent clears its selection.
  const [displayedProduct, setDisplayedProduct] = useState(product);

  // Each opening gets a fresh form instance, including reopening the same product.
  if (previousOpen !== open) {
    setPreviousOpen(open);

    if (open) {
      setOpenCount((count) => count + 1);
    }
  }

  if (open && displayedProduct !== product) {
    setDisplayedProduct(product);
  }

  const busy = submitting || formBusy;

  const handleClose = () => {
    if (busy) {
      return;
    }

    onClose();
  };

  return (
    <Modal
      open={open}
      title={displayedProduct ? 'Update Product' : 'Create Product'}
      footer={null}
      onCancel={handleClose}
      closable={!busy}
      keyboard={!busy}
      mask={{ closable: !busy }}
      destroyOnHidden
    >
      <ProductForm
        key={`${openCount}-${displayedProduct?.id ?? 'create'}`}
        initialValues={toFormValues(displayedProduct)}
        submitting={submitting}
        submitLabel={displayedProduct ? 'Save Changes' : 'Create Product'}
        onSubmit={onSubmit}
        onCancel={handleClose}
        onBusyChange={setFormBusy}
      />
    </Modal>
  );
}
