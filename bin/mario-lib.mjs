#!/usr/bin/env node
/**
 * mario-lib.mjs — Zero-dependency CLI for the Mario Component Library
 * Supports both local library folders and API-key-protected remote Mario Registry
 * with automatic ETag disk caching (~/.mario/cache).
 *
 * Local lookup order:
 *   1. $MARIO_LIBRARY_PATH
 *   2. <mario-root>/library
 *   3. D:\Code Project\M Library\mario-library
 *   4. D:\Code Project\M Library\library
 *   5. D:\Code Project\M Library\M-studios-library
 *
 * Remote registry config:
 *   - Env: MARIO_REGISTRY_URL + MARIO_API_KEY
 *   - Or saved via: node mario-lib.mjs login --url <url> --key <mrk_...>
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MARIO_HOME = path.join(os.homedir(), ".mario");
const CONFIG_FILE = path.join(MARIO_HOME, "config.json");
const CACHE_DIR = path.join(MARIO_HOME, "cache");
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes before ETag revalidation

// ---------------------------------------------------------------------------
// Config & source resolution
// ---------------------------------------------------------------------------

function readSavedConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      return JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8"));
    }
  } catch {
    // ignore corrupt config
  }
  return {};
}

function getRemoteConfig() {
  const saved = readSavedConfig();
  const url = (process.env.MARIO_REGISTRY_URL || saved.registryUrl || "").replace(/\/+$/, "");
  const apiKey = process.env.MARIO_API_KEY || saved.apiKey || "";
  return { url, apiKey };
}

function resolveLocalLibRoot() {
  const candidates = [
    process.env.MARIO_LIBRARY_PATH,
    path.resolve(__dirname, "..", "library"),
    "D:\\Code Project\\M Library\\mario-library",
    "D:\\Code Project\\M Library\\library",
    "D:\\Code Project\\M Library\\M-studios-library",
  ].filter(Boolean);

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "_catalog.json"))) {
      return dir;
    }
  }
  return null;
}

function resolveAppleLibRoot() {
  const candidates = [
    process.env.APPLE_SYSTEM_LIBRARY_PATH,
    "D:\\Code Project\\M Library\\apple-system\\library",
    path.resolve(__dirname, "..", "apple-system"),
  ].filter(Boolean);

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "_catalog.json"))) {
      return dir;
    }
  }
  console.error("Error: Apple System library folder not found.");
  console.error("Expected _catalog.json in $APPLE_SYSTEM_LIBRARY_PATH, D:\\Code Project\\M Library\\apple-system\\library, or <mario-root>/apple-system.");
  process.exit(1);
}

function resolveMode(forceRemote = false) {
  const localRoot = forceRemote ? null : resolveLocalLibRoot();
  if (localRoot) return { mode: "local", localRoot };

  const remote = getRemoteConfig();
  if (remote.url && remote.apiKey) {
    return { mode: "remote", ...remote };
  }

  console.error("Error: Mario Component Library is not configured yet.");
  console.error("Connect to a Mario Registry with your API key:");
  console.error("  node mario-lib.mjs login --url https://mario-registry.<subdomain>.workers.dev --key mrk_...");
  console.error("Or set MARIO_REGISTRY_URL + MARIO_API_KEY, or MARIO_LIBRARY_PATH for a local folder.");
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Remote fetch + ETag disk cache
// ---------------------------------------------------------------------------

async function fetchRemoteResource(source, apiPath, cacheRelPath, noCache = false) {
  const cacheFile = path.join(CACHE_DIR, cacheRelPath);
  const metaFile = `${cacheFile}.cache.json`;

  let cachedMeta = null;
  if (!noCache && fs.existsSync(cacheFile) && fs.existsSync(metaFile)) {
    try {
      cachedMeta = JSON.parse(fs.readFileSync(metaFile, "utf8"));
      if (Date.now() - cachedMeta.fetchedAt < CACHE_TTL_MS) {
        return { text: fs.readFileSync(cacheFile, "utf8"), filePath: cacheFile };
      }
    } catch {
      cachedMeta = null;
    }
  }

  const headers = {
    Authorization: `Bearer ${source.apiKey}`,
  };
  if (!noCache && cachedMeta?.etag) {
    headers["If-None-Match"] = cachedMeta.etag;
  }

  let res;
  try {
    res = await fetch(`${source.url}${apiPath}`, { headers });
  } catch (err) {
    // Offline fallback if cached copy exists
    if (fs.existsSync(cacheFile)) {
      return { text: fs.readFileSync(cacheFile, "utf8"), filePath: cacheFile };
    }
    console.error(`Network error fetching ${apiPath}: ${err.message}`);
    process.exit(1);
  }

  if (res.status === 304 && fs.existsSync(cacheFile)) {
    fs.writeFileSync(
      metaFile,
      JSON.stringify({ etag: cachedMeta?.etag || res.headers.get("etag"), fetchedAt: Date.now() }),
      "utf8"
    );
    return { text: fs.readFileSync(cacheFile, "utf8"), filePath: cacheFile };
  }

  if (res.status === 401) {
    console.error("Error 401: Invalid or revoked MARIO_API_KEY. Run `node mario-lib.mjs login --url ... --key ...`.");
    process.exit(1);
  }

  if (res.status === 429) {
    const info = await res.json().catch(() => ({}));
    console.error(`Error 429: ${info.error || "Weekly component limit reached."}`);
    if (info.unlockedSlugs?.length) {
      console.error(`Unlocked this week (${info.week || ""}): ${info.unlockedSlugs.join(", ")}`);
    }
    if (info.resetsAt) {
      console.error(`Quota resets at: ${info.resetsAt}`);
    }
    process.exit(1);
  }

  if (!res.ok) {
    console.error(`Error ${res.status} fetching ${apiPath}`);
    process.exit(1);
  }

  const text = await res.text();
  fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
  fs.writeFileSync(cacheFile, text, "utf8");
  fs.writeFileSync(
    metaFile,
    JSON.stringify({ etag: res.headers.get("etag"), fetchedAt: Date.now() }),
    "utf8"
  );
  return { text, filePath: cacheFile };
}

// ---------------------------------------------------------------------------
// Unified data loaders (local or remote)
// ---------------------------------------------------------------------------

async function loadCatalog(source, noCache = false) {
  if (source.mode === "local") {
    return JSON.parse(fs.readFileSync(path.join(source.localRoot, "_catalog.json"), "utf8"));
  }
  const { text } = await fetchRemoteResource(source, "/v1/catalog", "_catalog.json", noCache);
  return JSON.parse(text);
}

async function loadIcons(source, noCache = false) {
  if (source.mode === "local") {
    return JSON.parse(fs.readFileSync(path.join(source.localRoot, "_rooms", "icons.json"), "utf8"));
  }
  const { text } = await fetchRemoteResource(source, "/v1/rooms/icons", "_rooms/icons.json", noCache);
  return JSON.parse(text);
}

async function loadDots(source, noCache = false) {
  if (source.mode === "local") {
    return JSON.parse(fs.readFileSync(path.join(source.localRoot, "_rooms", "dots.json"), "utf8"));
  }
  const { text } = await fetchRemoteResource(source, "/v1/rooms/dots", "_rooms/dots.json", noCache);
  return JSON.parse(text);
}

async function loadComponentMeta(source, slug, noCache = false) {
  if (source.mode === "local") {
    const p = path.join(source.localRoot, slug, `${slug}.meta.json`);
    return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
  }
  try {
    const { text } = await fetchRemoteResource(
      source,
      `/v1/components/${encodeURIComponent(slug)}/meta`,
      `${slug}/${slug}.meta.json`,
      noCache
    );
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function loadComponentSource(source, slug, noCache = false) {
  if (source.mode === "local") {
    const filePath = path.join(source.localRoot, slug, `${slug}.component.js`);
    return { text: fs.readFileSync(filePath, "utf8"), filePath };
  }
  return fetchRemoteResource(
    source,
    `/v1/components/${encodeURIComponent(slug)}`,
    `${slug}/${slug}.component.js`,
    noCache
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const eq = arg.indexOf("=");
      if (eq !== -1) {
        flags[arg.slice(2, eq)] = arg.slice(eq + 1);
      } else {
        const key = arg.slice(2);
        const next = argv[i + 1];
        if (next !== undefined && !next.startsWith("--")) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else {
      positionals.push(arg);
    }
  }
  return { positionals, flags };
}

function toPascalCase(str) {
  return String(str)
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");
}

function svgToJsx(svg) {
  const attrMap = {
    "stroke-width": "strokeWidth",
    "stroke-linecap": "strokeLinecap",
    "stroke-linejoin": "strokeLinejoin",
    "stroke-opacity": "strokeOpacity",
    "fill-opacity": "fillOpacity",
    "fill-rule": "fillRule",
    "clip-rule": "clipRule",
    "clip-path": "clipPath",
    "stop-color": "stopColor",
    "stop-opacity": "stopOpacity",
    "gradient-units": "gradientUnits",
    "mask-units": "maskUnits",
    "filter-units": "filterUnits",
    "color-interpolation-filters": "colorInterpolationFilters",
    "font-size": "fontSize",
    "font-weight": "fontWeight",
    "font-family": "fontFamily",
    "text-anchor": "textAnchor",
    "letter-spacing": "letterSpacing",
  };

  let out = svg;
  for (const [k, v] of Object.entries(attrMap)) {
    out = out.replaceAll(`${k}=`, `${v}=`);
  }
  out = out.replace(/style="([^"]*)"/g, (_, css) => {
    const entries = css
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((pair) => {
        const [k, ...rest] = pair.split(":");
        const camel = k.trim().replace(/-([a-z])/g, (__, c) => c.toUpperCase());
        const val = rest.join(":").trim().replace(/"/g, '\\"');
        return `${camel}: "${val}"`;
      });
    return `style={{ ${entries.join(", ")} }}`;
  });
  out = out.replace(/&quot;/g, "'");
  return out;
}

function scopeSvgIdsWithUseId(jsxSvg) {
  const ids = new Set();
  for (const m of jsxSvg.matchAll(/\bid="([^"]+)"/g)) {
    ids.add(m[1]);
  }
  let out = jsxSvg;
  for (const id of ids) {
    out = out.replaceAll(`id="${id}"`, `id={\`\${uid}-${id}\`}`);
    out = out.replaceAll(`url(#${id})`, `url(#\${uid}-${id})`);
  }
  out = out.replace(/([a-zA-Z-]+)="([^"]*\$\{uid\}[^"]*)"/g, (_, attr, val) => `${attr}={\`${val}\`}`);
  return out;
}

function oneLine(s) {
  return String(s || "").replace(/\s*\r?\n\s*/g, " ").trim();
}

