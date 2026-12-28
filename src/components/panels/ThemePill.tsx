import { Moon, Sun } from 'lucide-react';
import { playSfx } from '../../helpers/sfx';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

interface ThemePillProps {
  isDark: boolean;
  onToggle: () => void;
}

export const ThemePill = ({ isDark, onToggle }: ThemePillProps) => {
  const handleClick = () => {
    playSfx('toggle', { pitchMultiplier: isDark ? 1.12 : 0.88 });
    onToggle();
  };

  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={handleClick}
          aria-label={label}
          className="relative h-fit w-fit border border-r-0 border-b-0 border-neutral-300 dark:border-neutral-700 rounded-tl-sm inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 bg-white/65 dark:bg-neutral-900/65 backdrop-blur-md flex items-center justify-center p-1 text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white cursor-pointer duration-200"
        >
          <span className="size-8 min-[1600px]:size-10 flex items-center justify-center active:scale-90 duration-150">
            {isDark ? (
              <Sun className="size-5 min-[1600px]:size-6" strokeWidth={1.5} />
            ) : (
              <Moon className="size-5 min-[1600px]:size-6" strokeWidth={1.5} />
            )}
          </span>
        </button>
      </TooltipTrigger>
      <TooltipContent side="left">{label}</TooltipContent>
    </Tooltip>
  );
};
