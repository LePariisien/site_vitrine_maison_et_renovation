import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Section } from './Section';

describe('Section', () => {
  it('renders its children text', () => {
    render(<Section>Hello</Section>);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
