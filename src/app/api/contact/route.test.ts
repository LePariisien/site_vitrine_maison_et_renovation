import { beforeEach, describe, expect, it, vi } from 'vitest';

const { count, createAttempt, createMessage, transaction } = vi.hoisted(() => ({
  count: vi.fn(),
  createAttempt: vi.fn(),
  createMessage: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock('@/lib/db', () => ({
  prisma: {
    contactAttempt: { count, create: createAttempt },
    contactMessage: { create: createMessage },
    $transaction: transaction,
  },
}));

import { POST } from './route';

function makeRequest(body: unknown, ip = '203.0.113.7') {
  return new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': `${ip}, 10.0.0.1`,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

const validBody = {
  name: 'Jane Doe',
  email: 'jane@example.com',
  message: 'Bonjour',
};

describe('POST /api/contact', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    count.mockResolvedValue(0);
    transaction.mockResolvedValue([]);
  });

  it('stores the message with the client IP and returns 201', async () => {
    const response = await POST(makeRequest(validBody));

    expect(response.status).toBe(201);
    expect(createAttempt).toHaveBeenCalledWith({
      data: { ipAddress: '203.0.113.7' },
    });
    expect(createMessage).toHaveBeenCalledWith({
      data: { ...validBody, ipAddress: '203.0.113.7' },
    });
    expect(transaction).toHaveBeenCalledTimes(1);
  });

  it('returns 400 for malformed JSON', async () => {
    const response = await POST(makeRequest('{not json'));

    expect(response.status).toBe(400);
    expect(transaction).not.toHaveBeenCalled();
  });

  it('returns 400 for invalid fields', async () => {
    const response = await POST(makeRequest({ ...validBody, email: 'nope' }));

    expect(response.status).toBe(400);
    expect(transaction).not.toHaveBeenCalled();
  });

  it('returns 429 once the IP exceeded the attempt limit', async () => {
    count.mockResolvedValue(5);

    const response = await POST(makeRequest(validBody));

    expect(response.status).toBe(429);
    expect(transaction).not.toHaveBeenCalled();
  });

  it('returns 500 when the database write fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    transaction.mockRejectedValue(new Error('db down'));

    const response = await POST(makeRequest(validBody));

    expect(response.status).toBe(500);
  });
});
