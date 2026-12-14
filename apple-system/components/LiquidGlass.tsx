import * as React from "react";
import { AppleIcon, type AppleSymbolName } from "./AppleIcon";

export interface LiquidGlassSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "regular" | "thick" | "clear" | "stained";
  shape?: "capsule" | "rounded" | "panel";
  padding?: "none" | "sm" | "md" | "lg";
}

const SHAPE_CLASSES = {
  capsule: "rounded-full",
  rounded: "rounded-[22px]",
  panel: "rounded-[28px]",
};

const PAD_CLASSES = {
  none: "",
  sm: "px-3.5 py-2",
  md: "p-4",
  lg: "p-6",
};

export function LiquidGlassSurface({
  variant = "regular",
  shape = "rounded",
  padding = "md",
  className = "",
  children,
  ...props
}: LiquidGlassSurfaceProps) {
  const mat =
    variant === "stained"
      ? "as-stained-glass"
      : variant === "thick"
      ? "as-liquid-glass-thick"
      : variant === "clear"
      ? "as-liquid-glass-clear"
      : "as-liquid-glass";

  return (
    <div
      className={`${mat} ${SHAPE_CLASSES[shape]} ${PAD_CLASSES[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export interface InsetGroupedListProps {
  header?: string;
  footer?: string;
  children: React.ReactNode;
  className?: string;
}

export function InsetGroupedList({
  header,
  footer,
  children,
  className = "",
}: InsetGroupedListProps) {
  return (
    <div className={`w-full ${className}`}>
      {header && (
        <div className="px-4 pb-1.5 text-[12px] font-medium tracking-[0.02em] uppercase text-[var(--as-label-secondary)]">
          {header}
        </div>
      )}
      <div className="as-material-card overflow-hidden rounded-[18px] divide-y divide-[var(--as-separator)]">
        {children}
      </div>
      {footer && (
        <p className="px-4 pt-1.5 text-[12px] leading-relaxed text-[var(--as-label-secondary)]">
          {footer}
        </p>
      )}
    </div>
  );
}

export interface InsetListRowProps {
  icon?: AppleSymbolName;
  iconBg?: string;
  title: string;
  subtitle?: string;
  detail?: React.ReactNode;
  chevron?: boolean;
  destructive?: boolean;
  onClick?: () => void;
  trailing?: React.ReactNode;
}

export function InsetListRow({
  icon,
  iconBg = "var(--as-tint)",
  title,
  subtitle,
  detail,
  chevron = false,
  destructive = false,
  onClick,
  trailing,
}: InsetListRowProps) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`flex min-h-[52px] w-full items-center gap-3.5 px-4 py-2.5 text-left ${
        onClick
          ? "as-pressable cursor-pointer hover:bg-[var(--as-fill-quaternary)] active:bg-[var(--as-fill-tertiary)]"
          : ""
      }`}
    >
      {icon && (
        <span
          className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] text-white shadow-[0_1px_2px_rgba(0,0,0,0.14)]"
          style={{ background: iconBg }}
        >
          <AppleIcon name={icon} size={16} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div
          className={`truncate text-[15px] font-normal ${
            destructive ? "text-[var(--as-red)]" : "text-[var(--as-label-primary)]"
          }`}
        >
          {title}
        </div>
        {subtitle && (
          <div className="truncate text-[12px] text-[var(--as-label-secondary)]">
            {subtitle}
          </div>
        )}
      </div>
      {detail && (
        <span className="as-tabular shrink-0 text-[15px] text-[var(--as-label-secondary)]">
          {detail}
        </span>
      )}
      {trailing && <div className="shrink-0">{trailing}</div>}
      {chevron && (
        <AppleIcon
          name="chevron-right"
          size={15}
          className="text-[var(--as-label-tertiary)]"
        />
      )}
    </Tag>
  );
}
