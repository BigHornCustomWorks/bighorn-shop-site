#!/usr/bin/env node
/**
 * Add a ready-to-cut sign design to the Signs page from an SVG or PNG.
 *
 *   npm run add-design -- --file art/elk.svg --name "Bugling Elk" --category Wildlife --size 24w:95 --size 16w:55
 *
 * It renders a square web preview into public/sign-designs/<id>.webp and adds the
 * design to content/sign-designs.json. Commit both files; the next deploy shows it.
 * Run with --help for every option. See docs/ADD-SIGN-DESIGNS.md.
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import sharp from "sharp";
import { MIN_DESIGN_PRICE_CENTS, TABLE_LONG_IN, TABLE_SHORT_IN, fitsTable } from "../lib/sign-designs.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "content", "sign-designs.json");
const IMG_DIR = path.join(ROOT, "public", "sign-designs");

const PREVIEW = 1200; // square preview, px
const PAD = 0.08; // margin around a silhouette
const STEEL = "#cfc8bc"; // cut metal colour for silhouettes
const BACKDROP = "#1b2830"; // matches the card background on the Signs page
const PAPER = "#fffdf8";

const HELP = `Add a sign design to the website.

Required:
  --file <path>        SVG or PNG artwork (JPG and WebP also work)
  --name <text>        Name shown on the site, e.g. "Bugling Elk"
  --size <spec>        One or more sizes, each WIDTHxHEIGHT:PRICE in inches and dollars
                         24x18:95   exact size
                         24w:95     24 in wide, height from the artwork's shape
                         18h:70     18 in tall, width from the artwork's shape
                       Max ${TABLE_SHORT_IN} x ${TABLE_LONG_IN} in (either way round). Up to 8 sizes.

Optional:
  --category <text>    Group heading on the Signs page, e.g. Wildlife, Ranch, Hunting
  --id <id>            Stable id (default: art-<name>). Letters, numbers, - and _ only
  --label <text>       Label per size, same order as --size (e.g. --label Small --label Large)
  --style <mode>       auto (default) | silhouette | photo
                         silhouette: transparent artwork is drawn as cut steel on a dark plate
                         photo: picture is used as-is, fitted in a square
  --replace            Overwrite a design that already has this id
  --dry-run            Check everything and write the preview, but don't change the JSON

Other commands:
  --list               Show every design in the file
  --remove <id>        Delete a design and its preview image
`;

function fail(message) {
  console.error(`\nError: ${message}\n`);
  process.exit(1);
}

function slug(value) {
  return String(value)
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
}

function dollarsToCents(raw) {
  const n = Number(String(raw).replace(/[$,\s]/g, ""));
  if (!Number.isFinite(n) || n <= 0) return NaN;
  return Math.round(n * 100);
}

const round = (n) => Math.round(n * 100) / 100;

/** "24x18:95", "24w:95" or "18h:70". aspect = width / height of the artwork. */
function parseSize(spec, aspect) {
  const m = String(spec)
    .trim()
    .toLowerCase()
    .match(/^(\d+(?:\.\d+)?)\s*(?:(?:x|×)\s*(\d+(?:\.\d+)?)|(w|h))\s*(?:in)?\s*[:=@]\s*\$?\s*([\d,.]+)$/);
  if (!m) throw new Error(`can't read size "${spec}". Use 24x18:95, 24w:95 or 18h:70`);
  const first = Number(m[1]);
  let widthIn;
  let heightIn;
  if (m[2]) {
    widthIn = first;
    heightIn = Number(m[2]);
  } else if (m[3] === "w") {
    widthIn = first;
    heightIn = first / aspect;
  } else {
    heightIn = first;
    widthIn = first * aspect;
  }
  widthIn = round(widthIn);
  heightIn = round(heightIn);
  const priceCents = dollarsToCents(m[4]);
  if (!(priceCents >= MIN_DESIGN_PRICE_CENTS)) throw new Error(`price in "${spec}" must be at least $0.50`);
  if (!fitsTable(widthIn, heightIn)) {
    throw new Error(
      `${widthIn} x ${heightIn} in ("${spec}") does not fit the ${TABLE_SHORT_IN} x ${TABLE_LONG_IN} in plasma table`,
    );
  }
  return { widthIn, heightIn, priceCents };
}

