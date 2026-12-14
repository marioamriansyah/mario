#!/usr/bin/env node
/**
 * mario-lib.mjs — Zero-dependency CLI for the Mario Component Library
 * Indexes 403 interactive React/WebGL/Canvas/SVG/CSS components,
 * 144 multi-layer gradient icons, and 116 circular dot micro-widgets.
 *
 * Library lookup order:
 *   1. $MARIO_LIBRARY_PATH
 *   2. <mario-root>/library
 *   3. D:\Code Project\M Library\mario-library
 *   4. D:\Code Project\M Library\library
 *   5. D:\Code Project\M Library\M-studios-library
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function resolveLibRoot() {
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
  console.error("Error: Mario component library directory not found.");
  console.error("Set MARIO_LIBRARY_PATH to the directory containing _catalog.json.");
  process.exit(1);
}

const LIB_ROOT = resolveLibRoot();

// ---------------------------------------------------------------------------
// Data loaders
// ---------------------------------------------------------------------------

function loadCatalog() {
  return JSON.parse(fs.readFileSync(path.join(LIB_ROOT, "_catalog.json"), "utf8"));
}

function loadIcons() {
  return JSON.parse(fs.readFileSync(path.join(LIB_ROOT, "_rooms", "icons.json"), "utf8"));
}

function loadDots() {
  return JSON.parse(fs.readFileSync(path.join(LIB_ROOT, "_rooms", "dots.json"), "utf8"));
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

/**
 * Scope every static id="..." and url(#...) inside JSX SVG to React.useId()
 * so multiple copies of the same icon or dot never collide on one page.
 */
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
  // Convert attribute strings containing ${uid} into JSX template expressions
  out = out.replace(/([a-zA-Z-]+)="([^"]*\$\{uid\}[^"]*)"/g, (_, attr, val) => `${attr}={\`${val}\`}`);
  return out;
}

function buildMarioHeader(entry) {
  const lines = [
    `// Mario Component Library — ${entry.name} (${entry.slug}) | ${entry.tech || "React"}`,
    `// ${entry.blurb || ""}`,
    `// Usage: ${entry.usage || `<${entry.exportName} />`}`,
  ];
  if (entry.props?.length) {
    lines.push("//");
    lines.push("// Props:");
    for (const p of entry.props) {
      const def = p.default != null ? ` = ${p.default}` : "";
      lines.push(`//   ${p.name}${p.optional ? "?" : ""}: ${p.type}${def}`);
      if (p.doc) lines.push(`//     ${p.doc}`);
    }
  }
  return lines.join("\n");
}

function stripLeadingComments(src) {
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
  { id: "blue", name: "Blue", stroke: ["#1d3765", "#74bdff"], fill: ["#060f22", "#2f5a82"] },
  { id: "pink", name: "Pink", stroke: ["#621f52", "#f596e4"], fill: ["#140914", "#6a2c68"] },
  { id: "violet", name: "Violet", stroke: ["#3e1c6a", "#c48cff"], fill: ["#120822", "#583080"] },
  { id: "teal", name: "Teal", stroke: ["#1b5358", "#6ff4fb"], fill: ["#041a19", "#2e7a7d"] },
  { id: "lime", name: "Lime", stroke: ["#4a5510", "#ecff57"], fill: ["#0c0e05", "#4a5618"] },
  { id: "peach", name: "Peach", stroke: ["#623123", "#ffc6a6"], fill: ["#1a0b08", "#6e4032"] },
  { id: "green", name: "Green", stroke: ["#095636", "#43ffb4"], fill: ["#01150c", "#0d7a47"] },
  { id: "indigo", name: "Indigo", stroke: ["#2a2c70", "#a0a3ff"], fill: ["#0a0a24", "#40439c"] },
  { id: "royal", name: "Royal", stroke: ["#153978", "#62a8ff"], fill: ["#030f28", "#174692"] },
  { id: "orange", name: "Orange", stroke: ["#6e2410", "#ff8a5a"], fill: ["#1c0802", "#8a3412"] },
  { id: "cyan", name: "Cyan", stroke: ["#094b55", "#4fe0ee"], fill: ["#021e22", "#107a86"] },
  { id: "magenta", name: "Magenta", stroke: ["#621556", "#ff94f2"], fill: ["#1c061a", "#921e83"] },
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
  const sw = Number(opts.strokeWidth ?? 1.4);
  const fillAmt = Math.max(0, Math.min(1, Number(opts.fill ?? 0.6)));
  const glow = Math.max(0, Math.min(1, Number(opts.glow ?? 0.15)));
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
// Commands
// ---------------------------------------------------------------------------

function cmdStats() {
  const catalog = loadCatalog();
  const icons = loadIcons();
  const dots = loadDots();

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

  console.log(`Mario Component Library`);
  console.log(`Components: ${catalog.length} (${interactive} interactive)`);
  console.log(`Icons:      ${icons.count} (${icons.categories.map((c) => c.id).join(", ")})`);
  console.log(`Dots:       ${dots.count} (${dots.categories.join(", ")})`);
  console.log(`\nCategories: ${Object.entries(cats).map(([k, v]) => `${k} (${v})`).join(" | ")}`);
  console.log(`Tech:       ${Object.entries(techs).map(([k, v]) => `${k} (${v})`).join(" | ")}`);
  console.log(`Rooms:      ${Object.entries(rooms).map(([k, v]) => `${k} (${v})`).join(" | ")}`);
  console.log(`Topics:     ${Object.entries(topics).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} (${v})`).join(", ")}`);
  console.log(`Icon presets: ${ICON_PALETTE.map((p) => p.id).join(", ")}`);
}

function cmdSearch(positionals, flags) {
  const catalog = loadCatalog();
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

function cmdRooms(positionals) {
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
  cmdSearch([], { room, limit: 60 });
}

function cmdInfo(positionals, flags) {
  const slug = positionals[0];
  if (!slug) {
    console.error("Usage: node mario-lib.mjs info <slug>");
    process.exit(1);
  }
  const catalog = loadCatalog();
  const entry = catalog.find((c) => c.slug === slug);
  if (!entry) {
    console.error(`Component "${slug}" not found. Try: node mario-lib.mjs search ${slug}`);
    process.exit(1);
  }
  const compPath = path.join(LIB_ROOT, slug, `${slug}.component.js`);
  const metaPath = path.join(LIB_ROOT, slug, `${slug}.meta.json`);
  const meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, "utf8")) : null;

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
  console.log(`- **Source file:** \`${compPath}\` (${meta ? `${meta.componentBytes} bytes, selfContained=${meta.selfContained}` : "exists"})`);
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

