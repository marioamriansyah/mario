import * as React from "react";
import { AppleIcon, type AppleSymbolName } from "./AppleIcon";

export interface FloatingTabItem {
  id: string;
  label: string;
  icon: AppleSymbolName;
  badge?: number;
}

export interface FloatingTabBarProps {
  items: FloatingTabItem[];
  activeId: string;
  onSelect: (id: string) => void;
  onSearchClick?: () => void;
  /** iOS 27 morphing Search Selected state: collapses tab capsule to a 54px orb beside Search pill */
  enableMorphSearch?: boolean;
  onSearchChange?: (query: string) => void;
}

export function FloatingTabBar({
  items,
  activeId,
  onSelect,
  onSearchClick,
  enableMorphSearch = true,
  onSearchChange,
}: FloatingTabBarProps) {
  const [searchExpanded, setSearchExpanded] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  const activeItem = items.find((i) => i.id === activeId) || items[0];

  React.useEffect(() => {
    if (searchExpanded) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [searchExpanded]);

  if (enableMorphSearch && searchExpanded) {
    return (
      <div className="flex w-full max-w-[392px] items-center gap-2.5">
        {/* Collapsed 54x54 active tab orb (exact iOS 27 Search Selected pattern) */}
        <button
          type="button"
          onClick={() => setSearchExpanded(false)}
          aria-label={`Return to ${activeItem?.label ?? "tabs"}`}
          title={`Back to ${activeItem?.label ?? "tabs"}`}
          className="as-liquid-glass as-pressable flex h-[54px] w-[54px] shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--as-tint)]"
        >
          <AppleIcon name={activeItem?.icon ?? "sparkles"} size={20} />
        </button>

        {/* Expanded Liquid Glass Search pill */}
        <div className="as-liquid-glass flex h-[54px] flex-1 items-center gap-2.5 rounded-full px-4">
          <AppleIcon
            name="magnifyingglass"
            size={17}
            className="shrink-0 text-[var(--as-label-glass-secondary)]"
          />
          <input
            ref={inputRef}
            type="text"
            value={searchValue}
            onChange={(e) => {
              setSearchValue(e.target.value);
              onSearchChange?.(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setSearchExpanded(false);
            }}
            placeholder="Search"
            className="w-full bg-transparent text-[15px] text-[var(--as-label-glass-primary)] placeholder:text-[var(--as-label-glass-secondary)] focus:outline-none"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => {
                setSearchValue("");
                onSearchChange?.("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="as-pressable flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--as-fill-primary)] text-[var(--as-label-glass-primary)]"
            >
              <AppleIcon name="xmark" size={11} weight="semibold" />
            </button>
          )}
        </div>

        {/* Detached 44px Close orb */}
        <button
          type="button"
          onClick={() => {
            setSearchExpanded(false);
            setSearchValue("");
            onSearchChange?.("");
          }}
          aria-label="Close search"
          className="as-liquid-glass as-pressable flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--as-label-glass-primary)]"
        >
          <AppleIcon name="xmark" size={16} weight="semibold" />
        </button>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2.5">
      {/* iOS 27 Floating 62px Liquid Glass Tab Capsule with 54px inner active pill */}
      <nav
        aria-label="Primary Liquid Glass tabs"
        className="as-liquid-glass inline-flex h-[62px] items-center gap-1 rounded-full p-[4px]"
      >
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={active ? "page" : undefined}
              className={`as-pressable relative flex h-[54px] min-w-[74px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full px-3.5 transition-colors duration-150 ${
                active
                  ? "bg-[var(--as-glass-active-pill)] text-[var(--as-tint)]"
                  : "text-[var(--as-label-glass-secondary)] hover:text-[var(--as-label-glass-primary)]"
              }`}
            >
              <AppleIcon name={item.icon} size={19} />
              <span className="text-[10px] font-medium tracking-[0.005em]">{item.label}</span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span className="as-tabular absolute top-1.5 right-3 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--as-red)] px-1 text-[10px] font-bold text-white">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Detached 54x54 circular Search orb (Prominent Tab) */}
      {(enableMorphSearch || onSearchClick) && (
        <button
          type="button"
          onClick={() => {
            if (enableMorphSearch) {
              setSearchExpanded(true);
            } else {
              onSearchClick?.();
            }
          }}
          aria-label="Search"
          className="as-liquid-glass as-pressable flex h-[54px] w-[54px] cursor-pointer items-center justify-center rounded-full text-[var(--as-label-glass-primary)]"
        >
          <AppleIcon name="magnifyingglass" size={20} />
        </button>
      )}
    </div>
  );
}

export interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  scopes?: string[];
  activeScope?: string;
  onScopeChange?: (scope: string) => void;
  glass?: boolean;
}

export function SearchField({
  value,
  onChange,
  placeholder = "Search",
  scopes,
  activeScope,
  onScopeChange,
  glass = false,
}: SearchFieldProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  return (
    <div className="w-full space-y-2.5">
      <div
        className={`relative flex h-[40px] items-center rounded-full px-3.5 transition-shadow focus-within:ring-2 focus-within:ring-[var(--as-tint)] ${
          glass ? "as-liquid-glass" : "bg-[var(--as-fill-tertiary)]"
        }`}
      >
        <AppleIcon
          name="magnifyingglass"
          size={16}
          className="mr-2 text-[var(--as-label-secondary)]"
        />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-[15px] text-[var(--as-label-primary)] placeholder:text-[var(--as-label-secondary)] focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="as-pressable ml-1.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-[var(--as-label-tertiary)] text-[var(--as-bg-grouped-elevated)]"
          >
            <AppleIcon name="xmark" size={11} weight="semibold" />
          </button>
        )}
      </div>

      {scopes && scopes.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {scopes.map((sc) => {
            const active = sc === activeScope;
            return (
              <button
                key={sc}
                type="button"
                onClick={() => onScopeChange?.(sc)}
                className={`as-pressable cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium ${
                  active
                    ? "bg-[var(--as-tint)] text-white"
                    : "bg-[var(--as-fill-tertiary)] text-[var(--as-label-secondary)] hover:text-[var(--as-label-primary)]"
                }`}
              >
                {sc}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export interface SpotlightItem {
  id: string;
  title: string;
  subtitle: string;
  icon: AppleSymbolName;
  shortcut?: string;
}

export interface SpotlightPaletteProps {
  open: boolean;
  onClose: () => void;
  items: SpotlightItem[];
  onSelect: (item: SpotlightItem) => void;
}

export function SpotlightPalette({
  open,
  onClose,
  items,
  onSelect,
}: SpotlightPaletteProps) {
  const [query, setQuery] = React.useState("");
  const [cursor, setCursor] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.title.toLowerCase().includes(q) || i.subtitle.toLowerCase().includes(q)
    );
  }, [items, query]);

  React.useEffect(() => {
    if (!open) return;
    setQuery("");
    setCursor(0);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  React.useEffect(() => {
    setCursor(0);
  }, [query]);

  if (!open) return null;

  // Notice: 0ms instant open/close — keyboard-initiated actions (⌘K) never animate per HIG & Emil rules
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/35 px-4 pt-[14vh]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Spotlight Search"
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
          else if (e.key === "ArrowDown" && filtered.length) {
            e.preventDefault();
            setCursor((c) => (c + 1) % filtered.length);
          } else if (e.key === "ArrowUp" && filtered.length) {
            e.preventDefault();
            setCursor((c) => (c - 1 + filtered.length) % filtered.length);
          } else if (e.key === "Enter" && filtered[cursor]) {
            e.preventDefault();
            onSelect(filtered[cursor]);
            onClose();
          }
        }}
        className="as-liquid-glass-thick w-full max-w-lg overflow-hidden rounded-[22px]"
      >
        <div className="flex h-[54px] items-center gap-3 border-b border-[var(--as-separator)] px-4">
          <AppleIcon
            name="magnifyingglass"
            size={20}
            className="text-[var(--as-label-secondary)]"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Spotlight Search…"
            className="w-full bg-transparent text-[18px] text-[var(--as-label-primary)] placeholder:text-[var(--as-label-tertiary)] focus:outline-none"
          />
          <kbd className="rounded-md bg-[var(--as-fill-tertiary)] px-2 py-0.5 text-[11px] font-medium text-[var(--as-label-secondary)]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[320px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-[14px] text-[var(--as-label-secondary)]">
              No results for &ldquo;{query}&rdquo;
            </div>
          ) : (
            filtered.map((item, i) => {
              const active = i === cursor;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setCursor(i)}
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-[12px] px-3 py-2.5 text-left ${
                    active
                      ? "bg-[var(--as-tint)] text-white"
                      : "text-[var(--as-label-primary)]"
                  }`}
                >
                  <AppleIcon name={item.icon} size={18} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] font-medium">{item.title}</div>
                    <div
                      className={`truncate text-[12px] ${
                        active ? "text-white/80" : "text-[var(--as-label-secondary)]"
                      }`}
                    >
                      {item.subtitle}
                    </div>
                  </div>
                  {item.shortcut && (
                    <kbd
                      className={`text-[11px] font-medium ${
                        active ? "text-white/85" : "text-[var(--as-label-tertiary)]"
                      }`}
                    >
                      {item.shortcut}
                    </kbd>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export interface LargeTitleNavPreviewProps {
  title: string;
  trailingIcon?: AppleSymbolName;
  edgeEffect?: "soft" | "hard";
  items: Array<{ title: string; subtitle: string; time: string }>;
}

export function LargeTitleNavPreview({
  title,
  trailingIcon = "plus",
  edgeEffect = "soft",
  items,
}: LargeTitleNavPreviewProps) {
  const [scrolled, setScrolled] = React.useState(false);

  return (
    <div className="as-material-card relative h-[288px] w-full overflow-hidden rounded-[22px]">
      {/* iOS 27 Scroll Edge Effect mask (Top - Soft or Top - Hard) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-[72px] transition-opacity duration-200 ${
          scrolled ? "opacity-100" : "opacity-0"
        } ${edgeEffect === "hard" ? "as-scroll-edge-hard h-[54px]" : "as-scroll-edge-soft"}`}
      />

      {/* Floating Liquid Glass navigation controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-[54px] items-center justify-between px-3.5">
        <button
          type="button"
          className="as-liquid-glass as-pressable pointer-events-auto inline-flex h-[36px] cursor-pointer items-center gap-1 rounded-full px-3 text-[14px] font-medium text-[var(--as-label-glass-primary)]"
        >
          <span>‹</span>
          <span>Back</span>
        </button>
        <span
          className={`text-[15px] font-semibold text-[var(--as-label-primary)] transition-opacity duration-200 ${
            scrolled ? "opacity-100" : "opacity-0"
          }`}
        >
          {title}
        </span>
        <button
          type="button"
          aria-label="Action"
          className="as-liquid-glass as-pressable pointer-events-auto flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full text-[var(--as-label-glass-primary)]"
        >
          <AppleIcon name={trailingIcon} size={16} />
        </button>
      </div>

      {/* Scrollable body underneath floating chrome */}
      <div
        onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 28)}
        className="h-full overflow-y-auto px-4 pt-[58px] pb-6"
      >
        <h3
          className={`as-large-title pb-3 transition-opacity duration-150 ${
            scrolled ? "opacity-20" : "opacity-100"
          }`}
        >
          {title}
        </h3>
        <div className="divide-y divide-[var(--as-separator)] rounded-[16px] bg-[var(--as-fill-quinary)] ring-1 ring-[var(--as-card-border)]">
          {items.map((row) => (
            <div
              key={row.title}
              className="flex items-center justify-between px-3.5 py-3"
            >
              <div>
                <div className="text-[14px] font-medium text-[var(--as-label-primary)]">
                  {row.title}
                </div>
                <div className="text-[12px] text-[var(--as-label-secondary)]">
                  {row.subtitle}
                </div>
              </div>
              <span className="as-tabular text-[12px] text-[var(--as-label-tertiary)]">
                {row.time}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export interface PageControlProps {
  count: number;
  activeIndex: number;
  onChange: (index: number) => void;
}

export function PageControl({ count, activeIndex, onChange }: PageControlProps) {
  return (
    <div
      role="tablist"
      aria-label="Page Control"
      className="as-liquid-glass inline-flex h-[28px] items-center gap-2 rounded-full px-3"
    >
      {Array.from({ length: count }, (_, idx) => {
        const active = idx === activeIndex;
        return (
          <button
            key={idx}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={`Page ${idx + 1}`}
            onClick={() => onChange(idx)}
            className={`h-[7px] cursor-pointer rounded-full transition-[width,background-color] duration-200 ${
              active
                ? "w-[18px] bg-[var(--as-label-glass-primary)]"
                : "w-[7px] bg-[var(--as-label-glass-secondary)] opacity-50 hover:opacity-80"
            }`}
          />
        );
      })}
    </div>
  );
}