function buildMarioHeader(entry) {
  const lines = [
    `// Mario Component Library — ${oneLine(entry.name)} (${entry.slug}) | ${entry.tech || "React"}`,
    `// ${oneLine(entry.blurb)}`,
    `// Usage: ${oneLine(entry.usage || `<${entry.exportName} />`)}`,
  ];
  if (entry.props?.length) {
    lines.push("//");
    lines.push("// Props:");
    for (const p of entry.props) {
      const def = p.default != null ? ` = ${oneLine(p.default)}` : "";
      lines.push(`//   ${p.name}${p.optional ? "?" : ""}: ${oneLine(p.type)}${def}`);
      if (p.doc) lines.push(`//     ${oneLine(p.doc)}`);
    }
  }
  return lines.join("\n");
}

function stripLeadingComments(src) {
  const idx = src.indexOf('import * as React from "react";');
  if (idx !== -1) return src.slice(idx);
  const lines = src.split(/\r?\n/);
  let i = 0;
  while (i < lines.length && (lines[i].trim() === "" || lines[i].trim().startsWith("//"))) {
    i++;
  }
  return lines.slice(i).join("\n");
}

// ---------------------------------------------------------------------------
// Icon Room layered gradient / mask / glow renderer
// ---------------------------------------------------------------------------

const ICON_PALETTE = [
  { id: "blue", name: "Cupertino Blue", stroke: ["#0c356a", "#47a8ff"], fill: ["#061124", "#155799"] },
  { id: "pink", name: "Apple Rose", stroke: ["#661c38", "#ff699b"], fill: ["#180710", "#7c254b"] },
  { id: "violet", name: "System Purple", stroke: ["#3d1e6d", "#c77dff"], fill: ["#110820", "#582c8e"] },
  { id: "teal", name: "Aqua Teal", stroke: ["#0f4e56", "#64d2ff"], fill: ["#04181b", "#1e6e7a"] },
  { id: "lime", name: "Spring Mint", stroke: ["#24542a", "#63e6be"], fill: ["#061409", "#1f683a"] },
  { id: "peach", name: "Warm Amber", stroke: ["#633219", "#ffb87a"], fill: ["#190b05", "#743e22"] },
  { id: "green", name: "Apple Green", stroke: ["#0c542d", "#32d74b"], fill: ["#03150b", "#117538"] },
  { id: "indigo", name: "System Indigo", stroke: ["#28276e", "#9d9bff"], fill: ["#090922", "#3e3c9e"] },
  { id: "royal", name: "Sapphire", stroke: ["#133675", "#5ac8fa"], fill: ["#040f26", "#184794"] },
  { id: "orange", name: "Solar Orange", stroke: ["#6b2b0a", "#ff9f0a"], fill: ["#1a0902", "#883a0e"] },
  { id: "cyan", name: "Ice Cyan", stroke: ["#0a4958", "#5de6ff"], fill: ["#021c22", "#117285"] },
  { id: "magenta", name: "Vibrant Magenta", stroke: ["#5e1650", "#ff7eb6"], fill: ["#190616", "#871f72"] },
];

