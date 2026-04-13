import { useCallback } from 'react';
import toastService from '../utils/toastService';

export const useShare = () => {
  const handleShare = useCallback(async ({ title, text, url }) => {
    // We combine them for the clipboard fallback / Whatsapp payload
    const fullText = `${text}\n\n${url}`;

    try {
      // Check if user is on a mobile device natively
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

      // On mobile web, navigator.share works perfectly.
      // On desktop web applications, Windows/Mac native share dialogs often drop text and glitch out.
      if (isMobile && navigator.share) {
        await navigator.share({ 
          title: title, 
          text: text,
          url: url 
        });
      } else {
        // For Desktop Web Application, the most robust way is to copy it directly 
        // to their clipboard so they can paste it anywhere (WhatsApp Web, Email, etc.)
        await navigator.clipboard.writeText(fullText);
        toastService.success('Booking details copied! Now paste it anywhere to share.');
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Error sharing:', error);
        try {
          await navigator.clipboard.writeText(fullText);
          toastService.success('Native share cancelled. Details copied to clipboard instead!');
        } catch (clipboardErr) {
          toastService.error('Failed to copy to clipboard.');
        }
      }
    }
  }, []);

  return { handleShare };
};

