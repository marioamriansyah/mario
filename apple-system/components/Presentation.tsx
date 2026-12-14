import * as React from "react";
import { AppleIcon, type AppleSymbolName } from "./AppleIcon";

function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

export interface AppleSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function AppleSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
}: AppleSheetProps) {
  const [dragY, setDragY] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);
  const dragStart = React.useRef<{ y: number; t: number } | null>(null);

  React.useEffect(() => {
    if (!open) {
      setDragY(0);
      setDragging(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <style>{`@keyframes asSheetUp { from { opacity: 0; transform: translateY(28%); } to { opacity: 1; transform: translateY(0); } }`}</style>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{
          transform: dragY !== 0 ? `translateY(${dragY}px)` : undefined,
          transition: dragging ? "none" : "transform 340ms var(--as-ease-fluid)",
          animation: dragY === 0 && !dragging ? "asSheetUp 360ms var(--as-ease-fluid) both" : undefined,
        }}
        className="as-liquid-glass-thick w-full max-w-lg overflow-hidden rounded-t-[30px] sm:rounded-[30px]"
      >
        {/* Grabber handle (1:1 pointer tracking + rubber-band upward + velocity dismiss) */}
        <div
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            dragStart.current = { y: e.clientY, t: performance.now() };
            setDragging(true);
          }}
          onPointerMove={(e) => {
            if (!dragStart.current) return;
            const delta = e.clientY - dragStart.current.y;
            if (delta < 0) {
              setDragY(-rubberband(Math.abs(delta), 240));
            } else {
              setDragY(delta);
            }
          }}
          onPointerUp={(e) => {
            if (!dragStart.current) return;
            const delta = e.clientY - dragStart.current.y;
            const dt = Math.max(1, performance.now() - dragStart.current.t);
            const velocity = delta / dt; // px/ms
            dragStart.current = null;
            setDragging(false);
            if (delta > 110 || velocity > 0.55) {
              onClose();
            } else {
              setDragY(0);
            }
          }}
          className="flex cursor-grab touch-none flex-col items-center pt-2.5 pb-1 active:cursor-grabbing"
        >
          <span className="h-[5px] w-9 rounded-full bg-[var(--as-label-tertiary)]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-2 pb-4">
          <div>
            <h3 className="as-title-3 text-[var(--as-label-primary)]">{title}</h3>
            {subtitle && (
              <p className="mt-0.5 text-[13px] text-[var(--as-label-secondary)]">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sheet"
            className="as-pressable flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[var(--as-fill-tertiary)] text-[var(--as-label-secondary)] hover:text-[var(--as-label-primary)]"
          >
            <AppleIcon name="xmark" size={14} weight="semibold" />
          </button>
        </div>

        <div className="px-6 pb-6">{children}</div>
      </div>
    </div>
  );
}

export interface AppleAlertProps {
  open: boolean;
  onClose: () => void;
  title: string;
  message: string;
  cancelLabel?: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm?: () => void;
}

export function AppleAlert({
  open,
  onClose,
  title,
  message,
  cancelLabel = "Cancel",
  confirmLabel = "Confirm",
  destructive = false,
  onConfirm,
}: AppleAlertProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/38 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <style>{`@keyframes asAlertIn { from { opacity: 0; transform: scale(1.06); } to { opacity: 1; transform: scale(1); } }`}</style>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="as-alert-title"
        style={{ animation: "asAlertIn 200ms var(--as-ease-out) both" }}
        className="as-liquid-glass-thick w-[280px] overflow-hidden rounded-[22px] text-center"
      >
        <div className="px-5 pt-5 pb-4">
          <h3 id="as-alert-title" className="as-headline text-[var(--as-label-primary)]">
            {title}
          </h3>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--as-label-secondary)]">
            {message}
          </p>
        </div>

        <div className="grid grid-cols-2 divide-x divide-[var(--as-separator)] border-t border-[var(--as-separator)]">
          <button
            type="button"
            onClick={onClose}
            className="h-[44px] cursor-pointer text-[16px] font-normal text-[var(--as-tint)] transition-colors hover:bg-[var(--as-fill-quaternary)] active:bg-[var(--as-fill-tertiary)]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm?.();
              onClose();
            }}
            className={`h-[44px] cursor-pointer text-[16px] font-semibold transition-colors hover:bg-[var(--as-fill-quaternary)] active:bg-[var(--as-fill-tertiary)] ${
              destructive ? "text-[var(--as-red)]" : "text-[var(--as-tint)]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export interface ApplePopoverProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  origin?: "top-left" | "top-center" | "top-right";
}

export function ApplePopover({
  trigger,
  children,
  origin = "top-left",
}: ApplePopoverProps) {
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const posClass =
    origin === "top-right"
      ? "right-0 origin-top-right"
      : origin === "top-center"
      ? "left-1/2 -translate-x-1/2 origin-top"
      : "left-0 origin-top-left";

  return (
    <div ref={rootRef} className="relative inline-block">
      <div onClick={() => setOpen((v) => !v)}>{trigger}</div>
      {open && (
        <div
          style={{ animation: "asPopIn 175ms var(--as-ease-out) both" }}
          className={`as-liquid-glass-thick absolute z-40 mt-2.5 w-64 rounded-[20px] p-4 ${posClass}`}
        >
          <style>{`@keyframes asPopIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`}</style>
          {children}
        </div>
      )}
    </div>
  );
}

export interface NotificationBannerProps {
  appName: string;
  title: string;
  message: string;
  timeAgo?: string;
  icon?: AppleSymbolName;
  iconBg?: string;
  onDismiss?: () => void;
}

export function NotificationBanner({
  appName,
  title,
  message,
  timeAgo = "now",
  icon = "sparkles",
  iconBg = "var(--as-tint)",
  onDismiss,
}: NotificationBannerProps) {
  return (
    <div className="as-liquid-glass flex w-full max-w-md items-center gap-3.5 rounded-[24px] p-3.5">
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] text-white shadow-sm"
        style={{ background: iconBg }}
      >
        <AppleIcon name={icon} size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate text-[13px] font-semibold text-[var(--as-label-primary)]">
            {title}
          </span>
          <span className="shrink-0 text-[11px] text-[var(--as-label-tertiary)]">
            {appName} · {timeAgo}
          </span>
        </div>
        <p className="truncate text-[13px] text-[var(--as-label-secondary)]">
          {message}
        </p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="as-pressable flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-[var(--as-fill-tertiary)] text-[var(--as-label-secondary)]"
        >
          <AppleIcon name="xmark" size={11} />
        </button>
      )}
    </div>
  );
}
