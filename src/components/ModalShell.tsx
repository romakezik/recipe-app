import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { CloseIcon } from "./icons";

const FOCUSABLE =
  "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

const openPanels: HTMLElement[] = [];

interface ModalShellProps {
  onClose: () => void;
  labelledBy?: string;
  ariaLabel?: string;
  role?: "dialog" | "alertdialog";
  className?: string;
  children: ReactNode;
}

export default function ModalShell({
  onClose,
  labelledBy,
  ariaLabel,
  role = "dialog",
  className = "p-6",
  children,
}: ModalShellProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  const isTop = () => openPanels[openPanels.length - 1] === panelRef.current;

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const restoreFocusTo =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    openPanels.push(panel);
    const focusables = panel.querySelectorAll<HTMLElement>(FOCUSABLE);
    (focusables[0] ?? panel).focus();

    return () => {
      const index = openPanels.indexOf(panel);
      if (index !== -1) openPanels.splice(index, 1);
      if (restoreFocusTo && document.contains(restoreFocusTo)) {
        restoreFocusTo.focus();
      }
    };
  }, []);

  useEffect(() => {
    const handleKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape" && isTop()) onClose();
    };
    window.addEventListener("keydown", handleKey, true);
    return () => window.removeEventListener("keydown", handleKey, true);
  }, [onClose]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const handleTab = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !isTop()) return;
    const panel = panelRef.current;
    if (!panel) return;

    const items = Array.from(
      panel.querySelectorAll<HTMLElement>(FOCUSABLE),
    ).filter((el) => el.offsetParent !== null);

    if (items.length === 0) {
      e.preventDefault();
      panel.focus();
      return;
    }

    const first = items[0];
    const last = items[items.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 sm:p-6"
    >
      <div
        ref={panelRef}
        role={role}
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : ariaLabel}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleTab}
        tabIndex={-1}
        className={`relative max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-xl outline-none ${className}`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute top-3 right-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-stone-500 transition-colors hover:bg-stone-100 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none"
        >
          <CloseIcon className="h-5 w-5" />
        </button>

        {children}
      </div>
    </div>
  );
}
