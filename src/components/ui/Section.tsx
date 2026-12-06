import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/lib/utils';
import { Container } from './Container';

type SectionProps = ComponentPropsWithoutRef<'section'>;

export function Section({ className, id, children, ...props }: SectionProps) {
  return (
    <section
      id={id}
      className={cn('py-12 sm:py-16 lg:py-24', className)}
      {...props}
    >
      <Container>{children}</Container>
    </section>
  );
}
