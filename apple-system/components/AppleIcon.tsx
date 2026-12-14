import * as React from "react";

export type AppleSymbolName =
  | "sparkles"
  | "magnifyingglass"
  | "sidebar"
  | "sun"
  | "moon"
  | "checkmark"
  | "chevron-right"
  | "chevron-down"
  | "plus"
  | "minus"
  | "xmark"
  | "bell"
  | "wifi"
  | "bluetooth"
  | "speaker"
  | "brightness"
  | "airplane"
  | "moon-focus"
  | "heart"
  | "flame"
  | "bolt"
  | "clock"
  | "calendar"
  | "folder"
  | "square-grid"
  | "sliders"
  | "layers"
  | "phone"
  | "play"
  | "pause"
  | "forward"
  | "copy"
  | "share"
  | "trash"
  | "lock"
  | "person"
  | "gear"
  | "cloud-sun"
  | "location"
  | "command";

export interface AppleIconProps extends React.SVGProps<SVGSVGElement> {
  name: AppleSymbolName;
  size?: number;
  weight?: "regular" | "medium" | "semibold";
}

const STROKE_BY_WEIGHT = {
  regular: 1.75,
  medium: 2.0,
  semibold: 2.25,
};

export function AppleIcon({
  name,
  size = 18,
  weight = "medium",
  className = "",
  ...props
}: AppleIconProps) {
  const sw = STROKE_BY_WEIGHT[weight];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      {...props}
    >
      {renderPaths(name)}
    </svg>
  );
}

