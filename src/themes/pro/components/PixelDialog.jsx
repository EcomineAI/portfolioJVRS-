import { useLayoutEffect, useRef } from 'react';
import { closeCurtain } from '@lib/themeTransition.js';

/** Asks before leaving for the pixel theme. Esc, the backdrop and "Stay here" all cancel. */
export default function PixelDialog({ href, onClose }) {
  const ref = useRef(null);

  // Layout effect: its cleanup runs while the dialog is still in the page, so focus can go back.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close(); // also returns focus to the link that opened it
  }, []);

  const go = () => {
    onClose();
    window.dispatchEvent(new CustomEvent('theme:leave'));
    closeCurtain().then(() => window.location.assign(href));
  };

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="pixel-dialog-title"
      aria-describedby="pixel-dialog-text"
      onCancel={e => { e.preventDefault(); onClose(); }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="dialog__body">
        <h2 id="pixel-dialog-title">Are you sure?</h2>
        <p id="pixel-dialog-text">
          You are about to enter the pixel-art version: the same projects in a playful retro style, with sounds and games.
          You can come back any time.
        </p>
        <div className="dialog__actions">
          <button type="button" className="btn" onClick={go}>Yes, go pixel</button>
          <button type="button" className="btn btn--plain" onClick={onClose}>Stay here</button>
        </div>
      </div>
    </dialog>
  );
}
