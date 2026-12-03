import { Modal } from 'antd';
import { useState } from 'react';

import { UserForm } from './UserForm';

import type { UserFormValues } from '../schemas/user.schema';
import type { User } from '../types';

const CREATE_DEFAULT_VALUES: UserFormValues = {
  name: '',
  email: '',
  role: 'user',
  status: 'active',
};

function toFormValues(user: User | null): UserFormValues {
  if (!user) {
    return CREATE_DEFAULT_VALUES;
  }

  return {
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
  };
}

interface UserFormModalProps {
  open: boolean;
  user: User | null;
  submitting: boolean;
  onSubmit: (values: UserFormValues) => Promise<void>;
  onClose: () => void;
}

export function UserFormModal({ open, user, submitting, onSubmit, onClose }: UserFormModalProps) {
  // Busy covers client-side validation as well, before the mutation is pending.
  const [formBusy, setFormBusy] = useState(false);
  const [openCount, setOpenCount] = useState(0);
  const [previousOpen, setPreviousOpen] = useState(open);
  // Keeps the last opened record while the close animation runs, so the title and
  // fields do not switch to create mode when the parent clears its selection.
  const [displayedUser, setDisplayedUser] = useState(user);

  // Each opening gets a fresh form instance, including reopening the same user.
  if (previousOpen !== open) {
    setPreviousOpen(open);

    if (open) {
      setOpenCount((count) => count + 1);
    }
  }

  if (open && displayedUser !== user) {
    setDisplayedUser(user);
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
      title={displayedUser ? 'Update User' : 'Create User'}
      footer={null}
      onCancel={handleClose}
      closable={!busy}
      keyboard={!busy}
      mask={{ closable: !busy }}
      destroyOnHidden
    >
      <UserForm
        key={`${openCount}-${displayedUser?.id ?? 'create'}`}
        initialValues={toFormValues(displayedUser)}
        submitting={submitting}
        submitLabel={displayedUser ? 'Save Changes' : 'Create User'}
        onSubmit={onSubmit}
        onCancel={handleClose}
        onBusyChange={setFormBusy}
      />
    </Modal>
  );
}