const DEFAULT_BASE = "#5d5b63";
const round2 = (n) => Math.round(n * 100) / 100;

function hexToRgb(hex) {
  let s = String(hex).trim().replace("#", "");
  if (s.length === 3) s = s.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(s)) return [128, 128, 128];
  const n = parseInt(s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return (
    "#" +
    ca
      .map((v, i) => Math.round(v + (cb[i] - v) * t).toString(16).padStart(2, "0"))
      .join("")
  );
}

function fromPicks(strokeHex, fillHex) {
  return {
    stroke: [mixHex(strokeHex, "#000000", 0.6), strokeHex],
    fill: [mixHex(fillHex, "#000000", 0.85), fillHex],
  };
}

function neutralOf(baseHex) {
  return {
    stroke: [mixHex(baseHex, "#000000", 0.42), baseHex],
    fill: [mixHex(baseHex, "#000000", 0.9), mixHex(baseHex, "#000000", 0.62)],
  };
}

function accentLayerIndices(layers) {
  let idx = layers.map((l, i) => (l[0].slice(1).includes("a") ? i : -1)).filter((i) => i >= 0);
  if (!idx.length) idx = layers.map((l, i) => ("fokpqd".includes(l[0][0]) ? i : -1)).filter((i) => i >= 0);
  if (!idx.length) idx = [layers.length - 1];
  return new Set(idx);
}

function buildToneStops(pair, fillAmount) {
  const boost = Math.max(0, (fillAmount - 0.6) / 0.4);
  const hi = mixHex(pair.fill[1], pair.stroke[1], 0.3 * boost);
  return {
    s: [pair.stroke[0], mixHex(pair.stroke[0], pair.stroke[1], 0.62), mixHex(pair.stroke[1], "#ffffff", 0.14)],
    solid: pair.stroke[1],
    f: [pair.fill[0], mixHex(pair.fill[0], hi, 0.3), hi],
    h: [mixHex(pair.fill[0], hi, 0.55), hi, mixHex(hi, pair.stroke[1], 0.14)],
    i: [mixHex(pair.fill[0], hi, 0.55), mixHex(hi, pair.stroke[1], 0.1), mixHex(hi, pair.stroke[1], 0.3)],
    g: [pair.fill[0], mixHex(pair.fill[0], hi, 0.6), mixHex(hi, pair.stroke[1], 0.12)],
    op: Math.min(1, fillAmount / 0.6),
  };
}

function escXml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

function renderIconSvg(icon, opts = {}) {
  const size = opts.size ?? 24;
  const sw = Number(opts.strokeWidth ?? 1.45);
  const fillAmt = Math.max(0, Math.min(1, Number(opts.fill ?? 0.6)));
  const glow = Math.max(0, Math.min(1, Number(opts.glow ?? 0.1)));
  const glass = Boolean(opts.glass);
  const caps = opts.caps === "square" ? "square" : "round";
  const join = caps === "square" ? "miter" : "round";
  const uid = opts.uid || `mi-${icon.name}`;
  const mode = opts.mode || (opts.preset && opts.preset !== "spectrum" ? "single" : "spectrum");

  let accentPair = ICON_PALETTE[(icon.hues ?? 0) % ICON_PALETTE.length];
  if (opts.stroke) {
    accentPair = fromPicks(opts.stroke, opts.fillColor || opts.stroke);
  } else if (opts.preset && opts.preset !== "spectrum") {
    const found = ICON_PALETTE.find((p) => p.id === opts.preset);
    if (found) accentPair = found;
  }

  const pairs = {
    a: accentPair,
    n: neutralOf(opts.base || DEFAULT_BASE),
  };

  const accents = accentLayerIndices(icon.layers);
  const usedRoles = new Set();
  const defs = [];
  let body = "";

  icon.layers.forEach(([code, d], idx) => {
    const kind = code[0];
    const mods = code.slice(1);
    const role = mods.includes("n") || (mode === "accent" && !accents.has(idx)) ? "n" : "a";
    usedRoles.add(role);

    const tone = buildToneStops(pairs[role], fillAmt);
    const strokeUrl = `url(#${uid}-s${role})`;
    const layerSw = round2(sw * (mods.includes("w") ? 1.4 : mods.includes("t") ? 0.7 : 1));
    const fillAttr = (variant) =>
      tone.op > 0
        ? `fill="url(#${uid}-${glass && variant !== "i" ? "g" : variant}${role})" fill-opacity="${round2(
            tone.op * (glass && variant !== "i" ? 0.72 : 1)
          )}"`
        : 'fill="none"';

    let el = "";
    if (kind === "b" || kind === "f") {
      el = `<path d="${d}" ${fillAttr("f")} stroke="${strokeUrl}" stroke-width="${layerSw}"/>`;
    } else if (kind === "o") {
      el = `<path d="${d}" ${fillAttr("h")} stroke="${strokeUrl}" stroke-width="${layerSw}"/>`;
    } else if (kind === "i") {
      el = `<path d="${d}" ${fillAttr("i")} stroke="${strokeUrl}" stroke-width="${round2(layerSw * 0.62)}" stroke-opacity="0.8"/>`;
    } else if (kind === "j") {
      el = `<path d="${d}" fill="none" stroke="${strokeUrl}" stroke-width="${round2(layerSw * 0.62)}" stroke-opacity="0.8"/>`;
    } else if (kind === "l" || kind === "k") {
      el = `<path d="${d}" fill="none" stroke="${strokeUrl}" stroke-width="${layerSw}"/>`;
    } else if (kind === "p") {
      el = `<path d="${d}" fill="none" stroke="${tone.solid}" stroke-width="${round2(layerSw * 1.2)}"/>`;
    } else if (kind === "q") {
      el = `<path d="${d}" fill="none" stroke="${tone.solid}" stroke-width="${round2(layerSw * 0.8)}"/>`;
    } else if (kind === "d") {
      el = `<path d="${d}" fill="${tone.solid}"/>`;
    }

    if ((kind === "f" || kind === "k") && !glass && body) {
      const maskId = `${uid}-m${idx}`;
      defs.push(
        `<mask id="${maskId}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="32" height="32">` +
          `<rect x="-4" y="-4" width="32" height="32" fill="#fff"/>` +
          `<path d="${d}" fill="${kind === "f" ? "#000" : "none"}" stroke="#000" stroke-width="${round2(layerSw + 1)}" stroke-linecap="round" stroke-linejoin="round"/>` +
          `</mask>`
      );
      body = `<g mask="url(#${maskId})">${body}</g>`;
    }
    body += el;
  });

  const makeGrad = (id, stops, isStroke) => {
    const offsets = isStroke ? [0, 0.55, 1] : [0, 0.45, 1];
    const coords = isStroke
      ? ' gradientUnits="userSpaceOnUse" x1="14.5" y1="2.5" x2="9.5" y2="21.5"'
      : ' x1="0" y1="0" x2="0" y2="1"';
    return `<linearGradient id="${id}"${coords}>${stops
      .map((c, i) => `<stop offset="${offsets[i]}" stop-color="${c}"/>`)
      .join("")}</linearGradient>`;
  };

  for (const role of usedRoles) {
    const tone = buildToneStops(pairs[role], fillAmt);
    defs.push(makeGrad(`${uid}-s${role}`, tone.s, true));
    if (tone.op > 0) {
      for (const variant of glass ? ["g", "i"] : ["f", "h", "i"]) {
        defs.push(makeGrad(`${uid}-${variant}${role}`, tone[variant], false));
      }
    }
  }

  let filterAttr = "";
  if (glow > 0) {
    defs.push(
      `<filter id="${uid}-glow" filterUnits="userSpaceOnUse" x="-4" y="-4" width="32" height="32" color-interpolation-filters="sRGB">` +
        `<feGaussianBlur in="SourceGraphic" stdDeviation="${round2(0.5 + glow * 1.6)}" result="b"/>` +
        `<feComponentTransfer in="b" result="c"><feFuncA type="linear" slope="${round2(glow * 1.5)}"/></feComponentTransfer>` +
        `<feMerge><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge>` +
        `</filter>`
    );
    filterAttr = ` filter="url(#${uid}-glow)"`;
  }

  const aria = opts.label ? ` role="img" aria-label="${escXml(opts.label)}"` : ' aria-hidden="true"';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"${aria}><defs>${defs.join("")}</defs><g stroke-linecap="${caps}" stroke-linejoin="${join}"${filterAttr}>${body}</g></svg>`;
}

