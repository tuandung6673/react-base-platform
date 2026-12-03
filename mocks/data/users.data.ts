import type { User } from '@/features/users/types';

const FIRST_NAMES = [
  'Alex',
  'Sarah',
  'James',
  'Emma',
  'Daniel',
  'Olivia',
  'Michael',
  'Sophia',
  'David',
  'Emily',
];

const LAST_NAMES = ['Morgan', 'Wilson', 'Smith', 'Davis', 'Brown'];

export const usersData: User[] = Array.from({ length: 50 }, (_, index) => {
  const firstName = FIRST_NAMES[index % FIRST_NAMES.length] ?? 'Demo';

  const lastName = LAST_NAMES[Math.floor(index / FIRST_NAMES.length)] ?? 'User';

  const id = String(index + 1);

  const createdAt = new Date(Date.UTC(2026, 0, 1 + index)).toISOString();

  return {
    id,
    name: `${firstName} ${lastName}`,
    email: `${firstName}.${lastName}.${id}@example.com`.toLowerCase(),
    role: index % 5 === 0 ? 'admin' : 'user',
    status: index % 4 === 0 ? 'inactive' : 'active',
    createdAt,
    updatedAt: createdAt,
  };
});
