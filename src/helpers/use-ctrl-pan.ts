import { useEffect, useRef } from 'react';

/**
 * Allows holding Control to synthesize a left-button pan drag over the canvas
 * so users can pan comfortably without holding down the mouse button.
 */
export function useCtrlPan(clearAllInteractions: () => void) {
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const ctrlMouseDownRef = useRef(false);

  useEffect(() => {
    const releaseCtrlMouseDown = () => {
      if (!ctrlMouseDownRef.current) return;
      ctrlMouseDownRef.current = false;
      clearAllInteractions();
      const { x, y } = lastPointerRef.current;
      document.dispatchEvent(
        new MouseEvent('mouseup', {
          bubbles: true,
          cancelable: true,
          view: window,
          button: 0,
          buttons: 0,
          clientX: x,
          clientY: y,
          ctrlKey: false,
        })
      );
    };

    const handleMouseMove = (e: MouseEvent) => {
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      if (ctrlMouseDownRef.current && !e.ctrlKey) {
        releaseCtrlMouseDown();
      }
    };

    const handleMouseUp = () => {
      ctrlMouseDownRef.current = false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Control') {
        if (ctrlMouseDownRef.current) {
          releaseCtrlMouseDown();
        }
        return;
      }

      if (e.repeat || ctrlMouseDownRef.current) return;

      const active = document.activeElement;
      if (
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement ||
        (active instanceof HTMLElement && active.isContentEditable)
      ) {
        return;
      }

      const { x, y } = lastPointerRef.current;
      const el = document.elementFromPoint(x, y);
      if (
        !el ||
        el.tagName === 'IFRAME' ||
        (!el.closest('.react-flow') && !el.closest('[data-shape-overlay]')) ||
        el.closest('.react-flow__panel') ||
        el.closest('button, a, input, textarea, select, [role="button"]')
      ) {
        return;
      }

      ctrlMouseDownRef.current = true;
      el.dispatchEvent(
        new MouseEvent('mousedown', {
          bubbles: true,
          cancelable: true,
          view: window,
          button: 0,
          buttons: 1,
          clientX: x,
          clientY: y,
          ctrlKey: false,
        })
      );
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Control') {
        releaseCtrlMouseDown();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        releaseCtrlMouseDown();
        clearAllInteractions();
      }
    };

    const handleBlur = () => {
      releaseCtrlMouseDown();
      clearAllInteractions();
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [clearAllInteractions]);
}