// ---------------------------------------------------------------------------
// Auth & cache commands
// ---------------------------------------------------------------------------

function formatQuotaLine(quota) {
  if (!quota) return "";
  if (quota.weeklyLimit === null) {
    return `Quota: unlimited (${quota.used} used in ${quota.week})`;
  }
  const unlocked = quota.unlockedSlugs?.length ? ` [${quota.unlockedSlugs.join(", ")}]` : "";
  return `Quota: ${quota.used}/${quota.weeklyLimit} components used in ${quota.week} (${quota.remaining} remaining, resets ${quota.resetsAt})${unlocked}`;
}

async function cmdLogin(flags) {
  const url = String(flags.url || process.env.MARIO_REGISTRY_URL || "").replace(/\/+$/, "");
  const apiKey = String(flags.key || process.env.MARIO_API_KEY || "").trim();

  if (!url || !apiKey) {
    console.error("Usage: node mario-lib.mjs login --url https://mario-registry.<you>.workers.dev --key mrk_...");
    process.exit(1);
  }

  const res = await fetch(`${url}/v1/whoami`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error(`Login failed (${res.status}): ${data.error || "Invalid registry URL or API key"}`);
    process.exit(1);
  }

  fs.mkdirSync(MARIO_HOME, { recursive: true });
  fs.writeFileSync(CONFIG_FILE, JSON.stringify({ registryUrl: url, apiKey }, null, 2), {
    encoding: "utf8",
    mode: 0o600,
  });
  console.log(`Logged in to Mario Registry (${url})`);
  console.log(`Key ID: ${data.id} | Label: ${data.label}`);
  if (data.quota) console.log(formatQuotaLine(data.quota));
  console.log(`Saved credentials to ${CONFIG_FILE}`);
}

function cmdLogout() {
  if (fs.existsSync(CONFIG_FILE)) {
    fs.unlinkSync(CONFIG_FILE);
    console.log(`Removed saved credentials at ${CONFIG_FILE}`);
  } else {
    console.log("Not logged in (no saved config found).");
  }
}

