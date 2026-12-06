import { describe, expect, it } from 'vitest';
import { failure, parseFields, type FieldConfig } from './fields';

function formData(entries: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

const one = (field: FieldConfig, value: string) =>
  parseFields([field], formData({ [field.name]: value }));

describe('parseFields', () => {
  it('trims text, keeps raw values for redisplay and maps empty optional fields to null', () => {
    const result = parseFields(
      [
        { name: 'title', label: 'Titre', type: 'text', required: true },
        { name: 'note', label: 'Note', type: 'text' },
      ],
      formData({ title: '  Bonjour  ', note: '   ' }),
    );

    expect(result).toEqual({
      ok: true,
      data: { title: 'Bonjour', note: null },
      values: { title: '  Bonjour  ', note: '   ' },
    });
  });

  it('requires required fields', () => {
    const result = one(
      { name: 'title', label: 'T', type: 'text', required: true },
      '   ',
    );

    expect(result.ok).toBe(false);
    if (!result.ok)
      expect(result.errors.title).toBe('Ce champ est obligatoire.');
  });

  it('enforces max length (custom and default)', () => {
    expect(
      one({ name: 'a', label: 'A', type: 'text', maxLength: 5 }, '123456').ok,
    ).toBe(false);
    expect(
      one({ name: 'a', label: 'A', type: 'text', maxLength: 5 }, '12345').ok,
    ).toBe(true);
    expect(
      one({ name: 'a', label: 'A', type: 'text' }, 'x'.repeat(201)).ok,
    ).toBe(false);
  });

  it('validates emails', () => {
    expect(one({ name: 'e', label: 'E', type: 'email' }, 'a@b.fr').ok).toBe(
      true,
    );
    expect(one({ name: 'e', label: 'E', type: 'email' }, 'nope').ok).toBe(
      false,
    );
  });

  it('accepts safe links and rejects dangerous ones', () => {
    const href: FieldConfig = { name: 'h', label: 'H', type: 'href' };

    for (const good of [
      '/contact',
      '/#services',
      '#contact',
      'https://exemple.fr/x',
      'mailto:a@b.fr',
      'tel:+33123456789',
    ]) {
      expect(one(href, good).ok, good).toBe(true);
    }
    for (const bad of [
      'javascript:alert(1)',
      'JaVaScRiPt:alert(1)',
      'data:text/html,x',
      '//evil.com',
      'vbscript:x',
      'page sans slash',
      '/avec espace',
    ]) {
      expect(one(href, bad).ok, bad).toBe(false);
    }
  });

  it('accepts only internal image paths without traversal', () => {
    const path: FieldConfig = { name: 'p', label: 'P', type: 'path' };

    expect(one(path, '/images/photo-1.png').ok).toBe(true);
    for (const bad of [
      'images/photo.png',
      '//evil.com/x.png',
      'https://evil.com/x.png',
      '/images/../secret.png',
      '/a b.png',
      'javascript:alert(1)',
    ]) {
      expect(one(path, bad).ok, bad).toBe(false);
    }
  });

  it('parses bounded integers', () => {
    const rating: FieldConfig = {
      name: 'r',
      label: 'R',
      type: 'number',
      min: 1,
      max: 5,
    };

    const ok = one(rating, '4');
    expect(ok.ok && ok.data.r).toBe(4);
    expect(one(rating, '0').ok).toBe(false);
    expect(one(rating, '6').ok).toBe(false);
    expect(one(rating, '2.5').ok).toBe(false);
    expect(one(rating, 'abc').ok).toBe(false);
  });

  it('reads checkboxes as booleans', () => {
    const fields: FieldConfig[] = [
      { name: 'published', label: 'P', type: 'checkbox' },
    ];

    const checked = parseFields(fields, formData({ published: 'on' }));
    const unchecked = parseFields(fields, formData({}));

    expect(checked.ok && checked.data.published).toBe(true);
    expect(unchecked.ok && unchecked.data.published).toBe(false);
  });

  it('collects every error and returns the submitted values', () => {
    const result = parseFields(
      [
        { name: 'a', label: 'A', type: 'text', required: true },
        { name: 'b', label: 'B', type: 'email', required: true },
      ],
      formData({ a: '', b: 'bad' }),
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(Object.keys(result.errors)).toEqual(['a', 'b']);
      expect(result.values).toEqual({ a: '', b: 'bad' });
    }
  });
});

describe('failure', () => {
  it('builds a failed form state', () => {
    expect(failure({ a: 'x' }, { a: '1' })).toEqual({
      errors: { a: 'x' },
      values: { a: '1' },
      message: 'Le formulaire contient des erreurs.',
      success: false,
    });
  });
});
