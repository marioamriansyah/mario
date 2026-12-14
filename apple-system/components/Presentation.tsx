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
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{
          transform: dragY !== 0 ? `translateY(${dragY}px)` : undefined,
          transition: dragging ? "none" : "transform 320ms var(--as-ease-fluid)",
          animation: dragY === 0 && !dragging ? "as-sheet-up 340ms var(--as-ease-fluid) both" : undefined,
        }}
        className="as-liquid-glass-thick w-full max-w-lg overflow-hidden rounded-t-[26px] sm:rounded-[26px]"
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
            if (delta > 110 || velocity > 0.25) {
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
      {/* Exact iOS 27 Alert: 300px wide, 34px Smooth Apple radius, 14px padding, 48px full-pill action buttons */}
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="as-alert-title"
        style={{ animation: "as-alert-in 190ms var(--as-ease-out) both" }}
        className="as-liquid-glass-thick w-[300px] overflow-hidden rounded-[34px] p-[14px] text-center"
      >
        <div className="px-2.5 pt-2.5 pb-5">
          <h3 id="as-alert-title" className="as-headline text-[var(--as-label-glass-primary)]">
            {title}
          </h3>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--as-label-glass-secondary)]">
            {message}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="as-pressable h-[48px] cursor-pointer rounded-full bg-[var(--as-fill-secondary)] text-[16px] font-medium text-[var(--as-label-glass-primary)] hover:bg-[var(--as-fill-primary)]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm?.();
              onClose();
            }}
            className={`as-pressable as-hover-bright h-[48px] cursor-pointer rounded-full text-[16px] font-semibold text-white ${
              destructive ? "bg-[var(--as-red)]" : "bg-[var(--as-tint)]"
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
          style={{ animation: "as-menu-in 175ms var(--as-ease-out) both" }}
          className={`as-liquid-glass-thick absolute z-40 mt-2.5 w-64 rounded-[18px] p-4 ${posClass}`}
        >
          {children}
        </div>
      )}
    </div>
  );
}

export interface AnchoredActionSheetItem {
  id: string;
  label: string;
  icon?: AppleSymbolName;
  destructive?: boolean;
  onSelect?: () => void;
}

export interface AnchoredActionSheetProps {
  trigger: React.ReactNode;
  title?: string;
  items: AnchoredActionSheetItem[];
}

/**
 * Exact iOS 27 Action Sheet: floating 260px Liquid Glass card anchored directly
 * above/below the triggering button (replaces legacy full-width bottom stacks).
 */
export function AnchoredActionSheet({
  trigger,
  title,
  items,
}: AnchoredActionSheetProps) {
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

  return (
    <div ref={rootRef} className="relative inline-block">
      <div onClick={() => setOpen((v) => !v)}>{trigger}</div>
      {open && (
        <div
          role="menu"
          style={{
            transformOrigin: "bottom center",
            animation: "as-menu-in 180ms var(--as-ease-out) both",
          }}
          className="as-liquid-glass-thick absolute bottom-full left-1/2 z-40 mb-2.5 w-[260px] -translate-x-1/2 overflow-hidden rounded-[26px] p-2"
        >
          {title && (
            <div className="px-3 pt-1.5 pb-2 text-center text-[12px] font-medium text-[var(--as-label-glass-secondary)]">
              {title}
            </div>
          )}
          <div className="space-y-1">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  item.onSelect?.();
                  setOpen(false);
                }}
                className={`as-pressable flex h-[44px] w-full cursor-pointer items-center justify-between rounded-[14px] px-3.5 text-[15px] font-medium transition-colors hover:bg-[var(--as-glass-active-pill)] ${
                  item.destructive
                    ? "text-[var(--as-red)]"
                    : "text-[var(--as-label-glass-primary)]"
                }`}
              >
                <span>{item.label}</span>
                {item.icon && <AppleIcon name={item.icon} size={17} />}
              </button>
            ))}
          </div>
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
