import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { FieldConfig, FormAction } from '@/lib/content-admin/fields';
import { ContentForm } from './ContentForm';

const fields: FieldConfig[] = [
  {
    name: 'title',
    label: 'Titre',
    type: 'text',
    required: true,
    help: 'Aide titre',
  },
  { name: 'body', label: 'Texte', type: 'textarea' },
  { name: 'published', label: 'Publié', type: 'checkbox' },
];

async function submit() {
  fireEvent.change(screen.getByLabelText(/Titre/), { target: { value: 'x' } });
  const form = screen
    .getByRole('button', { name: 'Enregistrer' })
    .closest('form');
  await act(async () => {
    fireEvent.submit(form as HTMLFormElement);
  });
}

describe('ContentForm', () => {
  it('renders labelled fields with initial values and required markers', () => {
    render(
      <ContentForm
        fields={fields}
        action={vi.fn()}
        initialValues={{ title: 'Mon titre', body: 'Texte', published: 'on' }}
        cancelHref="/admin/content"
      />,
    );

    expect(screen.getByLabelText(/Titre/)).toHaveValue('Mon titre');
    expect(screen.getByLabelText(/Titre/)).toBeRequired();
    expect(screen.getByLabelText('Texte')).toHaveValue('Texte');
    expect(screen.getByLabelText('Publié')).toBeChecked();
    expect(screen.getByText('Aide titre')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Annuler' })).toHaveAttribute(
      'href',
      '/admin/content',
    );
  });

  it('shows field errors and keeps the submitted values after a failed submit', async () => {
    const action: FormAction = vi.fn().mockResolvedValue({
      errors: { title: 'Ce champ est obligatoire.' },
      values: { title: 'valeur saisie', body: '', published: '' },
      message: 'Le formulaire contient des erreurs.',
      success: false,
    });

    render(<ContentForm fields={fields} action={action} initialValues={{}} />);
    await submit();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Le formulaire contient des erreurs.',
    );
    expect(screen.getByText('Ce champ est obligatoire.')).toBeInTheDocument();
    expect(screen.getByLabelText(/Titre/)).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(screen.getByLabelText(/Titre/)).toHaveValue('valeur saisie');
  });

  it('shows a success message', async () => {
    const action: FormAction = vi.fn().mockResolvedValue({
      values: { title: 'ok', body: '', published: '' },
      message: 'Enregistré.',
      success: true,
    });

    render(<ContentForm fields={fields} action={action} initialValues={{}} />);
    await submit();

    expect(await screen.findByRole('status')).toHaveTextContent('Enregistré.');
  });
});
