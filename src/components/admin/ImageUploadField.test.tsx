import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const { uploadImage } = vi.hoisted(() => ({ uploadImage: vi.fn() }));

vi.mock('@/app/(admin)/admin/actions/upload', () => ({ uploadImage }));

import { ImageUploadField } from './ImageUploadField';

function getTextInput() {
  return document.querySelector('input[type="text"]') as HTMLInputElement;
}

function getFileInput() {
  return document.querySelector('input[type="file"]') as HTMLInputElement;
}

// L'aperçu est décoratif (alt=""), donc absent de l'arbre d'accessibilité.
function getPreviewImage() {
  return document.querySelector('img');
}

describe('ImageUploadField', () => {
  it('starts with the current path and no preview when empty', () => {
    render(<ImageUploadField name="imageUrl" defaultValue="" />);

    expect(getTextInput()).toHaveValue('');
    expect(getPreviewImage()).not.toBeInTheDocument();
  });

  it('shows a preview of the existing image', () => {
    render(<ImageUploadField name="imageUrl" defaultValue="/images/a.png" />);

    expect(getTextInput()).toHaveValue('/images/a.png');
    expect(getPreviewImage()).toHaveAttribute('src', '/images/a.png');
  });

  it('uploads the chosen file and fills the path with the returned URL', async () => {
    uploadImage.mockResolvedValue({ ok: true, url: '/images/new.png' });
    render(<ImageUploadField name="imageUrl" defaultValue="" />);

    const file = new File(['x'], 'photo.png', { type: 'image/png' });
    fireEvent.change(getFileInput(), { target: { files: [file] } });

    await screen.findByDisplayValue('/images/new.png');
    expect(uploadImage).toHaveBeenCalledTimes(1);
    const sentForm = uploadImage.mock.calls[0]?.[0] as FormData;
    expect(sentForm.get('file')).toBe(file);
  });

  it('shows the server error and keeps the previous value on failure', async () => {
    uploadImage.mockResolvedValue({ ok: false, error: 'Format non reconnu.' });
    render(<ImageUploadField name="imageUrl" defaultValue="/images/old.png" />);

    const file = new File(['x'], 'evil.exe', { type: 'image/png' });
    fireEvent.change(getFileInput(), { target: { files: [file] } });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Format non reconnu.',
    );
    expect(getTextInput()).toHaveValue('/images/old.png');
  });

  it('still allows typing the path manually', () => {
    render(<ImageUploadField name="imageUrl" defaultValue="" />);

    fireEvent.change(getTextInput(), { target: { value: '/globe.svg' } });

    expect(getTextInput()).toHaveValue('/globe.svg');
  });
});
