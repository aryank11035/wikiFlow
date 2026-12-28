import { useUpdateNodeInternals } from '@xyflow/react';
import { motion } from 'framer-motion';
import { memo, useContext, useEffect, useRef, useState, type ComponentType } from 'react';
import { NODE_EXIT_DURATION_MS } from '../../helpers/delete-node';
import { playPopSfx } from '../../helpers/pop-sfx';
import { NodeSidePanel } from '../panels/NodeSidePanel';
import { NodeActionPanelContext } from '../provider/node-action-panel-context';

const ENTER_TRANSITION = {
  duration: 0.28,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

const EXIT_TRANSITION = {
  duration: NODE_EXIT_DURATION_MS / 1000,
  ease: [0.4, 0, 1, 1] as [number, number, number, number],
};

const HIDE_BEHIND_TRANSITION = {
  duration: 0.9,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

const UNSTACK_TRANSITION = {
  duration: 1.1,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

interface AnimatedNodeWrapperProps {
  id: string;
  type?: string;
  data?: {
    isExiting?: boolean;
    isTreeCollapsed?: boolean;
    isCollapsed?: boolean;
    isHiddenBehindParent?: boolean;
  };
}

export function withNodeAnimation<P extends object>(
  WrappedComponent: ComponentType<P>
) {
  const AnimatedNode = memo((props: P & AnimatedNodeWrapperProps) => {
    const { id, type, data } = props;
    const isExiting = Boolean(data?.isExiting);
    const isHiddenBehindParent = Boolean(data?.isHiddenBehindParent);
    const [prevHiddenBehindParent, setPrevHiddenBehindParent] =
      useState(isHiddenBehindParent);
    const [isUnstacking, setIsUnstacking] = useState(false);

    if (prevHiddenBehindParent !== isHiddenBehindParent) {
      setPrevHiddenBehindParent(isHiddenBehindParent);
      setIsUnstacking(prevHiddenBehindParent && !isHiddenBehindParent);
    }

    const updateNodeInternals = useUpdateNodeInternals();
    const hasEnteredRef = useRef(false);
    const { activeNodeId, connectingFromNodeId, closePanel } = useContext(
      NodeActionPanelContext
    );

    const isConnectSource = connectingFromNodeId === id;
    const isConnectTargetCandidate =
      type !== 'shapeNode' &&
      connectingFromNodeId !== null &&
      connectingFromNodeId !== id &&
      !isHiddenBehindParent;

    const showSidePanel =
      type !== 'videoNode' &&
      type !== 'shapeNode' &&
      activeNodeId === id &&
      !isExiting &&
      !data?.isCollapsed;

    useEffect(() => {
      playPopSfx('enter', id);
    }, [id]);

    return (
      <motion.div
        className="w-full h-full relative"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={
          isHiddenBehindParent
            ? { scale: 0.25, opacity: 0 }
            : isExiting
              ? { scale: 0.6, opacity: 0 }
              : { scale: 1, opacity: 1 }
        }
        transition={
          isExiting
            ? EXIT_TRANSITION
            : isHiddenBehindParent
              ? HIDE_BEHIND_TRANSITION
              : isUnstacking
                ? UNSTACK_TRANSITION
                : ENTER_TRANSITION
        }
        style={{
          transformOrigin: 'center center',
          pointerEvents: isExiting || isHiddenBehindParent ? 'none' : undefined,
        }}
        onAnimationComplete={() => {
          if (isUnstacking) {
            setIsUnstacking(false);
          }
          if (!isExiting && !isHiddenBehindParent && !hasEnteredRef.current) {
            hasEnteredRef.current = true;
            updateNodeInternals(id);
          }
        }}
      >
        {type !== 'videoNode' && type !== 'shapeNode' && (
          <NodeSidePanel
            nodeId={id}
            visible={showSidePanel}
            canStack={type !== 'stickyNode'}
            isTreeCollapsed={Boolean(data?.isTreeCollapsed)}
            onClose={closePanel}
          />
        )}
        <div
          className={`w-full h-full relative z-10 rounded-xs ${
            isConnectSource
              ? 'ring-2 ring-blue-500/80 ring-offset-2 ring-offset-transparent'
              : isConnectTargetCandidate
                ? 'cursor-crosshair hover:ring-2 hover:ring-blue-400/60 hover:ring-offset-2 hover:ring-offset-transparent'
                : ''
          }`}
        >
          <WrappedComponent {...props} />
        </div>
      </motion.div>
    );
  });

  AnimatedNode.displayName = `withNodeAnimation(${
    WrappedComponent.displayName || WrappedComponent.name || 'Node'
  })`;

  return AnimatedNode;
}
