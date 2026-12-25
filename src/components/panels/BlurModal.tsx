import type { ReactNode } from 'react';
import { BlurBackdrop, BlurModalWrapper } from './BlurModalWrapper';

export { BlurBackdrop };

interface BlurModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  icon?: ReactNode;
  hideHeader?: boolean;
  className?: string;
  children: ReactNode;
}

export const BlurModal = ({
  isOpen,
  onClose,
  title,
  className = '',
  children,
}: BlurModalProps) => {
  return (
    <BlurModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      label={title}
      className={className}
    >
      {children}
    </BlurModalWrapper>
  );
};
