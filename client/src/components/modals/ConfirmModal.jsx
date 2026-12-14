import React, { useEffect, useId, useRef } from 'react';

// danger: a red confirm button, for actions that delete something
function ConfirmModal({ onClose, onConfirm, header, message, confirmLabel = 'Confirm', danger = false }) {
  const titleId = useId();
  const descId = useId();

  const dialogRef = useRef(null);
  const cancelButtonRef = useRef(null);
  const previouslyFocusedRef = useRef(null);

  useEffect(() => {
    previouslyFocusedRef.current = document.activeElement;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (cancelButtonRef.current) {
      cancelButtonRef.current.focus();
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );

        const list = Array.from(focusables).filter(
          (el) =>
            !el.hasAttribute('disabled') &&
            el.getAttribute('aria-hidden') !== 'true',
        );

        if (!list.length) return;

        const first = list[0];
        const last = list[list.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          last.focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === last) {
          first.focus();
          e.preventDefault();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown, true);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown, true);
      if (previouslyFocusedRef.current?.focus) {
        previouslyFocusedRef.current.focus();
      }
    };
  }, [onClose]);

  return (
    <div className='fixed inset-0 z-50 bg-colour2/50 backdrop-blur-sm flex items-center justify-center px-6'>
      <div
        ref={dialogRef}
        role='dialog'
        aria-modal='true'
        aria-labelledby={titleId}
        aria-describedby={descId}
        className='bg-colour1 text-colour2 rounded-2xl shadow-xl w-full max-w-md p-6 font-poppins'
      >
        <h2 id={titleId} className='text-xl font-semibold mb-2'>
          {header}
        </h2>
        <p id={descId} className='text-colour7 mb-6'>
          {message}
        </p>
        <div className='flex justify-end gap-3'>
          <button
            ref={cancelButtonRef}
            type='button'
            className='rounded-full border border-solid border-colour9 px-5 py-2 text-sm font-semibold hover:bg-colour3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-colour6'
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type='button'
            className={`rounded-full px-5 py-2 text-sm font-semibold text-colour1 focus-visible:outline-2 focus-visible:outline-offset-2 ${
              danger
                ? 'bg-red-700 hover:bg-red-800 focus-visible:outline-red-700'
                : 'bg-colour6 hover:brightness-125 focus-visible:outline-colour6'
            }`}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
