import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useUpdateNodeInternals } from '@xyflow/react';
import { motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import { CloseBar } from '../Closebar';
import { NodeHandles } from './NodeHandles';
import { AddNoteButton } from '../panels/AddNoteButton';
import { NodePanelHost } from '../panels/NodePanelHost';
import { VideoSidePanel } from '../panels/VideoSidePanel';
import { VIDEO_SEEK_EVENT, type VideoSourceData } from '../../helpers/video-utils';
import type { WikiFlowNodeData } from '../../types/flow';

const DEFAULT_ASPECT_RATIO = 16 / 9;
const DEFAULT_WIDTH = 640;
const MIN_WIDTH = 320;
const MAX_WIDTH = 1120;
const WIDTH_STEP = 160;

export const VideoNode = memo(({ id, data }: { id: string; data: WikiFlowNodeData }) => {
  const [hover, onHover] = useState<boolean>(false);
  const [width, setWidth] = useState<number>(DEFAULT_WIDTH);
  const [aspectRatio, setAspectRatio] = useState<number>(DEFAULT_ASPECT_RATIO);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const currentTimeRef = useRef<number>(0);

  const updateNodeInternals = useUpdateNodeInternals();

  const video: VideoSourceData | undefined = data?.video;

  const height = Math.round(width / aspectRatio);

  const youtubeEmbedUrl = useMemo(() => {
    if (video?.kind !== 'youtube') return '';
    try {
      const url = new URL(video.embedUrl);
      url.searchParams.set('enablejsapi', '1');
      url.searchParams.set('controls', '0');
      url.searchParams.set('rel', '0');
      url.searchParams.set('modestbranding', '1');
      url.searchParams.set('iv_load_policy', '3');
      url.searchParams.set('fs', '0');
      url.searchParams.set('cc_load_policy', '0');
      url.searchParams.set('disablekb', '1');
      url.searchParams.set('playsinline', '1');
      return url.toString();
    } catch {
      return video.embedUrl;
    }
  }, [video]);

  const fileUrl = useMemo(() => {
    if (video?.kind === 'file' && video.file instanceof File) {
      return URL.createObjectURL(video.file);
    }
    return null;
  }, [video]);

  useEffect(() => {
    return () => {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
      }
    };
  }, [fileUrl]);

  // Sync play/pause state with YouTube iframe events
  useEffect(() => {
    if (video?.kind !== 'youtube') return;

    const handleMessage = (event: MessageEvent) => {
      if (
        event.origin !== 'https://www.youtube.com' ||
        event.source !== iframeRef.current?.contentWindow ||
        typeof event.data !== 'string'
      ) {
        return;
      }

      try {
        const payload = JSON.parse(event.data);
        if (payload?.event === 'onStateChange') {
          const playing = payload.info === 1;
          setIsPlaying(playing);
          if (playing) {
            iframeRef.current?.contentWindow?.postMessage(
              JSON.stringify({ event: 'command', func: 'unloadModule', args: ['captions'] }),
              'https://www.youtube.com'
            );
          }
        } else if (payload?.event === 'infoDelivery') {
          if (typeof payload.info?.playerState === 'number') {
            setIsPlaying(payload.info.playerState === 1);
          }
          if (typeof payload.info?.currentTime === 'number') {
            currentTimeRef.current = payload.info.currentTime;
          }
        }
      } catch {
        // Ignore non-JSON messages
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [video?.kind]);

  const handleIframeLoad = useCallback(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(JSON.stringify({ event: 'listening' }), 'https://www.youtube.com');
    win.postMessage(
      JSON.stringify({ event: 'command', func: 'unloadModule', args: ['captions'] }),
      'https://www.youtube.com'
    );
    win.postMessage(
      JSON.stringify({ event: 'command', func: 'unloadModule', args: ['cc'] }),
      'https://www.youtube.com'
    );
  }, []);

  const handleDecreaseSize = useCallback(() => {
    setWidth((prev) => Math.max(MIN_WIDTH, prev - WIDTH_STEP));
  }, []);

  const handleIncreaseSize = useCallback(() => {
    setWidth((prev) => Math.min(MAX_WIDTH, prev + WIDTH_STEP));
  }, []);

  const handleLoadedMetadata = useCallback(() => {
    const el = videoRef.current;
    if (el && el.videoWidth > 0 && el.videoHeight > 0) {
      setAspectRatio(el.videoWidth / el.videoHeight);
    }
  }, []);

  const getCurrentTime = useCallback(() => {
    if (video?.kind === 'youtube') {
      return currentTimeRef.current;
    }
    return videoRef.current?.currentTime ?? 0;
  }, [video?.kind]);

  // Jump & play when a note's timestamp button is clicked
  useEffect(() => {
    const handleSeekEvent = (event: Event) => {
      const detail = (event as CustomEvent<{
        videoNodeId?: string;
        seconds?: number;
      }>).detail;

      if (!detail || detail.videoNodeId !== id || typeof detail.seconds !== 'number') {
        return;
      }

      const targetSeconds = Math.max(0, detail.seconds);
      currentTimeRef.current = targetSeconds;

      if (video?.kind === 'youtube') {
        const win = iframeRef.current?.contentWindow;
        if (!win) return;
        win.postMessage(
          JSON.stringify({ event: 'command', func: 'seekTo', args: [targetSeconds, true] }),
          'https://www.youtube.com'
        );
        win.postMessage(
          JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
          'https://www.youtube.com'
        );
        setIsPlaying(true);
        return;
      }

      const el = videoRef.current;
      if (!el) return;
      el.currentTime = targetSeconds;
      el.play().catch(() => {});
    };

    window.addEventListener(VIDEO_SEEK_EVENT, handleSeekEvent);
    return () => window.removeEventListener(VIDEO_SEEK_EVENT, handleSeekEvent);
  }, [id, video?.kind]);

  if (!video) return null;

  const canDecrease = width > MIN_WIDTH;
  const canIncrease = width < MAX_WIDTH;

  const panelsVisible = !isPlaying && !data?.isCollapsed;

  return (
    <div
      className="w-fit relative"
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
    >
      <NodePanelHost
        left={
          <VideoSidePanel
            nodeId={id}
            isTreeCollapsed={Boolean(data?.isTreeCollapsed)}
            embedded
          />
        }
        leftVisible={panelsVisible}
        bottom={
          <div className="flex items-center p-1.5 px-3 gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDecreaseSize}
                disabled={!canDecrease}
                aria-label="Decrease video size"
                title="Decrease size"
                className="flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white disabled:opacity-35 disabled:cursor-not-allowed duration-200 cursor-pointer"
              >
                <Minus className="size-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={handleIncreaseSize}
                disabled={!canIncrease}
                aria-label="Increase video size"
                title="Increase size"
                className="flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white disabled:opacity-35 disabled:cursor-not-allowed duration-200 cursor-pointer"
              >
                <Plus className="size-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="border-l border-l-neutral-300 dark:border-l-neutral-700 h-5" />

            <AddNoteButton sourceNodeId={id} getCurrentTime={getCurrentTime} />
          </div>
        }
        bottomVisible={panelsVisible}
        offsets={{ left: 124, bottom: 52 }}
      >
        <motion.div
          initial={false}
          animate={{ width }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          onAnimationComplete={() => updateNodeInternals(id)}
          className="relative"
        >
          <div className="relative z-10">
            <CloseBar id={id} title={video.title} />
            <motion.div
              initial={false}
              animate={{ height }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full bg-neutral-100/90 dark:bg-neutral-900/90 border-b border-l border-r border-neutral-300 dark:border-neutral-700 rounded-b-xs p-2 inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 overflow-hidden duration-200"
            >
              {video.kind === 'youtube' ? (
                <iframe
                  ref={iframeRef}
                  src={youtubeEmbedUrl}
                  title={video.title}
                  onLoad={handleIframeLoad}
                  className="w-full h-full rounded-xs bg-black"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  ref={videoRef}
                  src={video.kind === 'file' ? fileUrl ?? undefined : video.url}
                  controls
                  onLoadedMetadata={handleLoadedMetadata}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                  className="w-full h-full rounded-xs bg-black object-contain nodrag"
                />
              )}
            </motion.div>
          </div>
          <NodeHandles hover={hover} />
        </motion.div>
      </NodePanelHost>
    </div>
  );
});
