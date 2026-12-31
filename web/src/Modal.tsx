import { useEffect, useRef, type ReactNode } from 'react';

interface ModalProps {
  title: string;
  isWide?: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function Modal({ title, isWide = false, onClose, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={isWide ? 'modal wide' : 'modal'}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="modal-content">
        <header>
          <h2>{title}</h2>
          <button type="button" className="link-button" onClick={onClose}>
            Đóng
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
