import { useUpdateNodeInternals } from '@xyflow/react';
import { motion } from 'framer-motion';
import { memo, useEffect, useRef, type ComponentType } from 'react';
import { NODE_EXIT_DURATION_MS } from '../../helpers/delete-node';
import { playPopSfx } from '../../helpers/pop-sfx';

const ENTER_TRANSITION = {
  duration: 0.28,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

const EXIT_TRANSITION = {
  duration: NODE_EXIT_DURATION_MS / 1000,
  ease: [0.4, 0, 1, 1] as [number, number, number, number],
};

interface AnimatedNodeWrapperProps {
  id: string;
  data?: { isExiting?: boolean };
}

export function withNodeAnimation<P extends object>(
  WrappedComponent: ComponentType<P>
) {
  const AnimatedNode = memo((props: P & AnimatedNodeWrapperProps) => {
    const { id, data } = props;
    const isExiting = Boolean(data?.isExiting);
    const updateNodeInternals = useUpdateNodeInternals();
    const hasEnteredRef = useRef(false);

    useEffect(() => {
      playPopSfx('enter', id);
    }, [id]);

    return (
      <motion.div
        className="w-full h-full relative"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={
          isExiting
            ? { scale: 0.6, opacity: 0 }
            : { scale: 1, opacity: 1 }
        }
        transition={isExiting ? EXIT_TRANSITION : ENTER_TRANSITION}
        style={{
          transformOrigin: 'center center',
          pointerEvents: isExiting ? 'none' : undefined,
        }}
        onAnimationComplete={() => {
          if (!isExiting && !hasEnteredRef.current) {
            hasEnteredRef.current = true;
            updateNodeInternals(id);
          }
        }}
      >
        <WrappedComponent {...props} />
      </motion.div>
    );
  });

  AnimatedNode.displayName = `withNodeAnimation(${
    WrappedComponent.displayName || WrappedComponent.name || 'Node'
  })`;

  return AnimatedNode;
}
