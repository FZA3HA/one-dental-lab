import { Package } from '@phosphor-icons/react';
import type { ReactNode } from 'react';

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-4 p-10 text-center">
      <Package size={44} weight="duotone" className="text-accent" aria-hidden />
      <div>
        <h3 className="text-lg font-semibold">{title}</h3>
        {description ? <p className="body-pretty mt-1 max-w-prose text-sm text-slate">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
