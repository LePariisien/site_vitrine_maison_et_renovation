import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { heroContent } from '@/content/hero';
import { HeroSection } from './HeroSection';

describe('HeroSection', () => {
  it('renders the title and both buttons from hero content', () => {
    render(<HeroSection content={heroContent} />);

    expect(
      screen.getByRole('heading', { level: 1, name: heroContent.title }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: heroContent.primaryButton.label }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: heroContent.secondaryButton.label }),
    ).toBeInTheDocument();
  });
});
