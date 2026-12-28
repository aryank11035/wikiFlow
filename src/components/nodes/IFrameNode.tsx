import { useCallback, useEffect, useRef, useState } from 'react';
import { API_BASE_URL, API_ORIGIN } from '../../config';
import { useIsDark } from '../provider/theme-context';
import { WikiPageError, WikiPageLoader } from './WikiPageStatus';

type LoadStatus = 'loading' | 'loaded' | 'error';

const LOAD_TIMEOUT_MS = 12000;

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
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [retryCount, setRetryCount] = useState(0);
  const hasErrorRef = useRef(false);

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

  // Listen for error notifications sent by the proxy (works cross-origin too)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.data?.type === 'WIKIFLOW_ERROR') {
        hasErrorRef.current = true;
        setStatus('error');
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Fall back to error state if the proxy hangs or never responds
  useEffect(() => {
    if (status !== 'loading') return;

    const timer = setTimeout(() => {
      setStatus('error');
    }, LOAD_TIMEOUT_MS);

    return () => clearTimeout(timer);
  }, [status, retryCount]);

  const handleLoad = useCallback(() => {
    if (hasErrorRef.current) {
      setStatus('error');
      return;
    }

    try {
      const doc = iframeRef.current?.contentDocument;
      if (doc) {
        const text = doc.body?.innerText?.trim() ?? '';
        if (!text || text === 'Error loading page') {
          hasErrorRef.current = true;
          setStatus('error');
          return;
        }
      }
    } catch {
      // Cross-origin iframe; cannot inspect document body directly
    }

    iframeRef.current?.contentWindow?.postMessage(
      { type: 'WIKIFLOW_THEME', theme: isDark ? 'dark' : 'light' },
      API_ORIGIN
    );
    setStatus('loaded');
  }, [isDark]);

  const handleError = useCallback(() => {
    hasErrorRef.current = true;
    setStatus('error');
  }, []);

  const handleRetry = useCallback(() => {
    hasErrorRef.current = false;
    setStatus('loading');
    setRetryCount((prev) => prev + 1);
  }, []);

  const sizeClass = mainpage ? 'w-full h-full' : 'w-160 h-180';

  return (
    <div className={`relative ${sizeClass} rounded-xs overflow-hidden`}>
      <iframe
        key={retryCount}
        ref={iframeRef}
        title={title || (mainpage ? 'Wikipedia Main Page' : 'Wikipedia Page')}
        src={src}
        onLoad={handleLoad}
        onError={handleError}
        className={`w-full h-full rounded-xs transition-opacity duration-200 ${
          status === 'loaded' ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {status === 'loading' && <WikiPageLoader title={title} />}
      {status === 'error' && <WikiPageError title={title} onRetry={handleRetry} />}
    </div>
  );
};
