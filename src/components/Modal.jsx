import { createPortal } from "react-dom";

import { HiXMark } from "react-icons/hi2";

function Modal({ children, onClose }) {
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#12111280] bg-opacity-40 backdrop-blur-sm transition-all duration-500">
      <div className="relative bg-white rounded-lg max-w-md w-full transform transition-all duration-500" style={{boxShadow: '2px 4px 8px 6px rgba(0, 1, 1, 0.1)'}}>
        <button
          className="absolute top-3 right-3 p-2 z-20 rounded-full bg-white/20 hover:bg-white/30 transition-all duration-200"
          onClick={onClose}
        >
          <HiXMark className="w-6 h-6 text-white" />
        </button>
        <div>{children}</div>
      </div>
    </div>,
    document.body
  );
}

export default Modal;
