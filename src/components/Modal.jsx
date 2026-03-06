import { createPortal } from 'react-dom';
import { useEffect } from 'react';
import Button from './common/Button';
import { HiXMark } from 'react-icons/hi2';

function Modal({ children, onClose, showCloseButton = true, title, className, maxWidthClassName = 'max-w-md' }) {
  useEffect(() => {
    const handleEsc = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center black-bg bg-opacity-40 backdrop-blur-sm px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`relative py-6 px-0 bg-color-custom rounded-lg w-full border border-primary ${maxWidthClassName}`}
        style={{ boxShadow: '2px 4px 8px 6px rgba(0, 1, 1, 0.1)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {showCloseButton && (
          <Button
            className="absolute top-2 right-4 p-1 rounded-full bg-primary"
            type="button"
            onClick={onClose}
            aria-label="Close modal"
          >
            <HiXMark className="xl:w-4 xl:h-4 white-text" />
          </Button>
        )}

        <div className={className || 'px-6'}>
          {title && (
            <h2 className="text-lg font-semibold mb-4 pr-6">{title}</h2>
          )}
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default Modal;
