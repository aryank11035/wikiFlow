import { useCallback, useRef, type RefObject } from 'react';

export function useFlowInteractions(wrapperRef: RefObject<HTMLDivElement | null>) {
  const interactionFlagsRef = useRef({
    draggingNode: false,
    connecting: false,
    moving: false,
  });

  const syncDraggingClass = useCallback(() => {
    const { draggingNode, connecting, moving } = interactionFlagsRef.current;
    wrapperRef.current?.classList.toggle(
      'is-dragging-flow',
      draggingNode || connecting || moving
    );
  }, [wrapperRef]);

  const clearAllInteractions = useCallback(() => {
    interactionFlagsRef.current.draggingNode = false;
    interactionFlagsRef.current.connecting = false;
    interactionFlagsRef.current.moving = false;
    syncDraggingClass();
  }, [syncDraggingClass]);

  const onNodeDragStart = useCallback(() => {
    interactionFlagsRef.current.draggingNode = true;
    syncDraggingClass();
  }, [syncDraggingClass]);

  const onNodeDragStop = useCallback(() => {
    interactionFlagsRef.current.draggingNode = false;
    syncDraggingClass();
  }, [syncDraggingClass]);

  const onConnectStart = useCallback(() => {
    interactionFlagsRef.current.connecting = true;
    syncDraggingClass();
  }, [syncDraggingClass]);

  const onConnectEnd = useCallback(() => {
    interactionFlagsRef.current.connecting = false;
    syncDraggingClass();
  }, [syncDraggingClass]);

  const onMoveStart = useCallback(() => {
    interactionFlagsRef.current.moving = true;
    syncDraggingClass();
  }, [syncDraggingClass]);

  const onMoveEnd = useCallback(() => {
    interactionFlagsRef.current.moving = false;
    syncDraggingClass();
  }, [syncDraggingClass]);

  return {
    clearAllInteractions,
    onNodeDragStart,
    onNodeDragStop,
    onConnectStart,
    onConnectEnd,
    onMoveStart,
    onMoveEnd,
  };
}
