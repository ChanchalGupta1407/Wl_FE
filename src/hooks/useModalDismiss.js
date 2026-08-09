import { useEffect, useRef } from 'react';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/**
 * Gives a modal the keyboard and screen-reader behaviour `role="dialog"` promises.
 *
 * Declaring `aria-modal="true"` tells assistive tech the rest of the page is inert. If focus is
 * never moved into the panel, that claim is false and the user is stranded behind the scrim — so
 * a dialog that sets the attribute without managing focus is worse than one that sets neither.
 *
 * Handles: initial focus, Escape to close, Tab cycling inside the panel, body scroll lock, and
 * restoring focus to whatever opened the dialog.
 *
 * @param {boolean} isOpen
 * @param {() => void} onClose
 * @returns {React.RefObject<HTMLElement>} ref to spread onto the dialog panel
 *
 * @example
 * const panelRef = useModalDismiss(isOpen, onClose);
 * <div ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="my-title" tabIndex={-1}>
 */
export default function useModalDismiss(isOpen, onClose) {
  const panelRef = useRef(null);
  // Captured in a ref so the cleanup restores focus to the real opener even if the tree re-renders.
  const openerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    openerRef.current = document.activeElement;

    const panel = panelRef.current;
    if (panel) {
      const first = panel.querySelector(FOCUSABLE);
      (first || panel).focus?.({ preventScroll: true });
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose?.();
        return;
      }

      if (event.key !== 'Tab' || !panelRef.current) return;

      const focusable = Array.from(panelRef.current.querySelectorAll(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      document.body.style.overflow = previousOverflow;
      openerRef.current?.focus?.({ preventScroll: true });
    };
  }, [isOpen, onClose]);

  return panelRef;
}
