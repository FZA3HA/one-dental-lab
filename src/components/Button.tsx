import { Slot } from '@radix-ui/react-slot';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean; variant?: 'primary' | 'secondary' | 'accent'; size?: 'sm' | 'md' | 'lg' };

export function Button({ className, variant = 'primary', size = 'md', asChild, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button';
  const variants = { primary: 'btn-primary', secondary: 'btn-secondary', accent: 'btn-accent' }[variant];
  const sizes = { sm: 'text-sm px-3 py-2', md: 'text-base px-3 py-2', lg: 'text-lg px-4 py-3' }[size];
  return <Comp className={cn('btn', variants, sizes, className)} {...props} />;
}
