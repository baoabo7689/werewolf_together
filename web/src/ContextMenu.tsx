import { useEffect, useRef, type ReactNode } from 'react';

const menuWidth = 170;

export interface ContextMenuItem {
  label: string;
  isEnabled: boolean;
  action: () => void;
}

interface ContextMenuProps {
  label: string;
  anchor: DOMRect;
  items: ContextMenuItem[];
  onClose: () => void;
  children: ReactNode;
}

export function ContextMenu({ label, anchor, items, onClose, children }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) onClose();
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('pointerdown', closeOnOutsidePress);
    window.addEventListener('keydown', closeOnEscape);
    window.addEventListener('resize', onClose);
    return () => {
      window.removeEventListener('pointerdown', closeOnOutsidePress);
      window.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('resize', onClose);
    };
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      className="context-menu"
      role="menu"
      aria-label={label}
      style={{
        width: menuWidth,
        left: Math.max(8, Math.min(anchor.right + 4, window.innerWidth - menuWidth - 8)),
        ...(anchor.top < window.innerHeight / 2
          ? { top: Math.max(8, anchor.top) }
          : { bottom: Math.max(8, window.innerHeight - anchor.bottom) }),
      }}
    >
      {children}
      {children && <hr />}
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          role="menuitem"
          disabled={!item.isEnabled}
          onClick={() => {
            item.action();
            onClose();
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
