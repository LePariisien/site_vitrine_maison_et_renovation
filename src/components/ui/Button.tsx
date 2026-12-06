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
  'inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-light',
  secondary:
    'border border-brand bg-transparent text-brand hover:bg-brand hover:text-white',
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
