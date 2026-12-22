import { useEffect, useRef, useState } from 'react';
import { API_BASE_URL, API_ORIGIN } from '../../config';
import { useIsDark } from '../provider/theme-context';

interface IFrameNodeProps {
  linkpage?: string;
  nodeId?: string;
  mainpage: boolean;
  title?: string;
}

export const IFrameNode = ({
  linkpage = 'mainpage',
  nodeId = 'mainPageNode',
  mainpage,
  title,
}: IFrameNodeProps) => {
  const isDark = useIsDark();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  // Capture initial theme once so toggling dark mode never reloads the iframe
  const [initialTheme] = useState<'dark' | 'light'>(() =>
    isDark ? 'dark' : 'light'
  );

  const separator = linkpage.includes('?') ? '&' : '?';
  const src = `${API_BASE_URL}/${linkpage}${separator}nodeId=${encodeURIComponent(
    nodeId
  )}&theme=${initialTheme}`;

  useEffect(() => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: 'WIKIFLOW_THEME', theme: isDark ? 'dark' : 'light' },
      API_ORIGIN
    );
  }, [isDark]);

  const handleLoad = () => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: 'WIKIFLOW_THEME', theme: isDark ? 'dark' : 'light' },
      API_ORIGIN
    );
  };

  return (
    <iframe
      ref={iframeRef}
      title={title || (mainpage ? 'Wikipedia Main Page' : 'Wikipedia Page')}
      src={src}
      onLoad={handleLoad}
      className={mainpage ? 'w-full h-full rounded-xs' : 'w-160 h-180 rounded-xs'}
    />
  );
};
