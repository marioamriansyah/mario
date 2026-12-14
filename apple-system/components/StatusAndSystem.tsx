import * as React from "react";
import { AppleIcon, type AppleSymbolName } from "./AppleIcon";

/* ============================================================================
   1. Dynamic Island (Compact ↔ Expanded ↔ Minimal Live Activity)
   ============================================================================ */

export type DynamicIslandMode = "compact" | "expanded" | "minimal";

export interface DynamicIslandProps {
  defaultMode?: DynamicIslandMode;
  trackTitle?: string;
  artist?: string;
}

export function DynamicIsland({
  defaultMode = "compact",
  trackTitle = "Midnight Cupertino",
  artist = "Apple Design Studio",
}: DynamicIslandProps) {
  const [mode, setMode] = React.useState<DynamicIslandMode>(defaultMode);
  const [playing, setPlaying] = React.useState(true);
  const [elapsed, setElapsed] = React.useState(84);
  const duration = 212;

  React.useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setElapsed((s) => (s + 1) % duration);
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing]);

  const cycle = () => {
    setMode((m) =>
      m === "compact" ? "expanded" : m === "expanded" ? "minimal" : "compact"
    );
  };

  const fmt = (sec: number) =>
    `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  const dims =
    mode === "expanded"
      ? "w-[336px] h-[164px] rounded-[38px] p-4"
      : mode === "minimal"
      ? "w-[132px] h-[36px] rounded-full px-3"
      : "w-[216px] h-[36px] rounded-full px-3.5";

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div
        role="region"
        aria-label="Dynamic Island Live Activity"
        onClick={cycle}
        style={{
          transition:
            "width 340ms var(--as-ease-fluid), height 340ms var(--as-ease-fluid), border-radius 340ms var(--as-ease-fluid), padding 340ms var(--as-ease-fluid)",
        }}
        className={`relative cursor-pointer overflow-hidden bg-[#08080a] text-white shadow-[0_14px_34px_rgba(0,0,0,0.38),0_0_0_0.5px_rgba(255,255,255,0.14)_inset] select-none ${dims}`}
      >
        {mode === "minimal" && (
          <div className="flex h-full items-center justify-between">
            <span className="flex h-5 w-5 items-center justify-center rounded-[5px] bg-[#2c2c2e] ring-1 ring-white/15">
              <span className="h-2 w-2 rounded-full bg-[#ff453a]" />
            </span>
            <WaveformBars playing={playing} />
          </div>
        )}

        {mode === "compact" && (
          <div className="flex h-full items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] bg-[#2c2c2e] ring-1 ring-white/15">
                <span className="h-2 w-2 rounded-full bg-[#ff453a]" />
              </span>
              <span className="truncate text-[12px] font-medium text-white/90">
                {trackTitle}
              </span>
            </div>
            <WaveformBars playing={playing} />
          </div>
        )}

        {mode === "expanded" && (
          <div
            className="flex h-full flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={cycle}
                aria-label="Collapse island"
                className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-[12px] bg-[#1c1c1e] ring-1 ring-white/15"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/25">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff453a]" />
                </span>
              </button>
              <div className="min-w-0 flex-1" onClick={cycle}>
                <div className="truncate text-[14px] font-semibold text-white">
                  {trackTitle}
                </div>
                <div className="truncate text-[12px] text-white/60">{artist}</div>
              </div>
              <WaveformBars playing={playing} />
            </div>

            {/* Scrubber */}
            <div className="space-y-1">
              <div className="h-[5px] w-full overflow-hidden rounded-full bg-white/18">
                <div
                  className="h-full rounded-full bg-white transition-[width] duration-300"
                  style={{ width: `${(elapsed / duration) * 100}%` }}
                />
              </div>
              <div className="as-tabular flex justify-between text-[10px] text-white/55">
                <span>{fmt(elapsed)}</span>
                <span>-{fmt(duration - elapsed)}</span>
              </div>
            </div>

            {/* Media transport */}
            <div className="flex items-center justify-center gap-8">
              <button
                type="button"
                aria-label="Previous"
                onClick={() => setElapsed(0)}
                className="as-pressable rotate-180 cursor-pointer text-white/85 hover:text-white"
              >
                <AppleIcon name="forward" size={18} />
              </button>
              <button
                type="button"
                aria-label={playing ? "Pause" : "Play"}
                onClick={() => setPlaying((p) => !p)}
                className="as-pressable cursor-pointer text-white"
              >
                <AppleIcon name={playing ? "pause" : "play"} size={22} />
              </button>
              <button
                type="button"
                aria-label="Next"
                onClick={() => setElapsed((s) => (s + 30) % duration)}
                className="as-pressable cursor-pointer text-white/85 hover:text-white"
              >
                <AppleIcon name="forward" size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
      <span className="text-[11px] text-[var(--as-label-tertiary)]">
        Tap island to cycle ({mode})
      </span>
    </div>
  );
}

function WaveformBars({ playing }: { playing: boolean }) {
  return (
    <div className="flex h-4 items-center gap-[2.5px]" aria-hidden="true">
      {[0.45, 0.95, 0.65, 0.85].map((h, i) => (
        <span
          key={i}
          className="w-[2.5px] rounded-full bg-white/85 transition-[height] duration-300"
          style={{
            height: playing ? `${Math.round(h * 15)}px` : "4px",
          }}
        />
      ))}
    </div>
  );
}

/* ============================================================================
   2. Control Center Module (Connectivity Quad + Continuous Vertical Pill Sliders)
   ============================================================================ */

export function ControlCenterModule() {
  const [wifi, setWifi] = React.useState(true);
  const [bt, setBt] = React.useState(true);
  const [airplane, setAirplane] = React.useState(false);
  const [focus, setFocus] = React.useState(false);
  const [brightness, setBrightness] = React.useState(76);
  const [volume, setVolume] = React.useState(58);

  return (
    <div className="inline-grid grid-cols-[148px_62px_62px] gap-3">
      {/* Connectivity 2x2 Glass Card */}
      <div className="as-liquid-glass grid h-[148px] grid-cols-2 gap-2.5 rounded-[26px] p-3">
        <ControlRoundToggle
          active={airplane}
          activeColor="var(--as-orange)"
          icon="airplane"
          label="Airplane Mode"
          onClick={() => setAirplane((v) => !v)}
        />
        <ControlRoundToggle
          active={wifi}
          activeColor="var(--as-blue)"
          icon="wifi"
          label="Wi-Fi"
          onClick={() => setWifi((v) => !v)}
        />
        <ControlRoundToggle
          active={bt}
          activeColor="var(--as-blue)"
          icon="bluetooth"
          label="Bluetooth"
          onClick={() => setBt((v) => !v)}
        />
        <ControlRoundToggle
          active={focus}
          activeColor="var(--as-indigo)"
          icon="moon-focus"
          label="Focus"
          onClick={() => setFocus((v) => !v)}
        />
      </div>

      <VerticalGlassSlider
        value={brightness}
        onChange={setBrightness}
        icon="brightness"
        label="Display Brightness"
      />
      <VerticalGlassSlider
        value={volume}
        onChange={setVolume}
        icon="speaker"
        label="Sound Volume"
      />
    </div>
  );
}

function ControlRoundToggle({
  active,
  activeColor,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  activeColor: string;
  icon: AppleSymbolName;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      title={label}
      onClick={onClick}
      className="as-pressable flex h-full w-full cursor-pointer items-center justify-center rounded-full transition-colors"
      style={{
        background: active ? activeColor : "var(--as-fill-secondary)",
        color: active ? "#ffffff" : "var(--as-label-primary)",
      }}
    >
      <AppleIcon name={icon} size={20} />
    </button>
  );
}

function VerticalGlassSlider({
  value,
  onChange,
  icon,
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  icon: AppleSymbolName;
  label: string;
}) {
  const trackRef = React.useRef<HTMLDivElement>(null);

  const updateFromClientY = (clientY: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ratio = 1 - (clientY - rect.top) / rect.height;
    onChange(Math.round(Math.max(0, Math.min(100, ratio * 100))));
  };

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientY(e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1) updateFromClientY(e.clientY);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowUp") {
          e.preventDefault();
          onChange(Math.min(100, value + 5));
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          onChange(Math.max(0, value - 5));
        }
      }}
      className="as-liquid-glass relative flex h-[148px] w-[62px] cursor-ns-resize touch-none items-end justify-center overflow-hidden rounded-[24px] select-none"
    >
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 bg-white/90 transition-[height] duration-75"
        style={{ height: `${value}%` }}
      />
      <div
        className={`pointer-events-none relative z-10 pb-3.5 transition-colors ${
          value > 22 ? "text-zinc-900" : "text-[var(--as-label-primary)]"
        }`}
      >
        <AppleIcon name={icon} size={20} />
      </div>
    </div>
  );
}

