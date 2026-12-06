import type { ComponentPropsWithoutRef, ElementType } from 'react';
import Image, { type ImageProps } from 'next/image';
import { cn } from '@/lib/utils';

type CardRootProps = ComponentPropsWithoutRef<'div'>;

function CardRoot({ className, children, ...props }: CardRootProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-gray-200 bg-white p-4 shadow-sm',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

type CardImageAspectRatio = 'video' | 'square' | 'portrait';

const aspectRatioClasses: Record<CardImageAspectRatio, string> = {
  video: 'aspect-video',
  square: 'aspect-square',
  portrait: 'aspect-[3/4]',
};

type CardImageProps = Omit<
  ImageProps,
  'fill' | 'className' | 'width' | 'height'
> & {
  className?: string;
  aspectRatio?: CardImageAspectRatio;
};

function CardImage({
  className,
  aspectRatio = 'video',
  alt,
  ...props
}: CardImageProps) {
  return (
    <div
      className={cn(
        'relative mb-4 w-full overflow-hidden rounded-md',
        aspectRatioClasses[aspectRatio],
        className,
      )}
    >
      <Image
        alt={alt}
        fill
        sizes="(min-width: 768px) 400px, 100vw"
        className="object-cover"
        {...props}
      />
    </div>
  );
}

type CardTitleProps<T extends ElementType = 'h3'> = {
  as?: T;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'className'>;

function CardTitle<T extends ElementType = 'h3'>({
  as,
  className,
  children,
  ...props
}: CardTitleProps<T>) {
  const Component = as ?? 'h3';
  return (
    <Component
      className={cn('text-lg font-semibold text-gray-900', className)}
      {...props}
    >
      {children}
    </Component>
  );
}

type CardDescriptionProps = ComponentPropsWithoutRef<'p'>;

function CardDescription({
  className,
  children,
  ...props
}: CardDescriptionProps) {
  return (
    <p className={cn('mt-2 text-sm text-gray-600', className)} {...props}>
      {children}
    </p>
  );
}

type CardFooterProps = ComponentPropsWithoutRef<'div'>;

function CardFooter({ className, children, ...props }: CardFooterProps) {
  return (
    <div
      className={cn(
        'mt-4 flex items-center gap-2 border-t border-gray-100 pt-4',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export const Card = Object.assign(CardRoot, {
  Image: CardImage,
  Title: CardTitle,
  Description: CardDescription,
  Footer: CardFooter,
});
