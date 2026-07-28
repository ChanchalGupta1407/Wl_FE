import React, { useEffect, useState, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { FiX, FiImage } from 'react-icons/fi';
import Button from './Button';

const QRScannerModal = ({ isOpen, onClose, onScanSuccess }) => {
  const [error, setError] = useState(null);
  const scannerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(console.error);
        scannerRef.current = null;
      }
      return;
    }

    // Reset error state when reopening
    setError(null);

    const startScanner = async () => {
      try {
        const scanner = new Html5Qrcode('qr-reader');
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          (decodedText, decodedResult) => {
            if (scannerRef.current) {
              scannerRef.current.stop().then(() => {
                scannerRef.current = null;
                onScanSuccess(decodedText);
              }).catch((err) => {
                console.error('Failed to stop scanner after success:', err);
                onScanSuccess(decodedText); // Still call success even if stop fails
              });
            } else {
              onScanSuccess(decodedText);
            }
          },
          (errorMessage) => {
            // Ignore scan failures (happens every frame a QR code isn't found)
          }
        );
      } catch (err) {
        console.error('Failed to start scanner:', err);
        setError('Failed to access camera. Please ensure permissions are granted and camera is not used by another app.');
      }
    };

    // A small delay helps in mobile webviews to ensure the DOM element is fully rendered and ready
    const timer = setTimeout(() => {
      startScanner();
    }, 500);

    return () => {
      clearTimeout(timer);
      if (scannerRef.current) {
        scannerRef.current.stop().catch(console.error);
        scannerRef.current = null;
      }
    };
  }, [isOpen, onScanSuccess]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      // Use a separate instance for file scanning to avoid "ongoing camera scan" errors
      const fileScanner = new Html5Qrcode('qr-reader-file');
      const decodedText = await fileScanner.scanFile(file, true);
      
      if (scannerRef.current) {
        if (scannerRef.current.getState() === 2) {
            await scannerRef.current.stop().catch(() => {});
        }
        scannerRef.current = null;
      }
      onScanSuccess(decodedText);
    } catch (err) {
      console.error('Error scanning file:', err);
      setError('Could not find a valid QR code in the uploaded image. Please try another.');
      e.target.value = '';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative bg-white rounded-lg shadow-2xl w-full max-w-md p-6 m-4 border border-gray-100">
        <Button
          onClick={() => {
            if (scannerRef.current) {
              scannerRef.current.stop().catch(console.error);
              scannerRef.current = null;
            }
            onClose();
          }}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 focus:outline-none shadow-none bg-transparent p-1 rounded-full hover:bg-gray-100 transition-colors"
        >
          <FiX className="w-6 h-6" />
        </Button>
        <h2 className="text-xl font-bold mb-4 text-center">Scan QR Code</h2>

        {error && <p className="text-red-500 text-center mb-4 px-2 text-sm">{error}</p>}

        <div className="relative w-full bg-gray-50 rounded-lg overflow-hidden min-h-[300px] flex flex-col items-center justify-center border border-gray-200">
          <div id="qr-reader" className="absolute inset-0 w-full h-full z-10"></div>
          {!error && (
             <div className="flex flex-col items-center text-gray-400 z-0">
                <svg className="animate-spin h-8 w-8 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p>Starting camera...</p>
             </div>
          )}
        </div>
        <div id="qr-reader-file" className="hidden"></div>

        <p className="text-sm text-gray-500 text-center mt-4">
          Point your camera at a WorkLeisure QR code.
        </p>

        <div className="mt-6 flex justify-center">
           <label className="cursor-pointer flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 py-2 px-4 rounded-lg transition-colors w-full">
             <FiImage className="w-5 h-5" /> 
             <span className="font-medium">Upload from Gallery</span>
             <input 
               type="file" 
               accept="image/*" 
               className="hidden" 
               onChange={handleImageUpload} 
             />
           </label>
        </div>
      </div>
    </div>
  );
};

export default QRScannerModal;
