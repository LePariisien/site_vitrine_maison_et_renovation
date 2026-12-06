import type { ComponentPropsWithoutRef } from 'react';
import Link from 'next/link';
import { cn, isExternalUrl } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary';

type ButtonAsButtonProps = {
  href?: undefined;
} & ComponentPropsWithoutRef<'button'>;

type ButtonAsLinkProps = {
  href: string;
} & Omit<ComponentPropsWithoutRef<'a'>, 'href'>;

type ButtonProps = {
  variant?: ButtonVariant;
  className?: string;
} & (ButtonAsButtonProps | ButtonAsLinkProps);

const baseClasses =
  'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-600',
  secondary:
    'border border-gray-300 bg-transparent text-gray-900 hover:bg-gray-100 focus-visible:ring-gray-400',
};

export function Button({
  variant = 'primary',
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(baseClasses, variantClasses[variant], className);

  if (props.href === undefined) {
    return (
      <button className={classes} {...props}>
        {children}
      </button>
    );
  }

  const { href, ...linkProps } = props;

  if (isExternalUrl(href)) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
        {...linkProps}
      >
        {children}
        <span className="sr-only"> (ouvre dans un nouvel onglet)</span>
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...linkProps}>
      {children}
    </Link>
  );
}
