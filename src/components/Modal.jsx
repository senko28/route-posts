import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { XIcon } from './icons';

/** Accessible modal: closes on Escape / backdrop click (unless `locked`), locks body scroll. */
export default function Modal({ open, onClose, title, children, locked = false, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape' && !locked) onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, locked]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => !locked && onClose()} />
      <div role="dialog" aria-modal="true" aria-label={title} className={`card relative w-full ${maxWidth} max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <button type="button" onClick={onClose} disabled={locked} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Close">
            <XIcon />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
