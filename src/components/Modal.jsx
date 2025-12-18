import { createPortal } from 'react-dom';
import Button from './common/Button';

import { HiXMark } from 'react-icons/hi2';

function Modal({ children, onClose }) {
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center black-bg bg-opacity-40 backdrop-blur-sm transition-all duration-500  ">
      <div
        className="relative py-6 px-4 bg-color-custom rounded-lg max-w-md w-full transform transition-all duration-500 border border-primary"
        style={{ boxShadow: '2px 4px 8px 6px rgba(0, 1, 1, 0.1)' }}
      >
        <Button
          className="absolute top-4 lg:top-2  lg:mt-1 right-3 p-2 z-20 rounded-full bg-primary
            transition-all duration-200"
          onClick={onClose}
        >
          <HiXMark className="xl:w-4 xl:h-4 white-text" />
        </Button>
        <div>{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export default Modal;
