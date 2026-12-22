import { Moon, Sun } from 'lucide-react';

interface ThemePillProps {
  isDark: boolean;
  onToggle: () => void;
}

export const ThemePill = ({ isDark, onToggle }: ThemePillProps) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="h-fit w-fit border border-neutral-300 dark:border-neutral-700 rounded-sm inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 dark:bg-neutral-900/70 backdrop-blur-md flex items-center justify-center p-2 text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white cursor-pointer duration-200 active:scale-95"
    >
      <span className="size-10 flex items-center justify-center">
        {isDark ? (
          <Sun className="size-6" strokeWidth={1.5} />
        ) : (
          <Moon className="size-6" strokeWidth={1.5} />
        )}
      </span>
    </button>
  );
};