async function cmdWhoami(flags) {
  const localRoot = flags.remote ? null : resolveLocalLibRoot();
  if (localRoot) {
    console.log(`Mode: local (${localRoot})`);
    return;
  }
  const remote = getRemoteConfig();
  if (!remote.url || !remote.apiKey) {
    console.log("Mode: unconfigured (run `node mario-lib.mjs login --url ... --key ...`)");
    return;
  }
  const res = await fetch(`${remote.url}/v1/whoami`, {
    headers: { Authorization: `Bearer ${remote.apiKey}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error(`Mode: remote (${remote.url}) — Auth FAILED (${res.status}): ${data.error || ""}`);
    process.exit(1);
  }
  console.log(`Mode: remote (${remote.url})`);
  console.log(`Key ID: ${data.id} | Label: ${data.label}`);
  if (data.quota) console.log(formatQuotaLine(data.quota));
}

function cmdCacheClear() {
  if (fs.existsSync(CACHE_DIR)) {
    fs.rmSync(CACHE_DIR, { recursive: true, force: true });
    console.log(`Cleared Mario cache at ${CACHE_DIR}`);
  } else {
    console.log("Cache is already empty.");
  }
}

// ---------------------------------------------------------------------------
// Library commands
// ---------------------------------------------------------------------------

async function cmdStats(flags) {
  const source = resolveMode(Boolean(flags.remote));
  const noCache = Boolean(flags["no-cache"]);
  const [catalog, icons, dots] = await Promise.all([
    loadCatalog(source, noCache),
    loadIcons(source, noCache),
    loadDots(source, noCache),
  ]);

  const cats = {};
  const techs = {};
  const topics = {};
  const rooms = {};
  let interactive = 0;

  for (const c of catalog) {
    for (const k of c.cats || []) cats[k] = (cats[k] || 0) + 1;
    techs[c.tech || "unknown"] = (techs[c.tech || "unknown"] || 0) + 1;
    for (const t of c.topics || []) topics[t] = (topics[t] || 0) + 1;
    rooms[c.room || "main"] = (rooms[c.room || "main"] || 0) + 1;
    if (c.interactive) interactive++;
  }

  console.log(`Mario Component Library (${source.mode})`);
  console.log(`Components: ${catalog.length} (${interactive} interactive)`);
  console.log(`Icons:      ${icons.count} (${icons.categories.map((c) => c.id).join(", ")})`);
  console.log(`Dots:       ${dots.count} (${dots.categories.join(", ")})`);
  console.log(`\nCategories: ${Object.entries(cats).map(([k, v]) => `${k} (${v})`).join(" | ")}`);
  console.log(`Tech:       ${Object.entries(techs).map(([k, v]) => `${k} (${v})`).join(" | ")}`);
  console.log(`Rooms:      ${Object.entries(rooms).map(([k, v]) => `${k} (${v})`).join(" | ")}`);
  console.log(`Topics:     ${Object.entries(topics).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} (${v})`).join(", ")}`);
  console.log(`Icon presets: ${ICON_PALETTE.map((p) => p.id).join(", ")}`);
}

async function cmdSearch(positionals, flags) {
  const source = resolveMode(Boolean(flags.remote));
  const catalog = await loadCatalog(source, Boolean(flags["no-cache"]));
  const query = positionals.join(" ").trim().toLowerCase();
  const tokens = query ? query.split(/\s+/).filter(Boolean) : [];
  const limit = Number(flags.limit || 25);

  const catFilter = flags.cat ? String(flags.cat).toLowerCase() : null;
  const topicFilter = flags.topic ? String(flags.topic).toLowerCase() : null;
  const techFilter = flags.tech ? String(flags.tech).toLowerCase() : null;
  const roomFilter = flags.room ? String(flags.room).toLowerCase() : null;
  const colorFilter = flags.color ? String(flags.color).toLowerCase() : null;
  const onlyInteractive = Boolean(flags.interactive);

  const scored = [];

  for (const c of catalog) {
    if (catFilter && !(c.cats || []).some((x) => x.toLowerCase().includes(catFilter))) continue;
    if (topicFilter && !(c.topics || []).some((x) => x.toLowerCase().includes(topicFilter))) continue;
    if (techFilter && String(c.tech || "").toLowerCase() !== techFilter) continue;
    if (roomFilter && String(c.room || "main").toLowerCase() !== roomFilter) continue;
    if (colorFilter && !(c.colors || []).some((x) => x.toLowerCase().includes(colorFilter))) continue;
    if (onlyInteractive && !c.interactive) continue;

    let score = 0;
    if (tokens.length === 0) {
      score = 1;
    } else {
      const slug = (c.slug || "").toLowerCase();
      const name = (c.name || "").toLowerCase();
      const blurb = (c.blurb || "").toLowerCase();
      const keywords = (c.keywords || "").toLowerCase();
      const tags = (c.tags || []).join(" ").toLowerCase();
      const topics = (c.topics || []).join(" ").toLowerCase();
      const cats = (c.cats || []).join(" ").toLowerCase();
      const colors = (c.colors || []).join(" ").toLowerCase();
      const haystack = `${slug} ${name} ${blurb} ${keywords} ${tags} ${topics} ${cats} ${colors} ${c.room || ""}`;

      let matchedAll = true;
      for (const tok of tokens) {
        if (!haystack.includes(tok)) {
          matchedAll = false;
          break;
        }
        if (slug === tok || name === tok) score += 20;
        else if (slug.includes(tok) || name.includes(tok)) score += 10;
        if (topics.includes(tok) || cats.includes(tok)) score += 6;
        if (keywords.includes(tok) || tags.includes(tok)) score += 4;
        if (blurb.includes(tok)) score += 2;
        if (colors.includes(tok)) score += 2;
      }
      if (!matchedAll) continue;
    }
    scored.push({ c, score });
  }

  scored.sort((a, b) => b.score - a.score || a.c.slug.localeCompare(b.c.slug));
  const slice = scored.slice(0, limit);

  if (flags.json) {
    console.log(JSON.stringify(slice.map((s) => s.c), null, 2));
    return;
  }

  console.log(`Found ${scored.length} component(s)${scored.length > slice.length ? ` (showing top ${slice.length})` : ""}:\n`);
  console.log("| Slug | Name | Tech | Cats | Interactive | Blurb |");
  console.log("| :--- | :--- | :--- | :--- | :---: | :--- |");
  for (const { c } of slice) {
    const blurb = (c.blurb || "").replace(/\|/g, "\\|").slice(0, 110);
    console.log(
      `| \`${c.slug}\` | ${c.name} | ${c.tech || "-"} | ${(c.cats || []).join(", ")} | ${c.interactive ? "yes" : "no"} | ${blurb} |`
    );
  }
}

async function cmdRooms(positionals, flags) {
  const room = (positionals[0] || "").toLowerCase();
  if (!room || !["main", "island", "sakura"].includes(room)) {
    console.log("Mario Rooms:");
    console.log("- main   (351 components) — Core UI, WebGL heroes, shaders, controls, AI interfaces");
    console.log("- island (39 components)  — Live activity Dynamic Island pills");
    console.log("- sakura (13 components)  — Japanese editorial & night-drive visual pack");
    console.log("- icons  (144 icons)      — Use: node mario-lib.mjs icons [query]");
    console.log("- dots   (116 widgets)    — Use: node mario-lib.mjs dots [query]");
    return;
  }
  await cmdSearch([], { ...flags, room, limit: 60 });
}

async function cmdInfo(positionals, flags) {
  const slug = positionals[0];
  if (!slug) {
    console.error("Usage: node mario-lib.mjs info <slug>");
    process.exit(1);
  }
  const source = resolveMode(Boolean(flags.remote));
  const noCache = Boolean(flags["no-cache"]);
  const catalog = await loadCatalog(source, noCache);
  const entry = catalog.find((c) => c.slug === slug);
  if (!entry) {
    console.error(`Component "${slug}" not found. Try: node mario-lib.mjs search ${slug}`);
    process.exit(1);
  }
  // Fetch metadata only (never downloads component source in remote mode, so `info` stays free)
  const meta = await loadComponentMeta(source, slug, noCache);
  const compPath =
    source.mode === "local"
      ? path.join(source.localRoot, slug, `${slug}.component.js`)
      : `${source.url}/v1/components/${slug}`;

  if (flags.json) {
    console.log(JSON.stringify({ ...entry, compPath, meta }, null, 2));
    return;
  }

  console.log(`# ${entry.name} (\`${entry.slug}\`)`);
  console.log(`- **Export:** \`${entry.exportName}\``);
  console.log(`- **Tech:** ${entry.tech || "-"} | **Room:** ${entry.room || "main"} | **Interactive:** ${entry.interactive ? "yes" : "no"}`);
  console.log(`- **Categories:** ${(entry.cats || []).join(", ") || "-"}`);
  console.log(`- **Topics:** ${(entry.topics || []).join(", ") || "-"}`);
  console.log(`- **Colors:** ${(entry.colors || []).join(", ") || "-"}`);
  console.log(`- **Blurb:** ${entry.blurb}`);
  console.log(`- **Usage:** \`${entry.usage}\``);
  console.log(`- **Source:** \`${compPath}\` (${meta ? `${meta.componentBytes} bytes, selfContained=${meta.selfContained}` : "remote"})`);
  if (meta?.freeIdentifiers?.length) {
    console.log(`- **Browser globals used:** ${meta.freeIdentifiers.join(", ")}`);
  }
  console.log(`\n## Props`);
  if (!entry.props?.length) {
    console.log("(no documented props)");
  } else {
    for (const p of entry.props) {
      const def = p.default != null ? ` = ${p.default}` : "";
      console.log(`- \`${p.name}${p.optional ? "?" : ""}: ${p.type}${def}\` — ${p.doc || ""}`);
    }
  }
}

async function cmdCopy(positionals, flags) {
  const [slug, destPath] = positionals;
  if (!slug || !destPath) {
    console.error("Usage: node mario-lib.mjs copy <slug> <destPath> [--use-client] [--ts] [--name ExportName]");
    process.exit(1);
  }
  const source = resolveMode(Boolean(flags.remote));
  const noCache = Boolean(flags["no-cache"]);
  const catalog = await loadCatalog(source, noCache);
  const entry = catalog.find((c) => c.slug === slug);
  if (!entry) {
    console.error(`Component "${slug}" not found.`);
    process.exit(1);
  }
  const comp = await loadComponentSource(source, slug, noCache);
  let src = stripLeadingComments(comp.text);

  const exportName = flags.name || entry.exportName || toPascalCase(slug);
  const isTs = Boolean(flags.ts) || /\.tsx?$/i.test(destPath);
  const useClient = Boolean(flags["use-client"]);

  src = src.replace(
    /const __jsx = \(type, props\) => React\.createElement\(type, props\);/,
    `const __jsx = (type, props, key) => {\n  if (!props) return React.createElement(type, key !== undefined ? { key } : null);\n  const { children, ...rest } = props;\n  if (key !== undefined) rest.key = key;\n  return Array.isArray(children)\n    ? React.createElement(type, rest, ...children)\n    : children !== undefined\n    ? React.createElement(type, rest, children)\n    : React.createElement(type, rest);\n};`
  );

  // Remove any existing named export added during library evolution before emitting clean exports
  src = src.replace(/\nexport const [A-Za-z0-9_$]+ = [A-Za-z0-9_$]+;\nexport default [A-Za-z0-9_$]+;\s*$/, (_, ) => {
    const m = src.match(/\nexport const [A-Za-z0-9_$]+ = ([A-Za-z0-9_$]+);\nexport default [A-Za-z0-9_$]+;\s*$/);
    return m ? `\nexport default ${m[1]};\n` : _;
  });

  const exportMatch = src.match(/export default ([A-Za-z0-9_$]+);\s*$/);
  if (exportMatch) {
    const ident = exportMatch[1];
    const exportLine = isTs
      ? `export const ${exportName}: React.ComponentType<any> = ${ident} as any;\nexport default ${exportName};\n`
      : `export const ${exportName} = ${ident};\nexport default ${exportName};\n`;
    src = src.replace(/export default ([A-Za-z0-9_$]+);\s*$/, exportLine);
  }

  const header = [];
  if (useClient) header.push('"use client";');
  if (isTs) header.push("// @ts-nocheck");
  if (!flags["no-banner"]) header.push(buildMarioHeader(entry));

  const finalCode = (header.length ? header.join("\n") + "\n" : "") + src;

  const resolvedDest = path.resolve(destPath);
  fs.mkdirSync(path.dirname(resolvedDest), { recursive: true });
  fs.writeFileSync(resolvedDest, finalCode, "utf8");

  console.log(`Scaffolded ${entry.name} -> ${resolvedDest}`);
  console.log(`Export name: ${exportName} (named & default)`);
  console.log(`Example:     ${entry.usage}`);
}

async function cmdIcons(positionals, flags) {
  const source = resolveMode(Boolean(flags.remote));
  const data = await loadIcons(source, Boolean(flags["no-cache"]));
  const query = positionals.join(" ").trim().toLowerCase();
  const tokens = query ? query.split(/\s+/).filter(Boolean) : [];
  const catFilter = flags.cat ? String(flags.cat).toLowerCase() : null;
  const limit = Number(flags.limit || 40);

  const matches = data.icons.filter((ic) => {
    if (catFilter && ic.category.toLowerCase() !== catFilter && !ic.categoryLabel.toLowerCase().includes(catFilter)) {
      return false;
    }
    if (!tokens.length) return true;
    const hay = `${ic.name} ${ic.name.replace(/-/g, " ")} ${ic.keywords} ${ic.category} ${ic.categoryLabel}`.toLowerCase();
    return tokens.every((t) => hay.includes(t));
  });

  const slice = matches.slice(0, limit);
  console.log(`Found ${matches.length} icon(s)${matches.length > slice.length ? ` (showing ${slice.length})` : ""}:\n`);
  console.log("| Name | Category | Keywords |");
  console.log("| :--- | :--- | :--- |");
  for (const ic of slice) {
    console.log(`| \`${ic.name}\` | ${ic.categoryLabel} (\`${ic.category}\`) | ${ic.keywords} |`);
  }
}

async function cmdIconSvg(positionals, flags) {
  const name = positionals[0];
  if (!name) {
    console.error("Usage: node mario-lib.mjs icon-svg <name> [--preset blue|violet|...] [--mode spectrum|single|accent] [--stroke #hex] [--fill-color #hex] [--size 24] [--sw 1.4] [--fill 0.6] [--glow 0.15] [--glass] [--jsx] [--out file]");
    process.exit(1);
  }
  const source = resolveMode(Boolean(flags.remote));
  const data = await loadIcons(source, Boolean(flags["no-cache"]));
  const ic = data.icons.find((x) => x.name === name);
  if (!ic) {
    console.error(`Icon "${name}" not found. Try: node mario-lib.mjs icons ${name}`);
    process.exit(1);
  }

  const svg = renderIconSvg(ic, {
    size: flags.size !== undefined ? Number(flags.size) : 24,
    preset: flags.preset,
    mode: flags.mode,
    stroke: flags.stroke,
    fillColor: flags["fill-color"],
    base: flags.base,
    strokeWidth: flags.sw !== undefined ? Number(flags.sw) : 1.4,
    fill: flags.fill !== undefined ? Number(flags.fill) : 0.6,
    glow: flags.glow !== undefined ? Number(flags.glow) : 0.15,
    glass: Boolean(flags.glass),
    caps: flags.caps,
    label: flags.label,
    uid: flags.uid || `mi-${ic.name}`,
  });

  let output = svg;
  if (flags.jsx) {
    const compName = `${toPascalCase(ic.name)}Icon`;
    const jsxSvg = scopeSvgIdsWithUseId(
      svgToJsx(svg)
        .replace(/width="[^"]*"/, "width={size}")
        .replace(/height="[^"]*"/, "height={size}")
        .replace(/<svg /, "<svg {...props} ")
    );
    output =
      `import * as React from "react";\n\n` +
      `export function ${compName}({\n` +
      `  size = ${flags.size || 24},\n` +
      `  ...props\n` +
      `}: React.SVGProps<SVGSVGElement> & { size?: number | string }) {\n` +
      `  const uid = React.useId().replace(/:/g, "");\n` +
      `  return (\n` +
      `    ${jsxSvg}\n` +
      `  );\n` +
      `}\n`;
  }

  if (flags.out) {
    const outPath = path.resolve(flags.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, output, "utf8");
    console.log(`Wrote Mario icon "${ic.name}" -> ${outPath}`);
  } else {
    console.log(output);
  }
}

async function cmdDots(positionals, flags) {
  const source = resolveMode(Boolean(flags.remote));
  const data = await loadDots(source, Boolean(flags["no-cache"]));
  const query = positionals.join(" ").trim().toLowerCase();
  const tokens = query ? query.split(/\s+/).filter(Boolean) : [];
  const catFilter = flags.cat ? String(flags.cat).toLowerCase() : null;
  const limit = Number(flags.limit || 40);

  const matches = data.dots.filter((d) => {
    if (catFilter && !d.category.toLowerCase().includes(catFilter)) return false;
    if (!tokens.length) return true;
    const hay = `${d.kind} ${d.code} ${d.name} ${d.category} ${d.label || ""} ${d.unit || ""}`.toLowerCase();
    return tokens.every((t) => hay.includes(t));
  });

  const slice = matches.slice(0, limit);
  console.log(`Found ${matches.length} dot widget(s)${matches.length > slice.length ? ` (showing ${slice.length})` : ""}:\n`);
  console.log("| Kind | Code | Name | Category | Sample Value | Colors |");
  console.log("| :--- | :--- | :--- | :--- | :--- | :--- |");
  for (const d of slice) {
    const val = [d.value, d.unit, d.label].filter((x) => x !== null && x !== undefined && x !== "").join(" ");
    console.log(`| \`${d.kind}\` | ${d.code} | ${d.name} | ${d.category} | ${val || "-"} | ${(d.colors || []).slice(0, 3).join(", ")} |`);
  }
}

async function cmdDotSvg(positionals, flags) {
  const kind = positionals[0];
  if (!kind) {
    console.error("Usage: node mario-lib.mjs dot-svg <kind> [--theme dark|light] [--jsx] [--out file]");
    process.exit(1);
  }
  const source = resolveMode(Boolean(flags.remote));
  const data = await loadDots(source, Boolean(flags["no-cache"]));
  const dot = data.dots.find((d) => d.kind === kind || d.code.toLowerCase() === kind.toLowerCase());
  if (!dot) {
    console.error(`Dot "${kind}" not found. Try: node mario-lib.mjs dots ${kind}`);
    process.exit(1);
  }
  const theme = flags.theme === "light" ? "light" : "dark";
  const svg = dot.svg[theme];

  let output = svg;
  if (flags.jsx) {
    const compName = `${toPascalCase(dot.kind)}Dot`;
    const jsxSvg = scopeSvgIdsWithUseId(
      svgToJsx(svg)
        .replace(/width="[^"]*"/, "width={size}")
        .replace(/height="[^"]*"/, "height={size}")
        .replace(/<svg /, "<svg {...props} ")
    );
    output =
      `import * as React from "react";\n\n` +
      `// Mario Dot Room — ${dot.name} (${dot.code}) | Category: ${dot.category}\n` +
      `// Sample: value=${JSON.stringify(dot.value)} | values=${JSON.stringify(dot.values)} | label=${JSON.stringify(dot.label)} | unit=${JSON.stringify(dot.unit)}\n` +
      `// Palette: ${(dot.colors || []).join(", ")}\n` +
      `export function ${compName}({\n` +
      `  size = 64,\n` +
      `  ...props\n` +
      `}: React.SVGProps<SVGSVGElement> & { size?: number | string }) {\n` +
      `  const uid = React.useId().replace(/:/g, "");\n` +
      `  return (\n` +
      `    ${jsxSvg}\n` +
      `  );\n` +
      `}\n`;
  }

  if (flags.out) {
    const outPath = path.resolve(flags.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, output, "utf8");
    console.log(`Wrote Mario dot "${dot.kind}" (${theme}) -> ${outPath}`);
  } else {
    console.log(`<!-- Mario Dot: ${dot.name} (${dot.code}) | category=${dot.category} | theme=${theme} | value=${dot.value} | label=${dot.label} | unit=${dot.unit} -->`);
    console.log(output);
  }
}

function printHelp() {
  console.log(`mario-lib.mjs — Mario Component Library CLI

Auth & Cache Commands (for Remote Registry mode):
  login --url <url> --key <mrk_...>      Verify API key and save credentials to ~/.mario/config.json
  whoami [--remote]                      Show active mode (local vs remote) and key identity
  logout                                 Remove saved remote credentials
  cache-clear                            Clear local disk cache (~/.mario/cache)

Library Commands (add --remote to force registry, --no-cache to bypass cache):
  stats                                  Show library counts, categories, topics, rooms, and icon presets
  search [query] [options]               Search 403 UI components
      --cat <name>                       Category (Loaders, Navigation, Buttons, Cards, Backgrounds, Text, AI, Island, Effects)
      --topic <name>                     Topic (neon, glass, 3d, clocks, sliders, pickers, hero, pixel, charts, ...)
      --tech <WebGL|Canvas|SVG|CSS>      Rendering technology
      --room <main|island|sakura>        Themed room
      --color <name>                     Color tag
      --interactive                      Only interactive components
      --limit <n>                        Max results (default 25)
      --json                             JSON output
  rooms [main|island|sakura]             Explore themed rooms
  info <slug> [--json]                   Show full metadata, props, usage, and source path
  copy <slug> <destPath> [options]       Scaffold a clean Mario copy into a target project
      --use-client                       Prepend "use client" (Next.js App Router)
      --ts                               Prepend // @ts-nocheck for .tsx drop-in compatibility
      --name <ExportName>                Override exported component name
  icons [query] [--cat <id>]             Search 144 multi-layer gradient icons
  icon-svg <name> [options]              Render an icon to SVG or React JSX (auto useId scoping)
  dots [query] [--cat <name>]            Search 116 circular dot micro-widgets
  dot-svg <kind> [--theme dark|light] [--jsx] [--out file]

Apple System HIG Library Commands (clean TypeScript + Liquid Glass tokens):
  apple-list [--section <id>] [--json]   List all 19 Apple HIG modules across 6 categories
  apple-info <slug> [--json]             Inspect HIG rule, exportName, sourceFile, and JSX usage
  apple-copy <slug|--all|--tokens> <destDir> [--use-client]
                                         Copy Apple System CSS tokens and clean .tsx modules`);
}

function loadAppleCatalog() {
  const root = resolveAppleLibRoot();
  const catalog = JSON.parse(fs.readFileSync(path.join(root, "_catalog.json"), "utf8"));
  return { root, catalog };
}

function cmdAppleList(flags) {
  const { root, catalog } = loadAppleCatalog();
  let items = catalog.components || [];
  if (flags.section) {
    const sec = String(flags.section).toLowerCase();
    items = items.filter((c) => c.section.toLowerCase() === sec);
  }
  if (flags.json) {
    console.log(JSON.stringify({ root, count: items.length, components: items }, null, 2));
    return;
  }
  console.log(`Apple System Library (${items.length} HIG modules) — source: ${root}\n`);
  console.log("| Slug | Export | HIG Category | File | HIG Rule |");
  console.log("| :--- | :--- | :--- | :--- | :--- |");
  for (const c of items) {
    console.log(`| \`${c.slug}\` | \`${c.exportName}\` | ${c.sectionTitle} (\`${c.section}\`) | \`${c.sourceFile}\` | ${c.higRule} |`);
  }
}

function cmdAppleInfo(positionals, flags) {
  const slug = positionals[0];
  if (!slug) {
    console.error("Usage: node mario-lib.mjs apple-info <slug> [--json]");
    process.exit(1);
  }
  const { root, catalog } = loadAppleCatalog();
  const item = (catalog.components || []).find(
    (c) => c.slug === slug || c.exportName.toLowerCase() === slug.toLowerCase()
  );
  if (!item) {
    console.error(`Apple System module "${slug}" not found. Run: node mario-lib.mjs apple-list`);
    process.exit(1);
  }
  const sourcePath = path.join(root, "components", item.sourceFile);
  const tokensPath = path.join(root, "tokens", "apple-system.css");
  if (flags.json) {
    console.log(JSON.stringify({ ...item, sourcePath, tokensPath }, null, 2));
    return;
  }
  console.log(`# ${item.name} (\`${item.slug}\`)`);
  console.log(`- Export: \`${item.exportName}\` from \`components/${item.sourceFile}\``);
  console.log(`- Section: ${item.sectionTitle} (\`${item.section}\`)`);
  console.log(`- Summary: ${item.blurb}`);
  console.log(`- Apple HIG Rule: ${item.higRule}`);
  console.log(`- Tokens File: ${tokensPath}`);
  console.log(`- Source File: ${sourcePath}\n`);
  console.log("## Usage\n```tsx");
  console.log(item.usage);
  console.log("```");
}

function writeAppleFile(srcFile, destFile, useClient = false) {
  let content = fs.readFileSync(srcFile, "utf8");
  if (useClient && (destFile.endsWith(".tsx") || destFile.endsWith(".ts")) && !content.startsWith('"use client"')) {
    content = `"use client";\n\n${content}`;
  }
  fs.mkdirSync(path.dirname(destFile), { recursive: true });
  fs.writeFileSync(destFile, content, "utf8");
}

function cmdAppleCopy(positionals, flags) {
  const { root, catalog } = loadAppleCatalog();
  const useClient = Boolean(flags["use-client"]);

  if (flags.tokens) {
    const destArg = positionals[0] || (typeof flags.tokens === "string" ? flags.tokens : null);
    if (!destArg) {
      console.error("Usage: node mario-lib.mjs apple-copy --tokens <destDirOrFile>");
      process.exit(1);
    }
    const resolved = path.resolve(destArg);
    const outCss = resolved.endsWith(".css") ? resolved : path.join(resolved, "apple-system.css");
    writeAppleFile(path.join(root, "tokens", "apple-system.css"), outCss, false);
    console.log(`Copied Apple System CSS tokens -> ${outCss}`);
    return;
  }

  if (flags.all) {
    const destArg = positionals[0] || (typeof flags.all === "string" ? flags.all : null);
    if (!destArg) {
      console.error("Usage: node mario-lib.mjs apple-copy --all <destDir> [--use-client]");
      process.exit(1);
    }
    const destDir = path.resolve(destArg);
    const compDir = path.join(root, "components");
    const copied = [];
    for (const file of fs.readdirSync(compDir)) {
      if (file.endsWith(".tsx") || file.endsWith(".ts")) {
        const out = path.join(destDir, file);
        writeAppleFile(path.join(compDir, file), out, useClient);
        copied.push(file);
      }
    }
    const outCss = path.join(destDir, "apple-system.css");
    writeAppleFile(path.join(root, "tokens", "apple-system.css"), outCss, false);
    console.log(`Copied full Apple System kit (${copied.length} TypeScript modules + apple-system.css) -> ${destDir}`);
    return;
  }

  const [slug, destArg] = positionals;
  if (!slug || !destArg) {
    console.error("Usage: node mario-lib.mjs apple-copy <slug> <destDir> [--use-client]");
    console.error("   or: node mario-lib.mjs apple-copy --all <destDir> [--use-client]");
    console.error("   or: node mario-lib.mjs apple-copy --tokens <destDir>");
    process.exit(1);
  }

  const item = (catalog.components || []).find(
    (c) => c.slug === slug || c.exportName.toLowerCase() === slug.toLowerCase()
  );
  if (!item) {
    console.error(`Apple System module "${slug}" not found. Run: node mario-lib.mjs apple-list`);
    process.exit(1);
  }

  const destDir = path.resolve(destArg);
  const filesToCopy = new Set(["AppleIcon.tsx", item.sourceFile]);
  if (item.sourceFile !== "LiquidGlass.tsx") {
    const srcText = fs.readFileSync(path.join(root, "components", item.sourceFile), "utf8");
    if (srcText.includes("./LiquidGlass")) {
      filesToCopy.add("LiquidGlass.tsx");
    }
  }

  for (const f of filesToCopy) {
    writeAppleFile(path.join(root, "components", f), path.join(destDir, f), useClient);
  }
  console.log(`Copied Apple System "${item.slug}" (${[...filesToCopy].join(", ")}) -> ${destDir}`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const [cmd, ...rest] = process.argv.slice(2);
const { positionals, flags } = parseArgs(rest);

switch (cmd) {
  case "login":
    await cmdLogin(flags);
    break;
  case "logout":
    cmdLogout();
    break;
  case "whoami":
    await cmdWhoami(flags);
    break;
  case "cache-clear":
    cmdCacheClear();
    break;
  case "stats":
    await cmdStats(flags);
    break;
  case "search":
    await cmdSearch(positionals, flags);
    break;
  case "rooms":
    await cmdRooms(positionals, flags);
    break;
  case "info":
    await cmdInfo(positionals, flags);
    break;
  case "copy":
    await cmdCopy(positionals, flags);
    break;
  case "icons":
    await cmdIcons(positionals, flags);
    break;
  case "icon-svg":
    await cmdIconSvg(positionals, flags);
    break;
  case "dots":
    await cmdDots(positionals, flags);
    break;
  case "dot-svg":
    await cmdDotSvg(positionals, flags);
    break;
  case "apple-list":
    cmdAppleList(flags);
    break;
  case "apple-info":
    cmdAppleInfo(positionals, flags);
    break;
  case "apple-copy":
    cmdAppleCopy(positionals, flags);
    break;
  default:
    printHelp();
    break;
}
