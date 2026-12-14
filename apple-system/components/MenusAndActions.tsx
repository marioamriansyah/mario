import * as React from "react";
import { AppleIcon, type AppleSymbolName } from "./AppleIcon";

export type AppleButtonVariant =
  | "filled"
  | "tinted"
  | "gray"
  | "plain"
  | "glass"
  | "stainedGlass"
  | "destructive";

export interface AppleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: AppleButtonVariant;
  size?: "sm" | "md" | "lg";
  capsule?: boolean;
  icon?: AppleSymbolName;
}

export function AppleButton({
  variant = "filled",
  size = "md",
  capsule = true,
  icon,
  className = "",
  children,
  ...props
}: AppleButtonProps) {
  const sizeClass =
    size === "sm"
      ? "min-h-[34px] px-3.5 text-[13px] gap-1.5"
      : size === "lg"
      ? variant === "glass"
        ? "min-h-[46px] px-5 text-[16px] gap-2"
        : "min-h-[50px] px-6 text-[17px] gap-2.5"
      : "min-h-[44px] px-5 text-[15px] gap-2"; // iOS 27: 50pt Large, 46pt Glass, 44pt Regular

  const shapeClass = capsule ? "rounded-full" : "rounded-[14px]";

  const variantClass: Record<AppleButtonVariant, string> = {
    filled: "as-hover-bright bg-[var(--as-tint)] text-white",
    tinted: "bg-[var(--as-tint-soft)] text-[var(--as-tint)]",
    gray: "bg-[var(--as-fill-tertiary)] text-[var(--as-label-primary)] hover:bg-[var(--as-fill-secondary)]",
    plain: "bg-transparent text-[var(--as-tint)] hover:bg-[var(--as-fill-quaternary)]",
    glass: "as-liquid-glass text-[var(--as-label-primary)]",
    stainedGlass: "as-hover-bright as-stained-glass font-semibold",
    destructive: "bg-[color-mix(in_srgb,var(--as-red)_12%,transparent)] text-[var(--as-red)] hover:bg-[color-mix(in_srgb,var(--as-red)_18%,transparent)]",
  };

  return (
    <button
      type="button"
      className={`as-pressable inline-flex cursor-pointer items-center justify-center font-medium select-none disabled:pointer-events-none disabled:opacity-40 ${sizeClass} ${shapeClass} ${variantClass[variant]} ${className}`}
      {...props}
    >
      {icon && <AppleIcon name={icon} size={size === "sm" ? 15 : 17} />}
      {children}
    </button>
  );
}

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
  icon?: AppleSymbolName;
}

export interface SegmentedControlProps<T extends string = string> {
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  size?: "sm" | "md";
  glass?: boolean;
}

