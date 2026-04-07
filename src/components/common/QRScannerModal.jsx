import React, { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { FiX } from 'react-icons/fi';
import Button from './Button';

const QRScannerModal = ({ isOpen, onClose, onScanSuccess }) => {
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen) return;

    const scanner = new Html5QrcodeScanner(
      'qr-reader',
      { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        rememberLastUsedCamera: true
      },
      false,
    );

    const onScan = (decodedText, decodedResult) => {
      scanner.clear();
      onScanSuccess(decodedText);
    };

    const onError = (errorMessage) => {
      // Avoid spamming the console with "QR code not found" errors
      // console.warn(errorMessage);
    };

    scanner.render(onScan, onError);

    return () => {
      scanner.clear().catch((error) => {
        console.error('Failed to clear html5QrcodeScanner. ', error);
      });
    };
  }, [isOpen, onScanSuccess]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <style>{`
        #qr-reader__dashboard_section_csr span {
          display: none !important;
        }
      `}</style>
      <div className="relative bg-white rounded-lg shadow-2xl w-full max-w-md p-6 m-4 border border-gray-100">
        <Button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 focus:outline-none shadow-none bg-transparent p-1 rounded-full hover:bg-gray-100 transition-colors"
        >
          <FiX className="w-6 h-6" />
        </Button>
        <h2 className="text-xl font-bold mb-4 text-center">Scan QR Code</h2>

        {error && <p className="text-red-500 text-center mb-2">{error}</p>}

        <div id="qr-reader" className="w-full"></div>

        <p className="text-sm text-gray-500 text-center mt-4">
          Point your camera at a Workleisure QR code.
        </p>
      </div>
    </div>
  );
};

export default QRScannerModal;
