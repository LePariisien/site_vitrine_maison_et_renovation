import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card } from './Card';

describe('Card', () => {
  it('renders Card and its subcomponents with their children', () => {
    render(
      <Card>
        <Card.Title>Card title</Card.Title>
        <Card.Description>Card description</Card.Description>
        <Card.Footer>Card footer</Card.Footer>
      </Card>,
    );

    expect(screen.getByText('Card title')).toBeInTheDocument();
    expect(screen.getByText('Card description')).toBeInTheDocument();
    expect(screen.getByText('Card footer')).toBeInTheDocument();
  });

  it('renders Card.Title as <h3> by default', () => {
    render(<Card.Title>Default heading</Card.Title>);
    const heading = screen.getByRole('heading', {
      level: 3,
      name: 'Default heading',
    });
    expect(heading.tagName).toBe('H3');
  });

  it('renders Card.Title with a custom element via the "as" prop', () => {
    render(<Card.Title as="h2">Custom heading</Card.Title>);
    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'Custom heading',
    });
    expect(heading.tagName).toBe('H2');
  });

  it('renders Card.Image with the provided alt text', () => {
    render(<Card.Image src="/photo.jpg" alt="A descriptive text" />);
    expect(screen.getByAltText('A descriptive text')).toBeInTheDocument();
  });

  it('applies the Tailwind class matching the aspectRatio prop', () => {
    const { container } = render(
      <Card.Image src="/photo.jpg" alt="Alt" aspectRatio="square" />,
    );
    expect(container.querySelector('div')).toHaveClass('aspect-square');
  });
});
