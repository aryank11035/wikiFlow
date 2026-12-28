import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import type { ComponentProps } from 'react';
import { cn } from '../../lib/utils';

type TooltipVariant = 'glass' | 'default';

const CONTENT_VARIANTS: Record<TooltipVariant, string> = {
  glass:
    'border border-neutral-300 dark:border-neutral-700 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 text-neutral-800 dark:text-neutral-100 shadow-md shadow-neutral-900/10 dark:shadow-black/40',
  default:
    'bg-neutral-900 text-neutral-50 dark:bg-neutral-50 dark:text-neutral-900',
};

const ARROW_VARIANTS: Record<TooltipVariant, string> = {
  glass:
    'bg-white dark:bg-neutral-900 border-r border-b border-neutral-300 dark:border-neutral-700',
  default: 'bg-neutral-900 dark:bg-neutral-50',
};

function TooltipProvider({
  delayDuration = 200,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />;
}

const Tooltip = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;

interface TooltipContentProps
  extends ComponentProps<typeof TooltipPrimitive.Content> {
  variant?: TooltipVariant;
}

function TooltipContent({
  className,
  sideOffset = 6,
  variant = 'glass',
  children,
  ...props
}: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        sideOffset={sideOffset}
        className={cn(
          'wikiflow-tooltip z-[100] w-fit rounded-sm px-2.5 py-1 text-xs font-medium tracking-tight select-none pointer-events-none',
          CONTENT_VARIANTS[variant],
          className
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow asChild>
          <span
            className={cn(
              'block size-2 -translate-y-[3px] rotate-45 rounded-[1px]',
              ARROW_VARIANTS[variant]
            )}
          />
        </TooltipPrimitive.Arrow>
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
