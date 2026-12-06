import { describe, expect, it } from 'vitest';
import { CONTACT_LIMITS, validateContactInput } from './contact';

const valid = {
  name: 'Jane Doe',
  email: 'jane@example.com',
  message: 'Bonjour',
};

describe('validateContactInput', () => {
  it('accepts valid input and trims values', () => {
    const result = validateContactInput({
      name: '  Jane Doe ',
      email: ' jane@example.com ',
      message: ' Bonjour ',
    });

    expect(result).toEqual({ ok: true, data: valid });
  });

  it('rejects non-object input', () => {
    expect(validateContactInput(null).ok).toBe(false);
    expect(validateContactInput('text').ok).toBe(false);
  });

  it('rejects missing or blank fields', () => {
    expect(validateContactInput({ ...valid, name: '   ' }).ok).toBe(false);
    expect(validateContactInput({ ...valid, message: undefined }).ok).toBe(
      false,
    );
    expect(validateContactInput({ ...valid, email: 42 }).ok).toBe(false);
  });

  it('rejects an invalid email', () => {
    expect(validateContactInput({ ...valid, email: 'not-an-email' }).ok).toBe(
      false,
    );
  });

  it('rejects fields exceeding the length limits', () => {
    expect(
      validateContactInput({
        ...valid,
        message: 'a'.repeat(CONTACT_LIMITS.message + 1),
      }).ok,
    ).toBe(false);
  });
});
