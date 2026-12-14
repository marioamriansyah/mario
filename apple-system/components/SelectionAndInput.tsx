import * as React from "react";
import { AppleIcon, type AppleSymbolName } from "./AppleIcon";

export interface AppleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}

export function AppleSwitch({
  checked,
  onChange,
  label,
  disabled = false,
}: AppleSwitchProps) {
  const [pressed, setPressed] = React.useState(false);

  return (
    <label
      className={`inline-flex items-center gap-3 select-none ${
        disabled ? "pointer-events-none opacity-40" : "cursor-pointer"
      }`}
    >
      {label && (
        <span className="text-[15px] text-[var(--as-label-primary)]">{label}</span>
      )}
      {/* Exact iOS 27 Wide Oval Toggle: 64x28 track + 39x24 capsule Liquid Glass knob */}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
        onClick={() => onChange(!checked)}
        className="relative flex h-[28px] w-[64px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--as-tint)]"
        style={{
          background: checked ? "var(--as-green)" : "var(--as-fill-primary)",
        }}
      >
        <span
          aria-hidden="true"
          className="block h-[24px] rounded-full"
          style={{
            width: pressed ? 44 : 39,
            transform: `translateX(${checked ? (pressed ? 16 : 21) : 0}px) scale(${pressed ? 1.12 : 1})`,
            background: pressed ? "var(--as-knob-pressed-bg)" : "var(--as-knob-idle-bg)",
            boxShadow: pressed ? "var(--as-knob-pressed-shadow)" : "var(--as-knob-idle-shadow)",
            backdropFilter: pressed ? "saturate(180%) blur(8px)" : undefined,
            WebkitBackdropFilter: pressed ? "saturate(180%) blur(8px)" : undefined,
            transition:
              "transform 220ms var(--as-ease-fluid), width 160ms var(--as-ease-out), background-color 140ms ease, box-shadow 140ms ease",
          }}
        />
      </button>
    </label>
  );
}

export interface AppleSliderProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  leadingIcon?: AppleSymbolName;
  trailingIcon?: AppleSymbolName;
  ariaLabel?: string;
}

