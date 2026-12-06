import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { contactContent } from '@/content/contact';
import { ContactSection } from './ContactSection';

const successMessage = 'Message envoyé ! Nous vous répondrons rapidement.';

function fillAndSubmit() {
  fireEvent.change(screen.getByLabelText('Nom'), {
    target: { value: 'Jane Doe' },
  });
  fireEvent.change(screen.getByLabelText('Email'), {
    target: { value: 'jane@example.com' },
  });
  fireEvent.change(screen.getByLabelText('Message'), {
    target: { value: 'Bonjour, je suis intéressé.' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Envoyer' }));
}

describe('ContactSection', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the fields to /api/contact and shows a success message', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);

    render(<ContactSection title="Contactez-nous" contact={contactContent} />);
    fillAndSubmit();

    expect(await screen.findByText(successMessage)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/contact');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({
      name: 'Jane Doe',
      email: 'jane@example.com',
      message: 'Bonjour, je suis intéressé.',
    });
  });

  it('shows the server error message when the request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ error: 'Trop de messages envoyés.' }),
      }),
    );

    render(<ContactSection title="Contactez-nous" contact={contactContent} />);
    fillAndSubmit();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Trop de messages envoyés.',
    );
    expect(screen.queryByText(successMessage)).not.toBeInTheDocument();
  });

  it('shows an error message when the network call throws', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));

    render(<ContactSection title="Contactez-nous" contact={contactContent} />);
    fillAndSubmit();

    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('blocks submission when a required field is left empty', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    render(<ContactSection title="Contactez-nous" contact={contactContent} />);

    fireEvent.click(screen.getByRole('button', { name: 'Envoyer' }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByText(successMessage)).not.toBeInTheDocument();
  });
});
