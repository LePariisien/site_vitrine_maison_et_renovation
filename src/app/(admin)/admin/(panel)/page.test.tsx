import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getMessageCounts, getRecentMessages, getContentOverview } = vi.hoisted(
  () => ({
    getMessageCounts: vi.fn(),
    getRecentMessages: vi.fn(),
    getContentOverview: vi.fn(),
  }),
);

vi.mock('@/lib/admin-messages', () => ({
  getMessageCounts,
  getRecentMessages,
}));
vi.mock('@/lib/content-admin/queries', () => ({ getContentOverview }));

import AdminDashboardPage from './page';

describe('AdminDashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getMessageCounts.mockResolvedValue({ total: 10, unread: 3, new: 2 });
    getRecentMessages.mockResolvedValue([
      {
        id: 'm1',
        name: 'Jane Doe',
        email: 'jane@example.com',
        preview: 'Bonjour, je suis intéressée.',
        status: 'NEW',
        isRead: false,
        createdAt: new Date('2026-01-01T10:00:00Z'),
      },
    ]);
    getContentOverview.mockResolvedValue({
      services: { total: 3, published: 2 },
      projects: { total: 3, published: 3 },
      testimonials: { total: 4, published: 4 },
      faq: { total: 5, published: 4 },
    });
  });

  it('shows message counters and a link to the messages page', async () => {
    render(await AdminDashboardPage());

    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Voir les messages' }),
    ).toHaveAttribute('href', '/admin/messages');
  });

  it('lists recent messages with a link to their detail page', async () => {
    render(await AdminDashboardPage());

    const link = screen.getByRole('link', { name: /Jane Doe/ });
    expect(link).toHaveAttribute('href', '/admin/messages/m1');
    expect(screen.getByLabelText('Non lu')).toBeInTheDocument();
  });

  it('shows content counters with published/draft breakdown', async () => {
    render(await AdminDashboardPage());

    expect(
      screen.getByText('3 au total — 2 publiés, 1 en brouillon'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('5 au total — 4 publiés, 1 en brouillon'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Réalisations/ })).toHaveAttribute(
      'href',
      '/admin/content/projects',
    );
  });

  it('does not show a draft count when everything is published', async () => {
    render(await AdminDashboardPage());

    expect(screen.getByText('3 au total — 3 publiés')).toBeInTheDocument();
  });
});
