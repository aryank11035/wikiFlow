import { memo, useState } from 'react';
import { CloseBar } from '../Closebar';
import { NodeHandles } from './NodeHandles';

export const AboutNode = memo(({ id }: { id: string }) => {
  const [hover, setHover] = useState(false);

  return (
    <div
      className="w-fit h-fit shadow-xl relative"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <CloseBar id={id} />
      <div className="relative w-70 h-80 bg-neutral-100/90 dark:bg-neutral-900/90 text-neutral-500 dark:text-neutral-400 rounded-b-xs p-2 font-bold flex items-center justify-center gap-4 flex-col duration-200">
        <img src="/Logo.svg" alt="logo" className="size-10 dark:invert" />
        <p>WikiFlow (ALPHA)</p>
        <div className="flex flex-wrap items-center font-light gap-2">
          <a
            className="hover:text-black cursor-pointer underline duration-300"
            target="_blank"
            rel="noreferrer"
            href="https://github.com/aryank11035"
          >
            Github
          </a>
          <a
            className="hover:text-black cursor-pointer underline duration-300"
            target="_blank"
            rel="noreferrer"
            href="https://portfolio-aryan-kate.vercel.app/"
          >
            Portfolio
          </a>
          <a
            className="hover:text-black cursor-pointer underline duration-300"
            target="_blank"
            rel="noreferrer"
            href="https://www.linkedin.com/in/aryan-kate-7900b4251/"
          >
            LinkedIn
          </a>
        </div>
        <p className="text-xs text-center font-light">
          Online platform dedicated to changing how we explore Wikipedia and conduct
          amateur research. If you're the kind of person who starts on one article about
          Ping-pong and, 20 tabs later, finds yourself in Algebraic topology, this tool
          is for you!
        </p>
      </div>
      <NodeHandles hover={hover} />
    </div>
  );
});