export function AppleSlider({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  leadingIcon,
  trailingIcon,
  ariaLabel = "Slider",
}: AppleSliderProps) {
  const [dragging, setDragging] = React.useState(false);
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <div className="flex w-full items-center gap-3">
      {leadingIcon && (
        <AppleIcon
          name={leadingIcon}
          size={16}
          className="text-[var(--as-label-secondary)]"
        />
      )}
      <div className="relative flex h-[32px] flex-1 items-center">
        {/* Track */}
        <div className="pointer-events-none relative h-[6px] w-full overflow-hidden rounded-full bg-[var(--as-fill-secondary)]">
          <div
            className="h-full rounded-full bg-[var(--as-tint)]"
            style={{ width: `${pct}%` }}
          />
        </div>
        {/* Exact iOS 27 37x24 Horizontal Pill Liquid Glass Knob (swells into clear glass on drag) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 rounded-full"
          style={{
            width: dragging ? 44 : 37,
            height: dragging ? 28 : 24,
            left: `calc(${pct}% - ${dragging ? 22 : 18.5}px)`,
            background: dragging ? "var(--as-knob-pressed-bg)" : "var(--as-knob-idle-bg)",
            boxShadow: dragging ? "var(--as-knob-pressed-shadow)" : "var(--as-knob-idle-shadow)",
            backdropFilter: dragging ? "saturate(180%) blur(8px)" : undefined,
            WebkitBackdropFilter: dragging ? "saturate(180%) blur(8px)" : undefined,
            transition:
              "width 150ms var(--as-ease-out), height 150ms var(--as-ease-out), background-color 140ms ease, box-shadow 140ms ease",
          }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={ariaLabel}
          onPointerDown={() => setDragging(true)}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>
      {trailingIcon && (
        <AppleIcon
          name={trailingIcon}
          size={19}
          className="text-[var(--as-label-secondary)]"
        />
      )}
    </div>
  );
}

export interface StepperProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  label?: string;
}

export function Stepper({
  value,
  min = 0,
  max = 99,
  step = 1,
  onChange,
  label,
}: StepperProps) {
  return (
    <div className="inline-flex items-center gap-3">
      {label && (
        <span className="text-[15px] text-[var(--as-label-primary)]">
          {label}: <strong className="as-tabular font-semibold">{value}</strong>
        </span>
      )}
      <div className="inline-flex h-[32px] items-center overflow-hidden rounded-full bg-[var(--as-fill-tertiary)]">
        <button
          type="button"
          aria-label="Decrease"
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - step))}
          className="as-pressable flex h-full w-[46px] cursor-pointer items-center justify-center text-[var(--as-label-primary)] hover:bg-[var(--as-fill-secondary)] disabled:opacity-30"
        >
          <AppleIcon name="minus" size={16} />
        </button>
        <span className="h-4 w-[1px] bg-[var(--as-separator)]" />
        <button
          type="button"
          aria-label="Increase"
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + step))}
          className="as-pressable flex h-full w-[46px] cursor-pointer items-center justify-center text-[var(--as-label-primary)] hover:bg-[var(--as-fill-secondary)] disabled:opacity-30"
        >
          <AppleIcon name="plus" size={16} />
        </button>
      </div>
    </div>
  );
}

export interface AppleTextFieldProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  helperText?: string;
  errorText?: string;
}

export function AppleTextField({
  label,
  value,
  onChange,
  placeholder = "Enter text",
  helperText,
  errorText,
}: AppleTextFieldProps) {
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label className="block text-[13px] font-medium text-[var(--as-label-secondary)]">
          {label}
        </label>
      )}
      <div
        className={`flex h-[44px] items-center rounded-[12px] bg-[var(--as-fill-quaternary)] px-3.5 ring-1 transition-[box-shadow,border-color] duration-150 ${
          errorText
            ? "ring-[var(--as-red)]"
            : "ring-[var(--as-separator)] focus-within:ring-2 focus-within:ring-[var(--as-tint)]"
        }`}
      >
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-[15px] text-[var(--as-label-primary)] placeholder:text-[var(--as-label-tertiary)] focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear text"
            className="as-pressable ml-2 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-[var(--as-label-tertiary)] text-[var(--as-bg-grouped-elevated)]"
          >
            <AppleIcon name="xmark" size={11} weight="semibold" />
          </button>
        )}
      </div>
      {(errorText || helperText) && (
        <p
          className={`text-[12px] ${
            errorText ? "text-[var(--as-red)]" : "text-[var(--as-label-secondary)]"
          }`}
        >
          {errorText || helperText}
        </p>
      )}
    </div>
  );
}

export interface TokenFieldProps {
  tokens: string[];
  onChange: (tokens: string[]) => void;
  placeholder?: string;
}

export function TokenField({
  tokens,
  onChange,
  placeholder = "Add recipient…",
}: TokenFieldProps) {
  const [draft, setDraft] = React.useState("");

  const commit = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!tokens.includes(clean)) onChange([...tokens, clean]);
    setDraft("");
  };

  return (
    <div className="flex min-h-[44px] flex-wrap items-center gap-1.5 rounded-[12px] bg-[var(--as-fill-quaternary)] px-3 py-1.5 ring-1 ring-[var(--as-separator)] focus-within:ring-2 focus-within:ring-[var(--as-tint)]">
      {tokens.map((tok) => (
        <span
          key={tok}
          className="inline-flex items-center gap-1 rounded-full bg-[var(--as-tint-soft)] px-2.5 py-0.5 text-[13px] font-medium text-[var(--as-tint)]"
        >
          <span>{tok}</span>
          <button
            type="button"
            aria-label={`Remove ${tok}`}
            onClick={() => onChange(tokens.filter((t) => t !== tok))}
            className="cursor-pointer rounded-full p-0.5 hover:bg-[var(--as-tint)] hover:text-white"
          >
            <AppleIcon name="xmark" size={11} />
          </button>
        </span>
      ))}
      <input
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            commit();
          } else if (e.key === "Backspace" && !draft && tokens.length) {
            onChange(tokens.slice(0, -1));
          }
        }}
        onBlur={commit}
        placeholder={placeholder}
        className="min-w-[110px] flex-1 bg-transparent text-[14px] text-[var(--as-label-primary)] placeholder:text-[var(--as-label-tertiary)] focus:outline-none"
      />
    </div>
  );
}

export const APPLE_SYSTEM_TINTS = [
  { id: "blue", label: "Blue", cssVar: "var(--as-blue)", hex: "#007aff" },
  { id: "indigo", label: "Indigo", cssVar: "var(--as-indigo)", hex: "#5856d6" },
  { id: "purple", label: "Purple", cssVar: "var(--as-purple)", hex: "#af52de" },
  { id: "pink", label: "Pink", cssVar: "var(--as-pink)", hex: "#ff2d55" },
  { id: "red", label: "Red", cssVar: "var(--as-red)", hex: "#ff3b30" },
  { id: "orange", label: "Orange", cssVar: "var(--as-orange)", hex: "#ff9500" },
  { id: "yellow", label: "Yellow", cssVar: "var(--as-yellow)", hex: "#ffcc00" },
  { id: "green", label: "Green", cssVar: "var(--as-green)", hex: "#34c759" },
  { id: "teal", label: "Teal", cssVar: "var(--as-teal)", hex: "#30b0c7" },
  { id: "cyan", label: "Cyan", cssVar: "var(--as-cyan)", hex: "#32ade6" },
] as const;

export interface ColorWellProps {
  activeTintId: string;
  onSelect: (tintId: string, cssVar: string) => void;
}

export function ColorWell({ activeTintId, onSelect }: ColorWellProps) {
  return (
    <div className="grid w-fit grid-cols-5 gap-2" role="radiogroup" aria-label="System Accent Color">
      {APPLE_SYSTEM_TINTS.map((t) => {
        const active = t.id === activeTintId;
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={t.label}
            title={t.label}
            onClick={() => onSelect(t.id, t.cssVar)}
            className={`as-pressable flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-transform ${
              active ? "scale-110 ring-2 ring-[var(--as-label-primary)] ring-offset-2 ring-offset-[var(--as-bg-canvas)]" : ""
            }`}
            style={{ background: t.cssVar }}
          >
            {active && <span className="h-2 w-2 rounded-full bg-white shadow-sm" />}
          </button>
        );
      })}
    </div>
  );
}