async function loadData() {
  const raw = JSON.parse(await readFile(DATA, "utf8"));
  if (!Array.isArray(raw.designs)) raw.designs = [];
  return raw;
}

async function saveData(data) {
  await writeFile(DATA, JSON.stringify(data, null, 2) + "\n");
}

/** Render the artwork, cropped to its edges. Returns the buffer, its aspect, and whether it is a cut-out. */
async function renderArt(file) {
  const ext = path.extname(file).toLowerCase();
  const input = await readFile(file);
  const isVector = ext === ".svg" || ext === ".svgz";
  // High density so SVGs are rasterised sharp before shrinking.
  let img = sharp(input, isVector ? { density: 300 } : {}).rotate();
  const meta = await img.metadata();
  if (!meta.width || !meta.height) throw new Error("could not read the image size");
  // Huge vector renders get capped before trimming.
  if (Math.max(meta.width, meta.height) > 4000) img = img.resize(4000, 4000, { fit: "inside" });
  const base = await img.ensureAlpha().png().toBuffer();

  const stats = await sharp(base).stats();
  const alpha = stats.channels[3];
  const hasCutout = alpha && alpha.min < 200 && alpha.max > 50;

  let trimmed = base;
  try {
    trimmed = await sharp(base).trim({ threshold: 10 }).png().toBuffer();
  } catch {
    /* nothing to trim */
  }
  const t = await sharp(trimmed).metadata();
  return { buffer: trimmed, aspect: t.width / t.height, hasCutout, width: t.width, height: t.height };
}

async function silhouettePreview(art) {
  const inner = Math.round(PREVIEW * (1 - PAD * 2));
  const mask = await sharp(art.buffer)
    .resize(inner, inner, { fit: "inside" })
    .extractChannel(3)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = mask.info;
  const steel = await sharp({ create: { width, height, channels: 3, background: STEEL } })
    .joinChannel(mask.data, { raw: { width, height, channels: 1 } })
    .png()
    .toBuffer();
  return sharp({ create: { width: PREVIEW, height: PREVIEW, channels: 3, background: BACKDROP } })
    .composite([{ input: steel, gravity: "centre" }])
    .webp({ quality: 86 })
    .toBuffer();
}

async function photoPreview(art) {
  return sharp(art.buffer)
    .resize(PREVIEW, PREVIEW, { fit: "contain", background: PAPER })
    .flatten({ background: PAPER })
    .webp({ quality: 84 })
    .toBuffer();
}

async function list() {
  const data = await loadData();
  if (!data.designs.length) return console.log("No designs in content/sign-designs.json yet.");
  for (const d of data.designs) {
    const sizes = (d.sizes || [])
      .map((s) => `${s.label ? s.label + " " : ""}${s.widthIn}x${s.heightIn} $${(s.priceCents / 100).toFixed(2)}`)
      .join(", ");
    console.log(`${d.id}  ${d.name}${d.category ? `  [${d.category}]` : ""}  ${sizes}`);
  }
}

async function remove(id) {
  const data = await loadData();
  const found = data.designs.find((d) => d.id === id);
  if (!found) fail(`no design with id "${id}". Run --list to see them.`);
  data.designs = data.designs.filter((d) => d.id !== id);
  await saveData(data);
  if (found.image?.startsWith("/sign-designs/")) {
    const file = path.join(ROOT, "public", found.image);
    if (existsSync(file)) await unlink(file);
  }
  console.log(`Removed ${id} (${found.name}).`);
}