function cmdCopy(positionals, flags) {
  const [slug, destPath] = positionals;
  if (!slug || !destPath) {
    console.error("Usage: node mario-lib.mjs copy <slug> <destPath> [--use-client] [--ts] [--name ExportName]");
    process.exit(1);
  }
  const catalog = loadCatalog();
  const entry = catalog.find((c) => c.slug === slug);
  if (!entry) {
    console.error(`Component "${slug}" not found.`);
    process.exit(1);
  }
  const srcPath = path.join(LIB_ROOT, slug, `${slug}.component.js`);
  let src = stripLeadingComments(fs.readFileSync(srcPath, "utf8"));

  const exportName = flags.name || entry.exportName || toPascalCase(slug);
  const isTs = Boolean(flags.ts) || /\.tsx?$/i.test(destPath);
  const useClient = Boolean(flags["use-client"]);

  // Preserve 3rd-arg React key to prevent list-key warnings
  src = src.replace(
    /const __jsx = \(type, props\) => React\.createElement\(type, props\);/,
    `const __jsx = (type, props, key) => (key !== undefined ? React.createElement(type, { ...props, key }) : React.createElement(type, props));`
  );

  // Clean named + default export
  const exportMatch = src.match(/export default ([A-Za-z0-9_$]+);\s*$/);
  if (exportMatch) {
    const ident = exportMatch[1];
    src = src.replace(
      /export default ([A-Za-z0-9_$]+);\s*$/,
      `export const ${exportName} = ${ident};\nexport default ${exportName};\n`
    );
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

function cmdIcons(positionals, flags) {
  const data = loadIcons();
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

function cmdIconSvg(positionals, flags) {
  const name = positionals[0];
  if (!name) {
    console.error("Usage: node mario-lib.mjs icon-svg <name> [--preset blue|violet|...] [--mode spectrum|single|accent] [--stroke #hex] [--fill-color #hex] [--size 24] [--sw 1.4] [--fill 0.6] [--glow 0.15] [--glass] [--jsx] [--out file]");
    process.exit(1);
  }
  const data = loadIcons();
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

function cmdDots(positionals, flags) {
  const data = loadDots();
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

function cmdDotSvg(positionals, flags) {
  const kind = positionals[0];
  if (!kind) {
    console.error("Usage: node mario-lib.mjs dot-svg <kind> [--theme dark|light] [--jsx] [--out file]");
    process.exit(1);
  }
  const data = loadDots();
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

Commands:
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
      --preset <id>                      blue|pink|violet|teal|lime|peach|green|indigo|royal|orange|cyan|magenta|spectrum
      --mode <spectrum|single|accent>    Coloring mode
      --stroke <#hex> --fill-color <#hex> Custom hex palette
      --size <px> --sw <num> --fill <0-1> --glow <0-1> --glass --jsx --out <file>
  dots [query] [--cat <name>]            Search 116 circular dot micro-widgets
  dot-svg <kind> [--theme dark|light] [--jsx] [--out <file>]
                                         Export a dot micro-widget as SVG or React JSX (auto useId scoping)`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const [cmd, ...rest] = process.argv.slice(2);
const { positionals, flags } = parseArgs(rest);

switch (cmd) {
  case "stats":
    cmdStats();
    break;
  case "search":
    cmdSearch(positionals, flags);
    break;
  case "rooms":
    cmdRooms(positionals);
    break;
  case "info":
    cmdInfo(positionals, flags);
    break;
  case "copy":
    cmdCopy(positionals, flags);
    break;
  case "icons":
    cmdIcons(positionals, flags);
    break;
  case "icon-svg":
    cmdIconSvg(positionals, flags);
    break;
  case "dots":
    cmdDots(positionals, flags);
    break;
  case "dot-svg":
    cmdDotSvg(positionals, flags);
    break;
  default:
    printHelp();
    break;
}