export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  size = "md",
  glass = false,
}: SegmentedControlProps<T>) {
  const btnRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const [pill, setPill] = React.useState<{ left: number; width: number }>({ left: 0, width: 0 });
  const [ready, setReady] = React.useState(false);

  const activeIdx = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );

  const measure = React.useCallback(() => {
    const el = btnRefs.current[activeIdx];
    if (!el) return;
    setPill({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activeIdx]);

  React.useLayoutEffect(() => {
    measure();
  }, [measure, options.length]);

  React.useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const heightClass = size === "sm" ? "h-[28px] text-[13px]" : "h-[36px] text-[14px]";

  return (
    <div
      role="tablist"
      className={`relative inline-flex items-center rounded-full p-[3px] select-none ${
        glass ? "as-liquid-glass" : "bg-[var(--as-fill-tertiary)]"
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[3px] bottom-[3px] left-0 rounded-full"
        style={{
          width: pill.width,
          transform: `translateX(${pill.left}px)`,
          background: glass ? "var(--as-glass-active-pill)" : "var(--as-segment-active-bg)",
          boxShadow: glass ? "none" : "var(--as-segment-active-shadow)",
          transition: ready
            ? "transform 240ms var(--as-ease-fluid), width 240ms var(--as-ease-fluid)"
            : "none",
        }}
      />
      {options.map((opt, idx) => {
        const active = idx === activeIdx;
        return (
          <button
            key={opt.value}
            ref={(n) => {
              btnRefs.current[idx] = n;
            }}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`relative z-10 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 font-medium transition-colors duration-150 ${heightClass} ${
              active
                ? "text-[var(--as-label-primary)]"
                : "text-[var(--as-label-secondary)] hover:text-[var(--as-label-primary)]"
            }`}
          >
            {opt.icon && <AppleIcon name={opt.icon} size={14} />}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export interface PullDownMenuItem {
  id: string;
  label: string;
  icon?: AppleSymbolName;
  checked?: boolean;
  destructive?: boolean;
  separatorBefore?: boolean;
  onSelect?: () => void;
}

export interface PullDownMenuProps {
  triggerLabel: string;
  triggerIcon?: AppleSymbolName;
  items: PullDownMenuItem[];
  align?: "left" | "right";
}

export function PullDownMenu({
  triggerLabel,
  triggerIcon = "chevron-down",
  items,
  align = "left",
}: PullDownMenuProps) {
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative inline-block">
      <AppleButton
        variant="glass"
        size="md"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span>{triggerLabel}</span>
        <AppleIcon name={triggerIcon} size={15} />
      </AppleButton>

      {open && (
        <div
          role="menu"
          style={{
            transformOrigin: align === "right" ? "top right" : "top left",
            animation: "as-menu-in 180ms var(--as-ease-out) both",
          }}
          className={`as-liquid-glass-thick absolute z-40 mt-2 w-56 overflow-hidden rounded-[16px] py-1.5 ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {items.map((item) => (
            <React.Fragment key={item.id}>
              {item.separatorBefore && (
                <div className="my-1.5 h-[1px] bg-[var(--as-separator)]" />
              )}
              <button
                role="menuitem"
                type="button"
                onClick={() => {
                  item.onSelect?.();
                  setOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2 text-left text-[14px] transition-colors hover:bg-[var(--as-fill-tertiary)] ${
                  item.destructive
                    ? "text-[var(--as-red)]"
                    : "text-[var(--as-label-primary)]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="flex w-4 items-center justify-center">
                    {item.checked && <AppleIcon name="checkmark" size={14} />}
                  </span>
                  <span>{item.label}</span>
                </span>
                {item.icon && (
                  <AppleIcon
                    name={item.icon}
                    size={16}
                    className={
                      item.destructive
                        ? "text-[var(--as-red)]"
                        : "text-[var(--as-label-secondary)]"
                    }
                  />
                )}
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}

export interface FloatingGlassToolbarProps {
  actions: Array<{
    id: string;
    label: string;
    icon: AppleSymbolName;
    primary?: boolean;
    onClick?: () => void;
  }>;
  onClose?: () => void;
}

export function FloatingGlassToolbar({ actions, onClose }: FloatingGlassToolbarProps) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        role="toolbar"
        aria-label="Floating Liquid Glass actions"
        className="as-liquid-glass inline-flex h-[44px] items-center gap-1 rounded-full p-1"
      >
        {actions.map((act) => (
          <button
            key={act.id}
            type="button"
            onClick={act.onClick}
            aria-label={act.label}
            title={act.label}
            className={`as-pressable inline-flex h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium ${
              act.primary
                ? "as-stained-glass"
                : "text-[var(--as-label-glass-primary)] hover:bg-[var(--as-glass-active-pill)]"
            }`}
          >
            <AppleIcon name={act.icon} size={16} />
            <span>{act.label}</span>
          </button>
        ))}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="as-liquid-glass as-pressable flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full text-[var(--as-label-glass-primary)]"
        >
          <AppleIcon name="xmark" size={14} weight="semibold" />
        </button>
      )}
    </div>
  );
}

export interface EditMenuProps {
  actions: Array<{ id: string; label: string; onClick?: () => void }>;
}

export function EditMenu({ actions }: EditMenuProps) {
  return (
    <div
      role="menu"
      aria-label="Edit Menu"
      className="as-liquid-glass-thick inline-flex h-[40px] items-center divide-x divide-[var(--as-separator)] overflow-hidden rounded-full px-1"
    >
      {actions.map((act) => (
        <button
          key={act.id}
          type="button"
          role="menuitem"
          onClick={act.onClick}
          className="as-pressable h-full cursor-pointer px-3.5 text-[13px] font-medium text-[var(--as-label-glass-primary)] hover:bg-[var(--as-glass-active-pill)]"
        >
          {act.label}
        </button>
      ))}
    </div>
  );
}