async function add(v) {
  if (!v.file) fail("--file is required");
  if (!v.name || !v.name.trim()) fail("--name is required");
  if (!v.size?.length) fail("at least one --size is required, e.g. --size 24w:95");
  if (v.size.length > 8) fail("at most 8 sizes per design");
  if (!existsSync(v.file)) fail(`file not found: ${v.file}`);

  const name = v.name.trim().slice(0, 80);
  const id = v.id ? v.id.trim() : `art-${slug(name)}`;
  if (!/^[a-zA-Z0-9_-]{3,40}$/.test(id)) fail(`id "${id}" must be 3-40 letters, numbers, - or _`);

  const data = await loadData();
  const existing = data.designs.findIndex((d) => d.id === id);
  if (existing >= 0 && !v.replace) fail(`"${id}" already exists. Add --replace to overwrite it, or pick another --id.`);

  const art = await renderArt(v.file);
  const style = v.style || "auto";
  if (!["auto", "silhouette", "photo"].includes(style)) fail("--style must be auto, silhouette or photo");
  const useSilhouette = style === "silhouette" || (style === "auto" && art.hasCutout);
  if (style === "silhouette" && !art.hasCutout) {
    console.warn("Warning: artwork has no transparent background, so the silhouette will be a solid block. Try --style photo.");
  }

  let sizes;
  try {
    sizes = v.size.map((spec, i) => {
      const s = parseSize(spec, art.aspect);
      const label = (v.label?.[i] || "").trim().slice(0, 60);
      // Id comes from the dimensions, not the position, so a cart saved before a
      // --replace either still points at the same size or no longer matches at all.
      const id = `in${String(s.widthIn).replace(".", "_")}x${String(s.heightIn).replace(".", "_")}`;
      return { id, label, ...s };
    });
  } catch (err) {
    fail(err.message);
  }
  const ids = new Set(sizes.map((s) => s.id));
  if (ids.size !== sizes.length) fail("two sizes have the same width and height");
  for (const s of sizes) {
    const ratio = s.widthIn / s.heightIn / art.aspect;
    if (ratio < 0.92 || ratio > 1.08) {
      console.warn(
        `Warning: ${s.widthIn}x${s.heightIn} in is a different shape from the artwork (about ${round(art.aspect)}:1). ` +
          "Use 24w or 18h sizes to keep the proportions.",
      );
    }
  }

  const preview = useSilhouette ? await silhouettePreview(art) : await photoPreview(art);
  await mkdir(IMG_DIR, { recursive: true });
  const imageFile = `${id}.webp`;
  await writeFile(path.join(IMG_DIR, imageFile), preview);

  const design = {
    id,
    name,
    ...(v.category?.trim() ? { category: v.category.trim().slice(0, 60) } : {}),
    image: `/sign-designs/${imageFile}`,
    sizes,
  };

  console.log(`\n${existing >= 0 ? "Replaced" : "Added"}: ${name} (${id})`);
  console.log(`  Preview: public/sign-designs/${imageFile} (${Math.round(preview.length / 1024)} KB, ${useSilhouette ? "cut-steel silhouette" : "photo"})`);
  console.log(`  Artwork shape: ${round(art.aspect)}:1 (${art.width}x${art.height}px after trimming)`);
  for (const s of sizes) {
    console.log(`  ${s.label ? s.label + ": " : ""}${s.widthIn} x ${s.heightIn} in  $${(s.priceCents / 100).toFixed(2)}`);
  }

  if (v["dry-run"]) {
    console.log("\nDry run: content/sign-designs.json was not changed.");
    return;
  }
  if (existing >= 0) data.designs[existing] = design;
  else data.designs.push(design);
  await saveData(data);
  console.log("\nSaved to content/sign-designs.json. Commit it with the preview image to publish.");
}

const { values } = parseArgs({
  options: {
    file: { type: "string" },
    name: { type: "string" },
    category: { type: "string" },
    id: { type: "string" },
    size: { type: "string", multiple: true },
    label: { type: "string", multiple: true },
    style: { type: "string" },
    replace: { type: "boolean" },
    "dry-run": { type: "boolean" },
    list: { type: "boolean" },
    remove: { type: "string" },
    help: { type: "boolean", short: "h" },
  },
  allowPositionals: false,
});

if (values.help) console.log(HELP);
else if (values.list) await list();
else if (values.remove) await remove(values.remove);
else await add(values);