function renderPaths(name: AppleSymbolName): React.ReactNode {
  switch (name) {
    case "sparkles":
      return (
        <>
          <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
          <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
        </>
      );
    case "magnifyingglass":
      return (
        <>
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.4 15.4L20.5 20.5" />
        </>
      );
    case "sidebar":
      return (
        <>
          <rect x="3" y="4" width="18" height="16" rx="3.5" />
          <path d="M9 4v16" />
        </>
      );
    case "sun":
      return (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
        </>
      );
    case "moon":
    case "moon-focus":
      return <path d="M20.2 14.7A8.2 8.2 0 0 1 9.3 3.8a8.2 8.2 0 1 0 10.9 10.9z" />;
    case "checkmark":
      return <path d="M5 12.5l4.5 4.5L19 7.5" />;
    case "chevron-right":
      return <path d="M9.5 6l6 6-6 6" />;
    case "chevron-down":
      return <path d="M6 9.5l6 6 6-6" />;
    case "plus":
      return <path d="M12 5v14M5 12h14" />;
    case "minus":
      return <path d="M5 12h14" />;
    case "xmark":
      return <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />;
    case "bell":
      return (
        <>
          <path d="M6 9.5a6 6 0 0 1 12 0v3.8l1.6 2.6a.8.8 0 0 1-.7 1.2H5.1a.8.8 0 0 1-.7-1.2L6 13.3V9.5z" />
          <path d="M9.8 20a2.4 2.4 0 0 0 4.4 0" />
        </>
      );
    case "wifi":
      return (
        <>
          <path d="M2.8 9.2a14 14 0 0 1 18.4 0" />
          <path d="M6 12.8a9.5 9.5 0 0 1 12 0" />
          <path d="M9.3 16.3a4.8 4.8 0 0 1 5.4 0" />
          <circle cx="12" cy="19.5" r="1" fill="currentColor" stroke="none" />
        </>
      );
    case "bluetooth":
      return <path d="M7 7l10 10-5 4.5v-19L17 7 7 17" />;
    case "speaker":
      return (
        <>
          <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" />
          <path d="M15.5 8.8a4.8 4.8 0 0 1 0 6.4M18.3 6.2a8.5 8.5 0 0 1 0 11.6" />
        </>
      );
    case "brightness":
      return (
        <>
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 3v2M12 19v2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4L7 17M17 7l1.4-1.4" />
        </>
      );
    case "airplane":
      return <path d="M12 2.8c.8 0 1.4.6 1.4 1.4v4.7l7.1 4.2v1.8l-7.1-2.1v4.4l2.1 1.6v1.5L12 19.3l-3.5 1v-1.5l2.1-1.6v-4.4L3.5 14.9v-1.8l7.1-4.2V4.2c0-.8.6-1.4 1.4-1.4z" />;
    case "heart":
      return <path d="M12 20.2C7.4 17 3.8 13.8 3.8 9.7A4.5 4.5 0 0 1 8.3 5.2c1.6 0 2.9.8 3.7 2 0.8-1.2 2.1-2 3.7-2a4.5 4.5 0 0 1 4.5 4.5c0 4.1-3.6 7.3-8.2 10.5z" />;
    case "flame":
      return <path d="M12.5 3.2c.6 3.2-1.8 4.8-1.2 7.2.4 1.3 1.9 2 3 1 0-1.6.7-2.8 1.7-3.7 2.2 2.1 3.5 5 2.7 8.1a6.9 6.9 0 0 1-13.4-1.7c0-4.2 3.4-7.6 7.2-10.9z" />;
    case "bolt":
      return <path d="M13.2 3L5.8 13.2h5.4L10.8 21l7.4-10.2h-5.4L13.2 3z" />;
    case "clock":
      return (
        <>
          <circle cx="12" cy="12" r="8.8" />
          <path d="M12 7.2V12l3.4 2" />
        </>
      );
    case "calendar":
      return (
        <>
          <rect x="3.5" y="4.5" width="17" height="16" rx="3.2" />
          <path d="M3.5 9.5h17M8 3v3M16 3v3" />
        </>
      );
    case "folder":
      return <path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h3.4l2 2.2H18A2.5 2.5 0 0 1 20.5 9.7v7.8A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5V7.5z" />;
    case "square-grid":
      return (
        <>
          <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
        </>
      );
    case "sliders":
      return (
        <>
          <path d="M4 7h16M4 17h16" />
          <circle cx="9" cy="7" r="2.4" fill="var(--as-bg-grouped-elevated)" />
          <circle cx="15" cy="17" r="2.4" fill="var(--as-bg-grouped-elevated)" />
        </>
      );
    case "layers":
      return (
        <>
          <path d="M12 3.5L20.5 8 12 12.5 3.5 8 12 3.5z" />
          <path d="M3.5 12l8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5" />
        </>
      );
    case "phone":
      return <path d="M6.8 3.8c.6 0 1.1.4 1.3.9l1 3c.2.5 0 1.1-.4 1.5l-1.4 1.2a11.5 11.5 0 0 0 5.3 5.3l1.2-1.4c.4-.4 1-.6 1.5-.4l3 1c.5.2.9.7.9 1.3v2.2a2.2 2.2 0 0 1-2.4 2.2C10.1 20.1 3.9 13.9 3.4 7.2a2.2 2.2 0 0 1 2.2-2.4h1.2z" />;
    case "play":
      return <path d="M7.5 5.2l11 6.8-11 6.8V5.2z" fill="currentColor" />;
    case "pause":
      return (
        <>
          <rect x="6.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none" />
          <rect x="14" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none" />
        </>
      );
    case "forward":
      return (
        <>
          <path d="M4.5 6.5l8 5.5-8 5.5v-11z" fill="currentColor" stroke="none" />
          <path d="M13 6.5l8 5.5-8 5.5v-11z" fill="currentColor" stroke="none" />
        </>
      );
    case "copy":
      return (
        <>
          <rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5" />
          <path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5" />
        </>
      );
    case "share":
      return (
        <>
          <path d="M12 3.5v11M8 7.5l4-4 4 4" />
          <path d="M5.5 12.5v6A2.5 2.5 0 0 0 8 21h8a2.5 2.5 0 0 0 2.5-2.5v-6" />
        </>
      );
    case "trash":
      return (
        <>
          <path d="M4.5 6.5h15M9.5 6.5V4.8c0-.7.6-1.3 1.3-1.3h2.4c.7 0 1.3.6 1.3 1.3v1.7" />
          <path d="M6.5 6.5l.8 12.2a2.2 2.2 0 0 0 2.2 2h5a2.2 2.2 0 0 0 2.2-2l.8-12.2" />
        </>
      );
    case "lock":
      return (
        <>
          <rect x="5" y="10.5" width="14" height="10" rx="2.8" />
          <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
        </>
      );
    case "person":
      return (
        <>
          <circle cx="12" cy="8" r="3.6" />
          <path d="M5 19.5c0-3.4 3.1-5.6 7-5.6s7 2.2 7 5.6" />
        </>
      );
    case "gear":
      return (
        <>
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 3.2v2.1M12 18.7v2.1M3.2 12h2.1M18.7 12h2.1M5.8 5.8l1.5 1.5M16.7 16.7l1.5 1.5M18.2 5.8l-1.5 1.5M7.3 16.7l-1.5 1.5" />
        </>
      );
    case "cloud-sun":
      return (
        <>
          <path d="M8.5 19h8.2a3.8 3.8 0 0 0 .4-7.6A5.2 5.2 0 0 0 7 10.2 3.8 3.8 0 0 0 8.5 19z" />
          <path d="M6.2 4.8v1M3 8h1M4.2 5.6l.7.7" />
        </>
      );
    case "location":
      return <path d="M20 4L3.8 10.8l6.5 2.2 2.2 6.5L20 4z" />;
    case "command":
      return (
        <path d="M9 9V6.5a2.5 2.5 0 1 0-2.5 2.5H9zm0 0h6m-6 0v6m6-6V6.5A2.5 2.5 0 1 1 17.5 9H15zm0 0v6m0 0h2.5a2.5 2.5 0 1 1-2.5 2.5V15zm0 0H9m0 0v2.5A2.5 2.5 0 1 1 6.5 15H9z" />
      );
  }
}
