import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { listMessages } = vi.hoisted(() => ({ listMessages: vi.fn() }));

vi.mock('@/lib/admin-messages', () => ({ listMessages }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

import AdminMessagesPage from './page';

const item = {
  id: 'm1',
  name: 'Jane Doe',
  email: 'jane@example.com',
  preview: 'Bonjour, je suis intéressé.',
  status: 'NEW' as const,
  isRead: false,
  createdAt: new Date('2026-01-01T10:00:00Z'),
};

async function renderPage(searchParams: { status?: string; page?: string }) {
  render(
    await AdminMessagesPage({ searchParams: Promise.resolve(searchParams) }),
  );
}

describe('AdminMessagesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listMessages.mockResolvedValue({
      items: [item],
      total: 1,
      page: 1,
      pageCount: 1,
    });
  });

  it('lists messages with a link to their detail page and an unread marker', async () => {
    await renderPage({});

    const link = screen.getByRole('link', { name: /Jane Doe/ });
    expect(link).toHaveAttribute('href', '/admin/messages/m1');
    expect(screen.getByLabelText('Non lu')).toBeInTheDocument();
    expect(screen.getByText('Bonjour, je suis intéressé.')).toBeInTheDocument();
  });

  it('passes a valid status filter to the data layer', async () => {
    await renderPage({ status: 'HANDLED', page: '2' });

    expect(listMessages).toHaveBeenCalledWith({ status: 'HANDLED', page: 2 });
  });

  it('ignores an invalid status and a non numeric page', async () => {
    await renderPage({ status: 'bogus', page: 'abc' });

    expect(listMessages).toHaveBeenCalledWith({ status: undefined, page: 1 });
  });

  it('shows an empty state', async () => {
    listMessages.mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      pageCount: 1,
    });

    await renderPage({});

    expect(screen.getByText('Aucun message.')).toBeInTheDocument();
  });
});