/* ============================================================================
   3. Desktop & Home Screen Widgets (Activity Rings + Weather Glass)
   ============================================================================ */

export interface ActivityRingsWidgetProps {
  move?: number;
  moveGoal?: number;
  exercise?: number;
  exerciseGoal?: number;
  stand?: number;
  standGoal?: number;
}

export function ActivityRingsWidget({
  move = 540,
  moveGoal = 600,
  exercise = 38,
  exerciseGoal = 30,
  stand = 10,
  standGoal = 12,
}: ActivityRingsWidgetProps) {
  const rings = [
    { r: 38, pct: Math.min(1, move / moveGoal), color: "#fa114f", track: "rgba(250,17,79,0.2)" },
    { r: 28, pct: Math.min(1, exercise / exerciseGoal), color: "#92e82a", track: "rgba(146,232,42,0.2)" },
    { r: 18, pct: Math.min(1, stand / standGoal), color: "#00d9ff", track: "rgba(0,217,255,0.2)" },
  ];

  return (
    <div className="flex h-[164px] w-[310px] items-center gap-5 rounded-[26px] bg-[#141416] p-5 text-white shadow-[0_10px_28px_rgba(0,0,0,0.28),0_0_0_0.5px_rgba(255,255,255,0.1)_inset]">
      <svg width="96" height="96" viewBox="0 0 96 96" className="shrink-0 -rotate-90">
        {rings.map((ring) => {
          const c = 2 * Math.PI * ring.r;
          return (
            <g key={ring.r}>
              <circle
                cx="48"
                cy="48"
                r={ring.r}
                fill="none"
                stroke={ring.track}
                strokeWidth="8.5"
              />
              <circle
                cx="48"
                cy="48"
                r={ring.r}
                fill="none"
                stroke={ring.color}
                strokeWidth="8.5"
                strokeLinecap="round"
                strokeDasharray={c}
                strokeDashoffset={c * (1 - ring.pct)}
              />
            </g>
          );
        })}
      </svg>

      <div className="as-tabular space-y-1.5 text-left">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[#fa114f]">
            Move
          </div>
          <div className="text-[17px] font-bold leading-tight">
            {move}
            <span className="text-[12px] font-medium text-white/55">/{moveGoal} KCAL</span>
          </div>
        </div>
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[#92e82a]">
            Exercise
          </div>
          <div className="text-[17px] font-bold leading-tight">
            {exercise}
            <span className="text-[12px] font-medium text-white/55">/{exerciseGoal} MIN</span>
          </div>
        </div>
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[#00d9ff]">
            Stand
          </div>
          <div className="text-[17px] font-bold leading-tight">
            {stand}
            <span className="text-[12px] font-medium text-white/55">/{standGoal} HRS</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WeatherWidget({
  city = "Cupertino",
  temp = 22,
  condition = "Mostly Clear",
  high = 25,
  low = 14,
}: {
  city?: string;
  temp?: number;
  condition?: string;
  high?: number;
  low?: number;
}) {
  return (
    <div className="flex h-[164px] w-[164px] flex-col justify-between rounded-[26px] bg-gradient-to-b from-[#2c7be5] to-[#58a6ff] p-4 text-white shadow-[0_10px_26px_rgba(44,123,229,0.28),0_1px_0_rgba(255,255,255,0.32)_inset]">
      <div>
        <div className="flex items-center gap-1 text-[14px] font-semibold">
          <span>{city}</span>
          <AppleIcon name="location" size={12} />
        </div>
        <div className="as-tabular mt-0.5 text-[42px] font-light leading-none tracking-[-0.04em]">
          {temp}°
        </div>
      </div>
      <div>
        <AppleIcon name="cloud-sun" size={18} className="mb-1 text-amber-200" />
        <div className="text-[12px] font-medium">{condition}</div>
        <div className="as-tabular text-[12px] text-white/80">
          H:{high}° L:{low}°
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   4. Activity Spinner (12-Spoke Apple System Indicator) & Progress Bar
   ============================================================================ */

export function ActivitySpinner({ size = 24 }: { size?: number }) {
  const spokes = Array.from({ length: 12 }, (_, i) => i);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role="status"
      aria-label="Loading"
      className="text-[var(--as-label-secondary)]"
    >
      {spokes.map((i) => (
        <rect
          key={i}
          x="11"
          y="2"
          width="2"
          height="5.5"
          rx="1"
          fill="currentColor"
          transform={`rotate(${i * 30} 12 12)`}
          style={{
            animation: "as-spinner-fade 1s linear infinite",
            animationDelay: `${-1 + (i / 12)}s`,
          }}
        />
      ))}
    </svg>
  );
}

export function LinearProgressBar({ value = 64 }: { value?: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className="h-[6px] w-full overflow-hidden rounded-full bg-[var(--as-fill-secondary)]"
    >
      <div
        className="h-full rounded-full bg-[var(--as-tint)] transition-[width] duration-300"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

/* ============================================================================
   5. Icon Composer (Multi-Layer Liquid Glass Squircle: Default/Dark/Clear/Tinted)
   ============================================================================ */

export type IconAppearance = "default" | "dark" | "clear" | "tinted";

export function IconComposerPreview({
  appearance = "default",
  symbol = "sparkles",
  label = "Studio",
}: {
  appearance?: IconAppearance;
  symbol?: AppleSymbolName;
  label?: string;
}) {
  const shellStyle: Record<IconAppearance, string> = {
    default:
      "bg-[var(--as-tint)] text-white shadow-[0_10px_24px_rgba(0,0,0,0.16),0_1px_0_rgba(255,255,255,0.38)_inset]",
    dark:
      "bg-[#1d1d1f] text-[var(--as-tint)] ring-1 ring-white/12 shadow-[0_10px_24px_rgba(0,0,0,0.36)]",
    clear:
      "as-liquid-glass text-[var(--as-label-primary)]",
    tinted:
      "bg-[var(--as-bg-secondary)] text-[var(--as-tint)] ring-1 ring-[var(--as-tint)]/40",
  };

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <div
        className={`relative flex h-[84px] w-[84px] items-center justify-center rounded-[21px] transition-[background-color,box-shadow,color] duration-200 ${shellStyle[appearance]}`}
      >
        {/* Inner specular layer (Icon Composer multi-layer depth) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[6px] rounded-[16px] bg-gradient-to-b from-white/22 to-transparent opacity-80"
        />
        <span className="relative z-10 drop-shadow-[0_4px_10px_rgba(0,0,0,0.22)]">
          <AppleIcon name={symbol} size={40} weight="semibold" />
        </span>
      </div>
      <span className="text-[12px] font-medium text-[var(--as-label-secondary)]">
        {label}
      </span>
    </div>
  );
}
