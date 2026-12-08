import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  designsForSale,
  fitsTable,
  groupDesigns,
  mergeSignDesigns,
  normalizeSignDesigns,
} from "../lib/sign-designs.ts";

test("the plasma table takes 24 x 32 either way round, nothing bigger", () => {
  assert.equal(fitsTable(24, 32), true);
  assert.equal(fitsTable(32, 24), true);
  assert.equal(fitsTable(24, 14.06), true);
  assert.equal(fitsTable(25, 30), false);
  assert.equal(fitsTable(20, 33), false);
  assert.equal(fitsTable(0, 10), false);
});

test("a saved Master Control design wins over a file design with the same id", () => {
  const saved = normalizeSignDesigns([
    { id: "art-elk", name: "Elk (edited)", image: "/a.webp", sizes: [{ id: "s", widthIn: 10, heightIn: 10, priceCents: 5000 }] },
  ]);
  const files = normalizeSignDesigns([
    { id: "art-elk", name: "Elk", image: "/b.webp", sizes: [{ id: "s", widthIn: 10, heightIn: 10, priceCents: 100 }] },
    { id: "art-moose", name: "Moose", image: "/c.webp", sizes: [{ id: "s", widthIn: 10, heightIn: 10, priceCents: 4000 }] },
  ]);
  const all = mergeSignDesigns(saved, files);
  assert.deepEqual(all.map((d) => d.id), ["art-elk", "art-moose"]);
  assert.equal(all[0].name, "Elk (edited)");
  assert.equal(all[0].sizes[0].priceCents, 5000);
});

test("categories survive cleaning and group in first-seen order, blanks last", () => {
  const designs = normalizeSignDesigns(
    [
      { id: "a", name: "A", category: "Ranch", image: "/a.webp", sizes: [{ id: "s", widthIn: 1, heightIn: 1, priceCents: 900 }] },
      { id: "b", name: "B", image: "/b.webp", sizes: [{ id: "s", widthIn: 1, heightIn: 1, priceCents: 900 }] },
      { id: "c", name: "C", category: "<b>Wildlife</b>", image: "/c.webp", sizes: [{ id: "s", widthIn: 1, heightIn: 1, priceCents: 900 }] },
      { id: "d", name: "D", category: "Ranch", image: "/d.webp", sizes: [{ id: "s", widthIn: 1, heightIn: 1, priceCents: 900 }] },
    ],
    400,
  );
  assert.equal(designs[2].category, "Wildlife");
  assert.equal("category" in designs[1], false);
  const groups = groupDesigns(designs);
  assert.deepEqual(groups.map((g) => g.category), ["Ranch", "Wildlife", ""]);
  assert.deepEqual(groups[0].designs.map((d) => d.id), ["a", "d"]);
});

test("the file cap is larger than the Master Control cap", () => {
  const many = Array.from({ length: 60 }, (_, i) => ({
    id: `art-${i}`,
    name: `Design ${i}`,
    image: `/sign-designs/art-${i}.webp`,
    sizes: [{ id: "s", widthIn: 12, heightIn: 12, priceCents: 3000 }],
  }));
  assert.equal(normalizeSignDesigns(many).length, 40);
  assert.equal(normalizeSignDesigns(many, 400).length, 60);
});

test("content/sign-designs.json is valid and every listed design has its preview image", () => {
  const file = JSON.parse(readFileSync(new URL("../content/sign-designs.json", import.meta.url), "utf8"));
  assert.ok(Array.isArray(file.designs));
  const designs = normalizeSignDesigns(file.designs, 400);
  assert.equal(designs.length, file.designs.length, "a design was dropped while cleaning; check its name and image");
  const ids = new Set();
  for (const design of designs) {
    assert.ok(!ids.has(design.id), `duplicate id ${design.id}`);
    ids.add(design.id);
    if (design.image.startsWith("/")) {
      readFileSync(new URL(`../public${design.image}`, import.meta.url));
    }
    for (const size of design.sizes) {
      assert.ok(fitsTable(size.widthIn, size.heightIn), `${design.id} ${size.widthIn}x${size.heightIn} is too big for the table`);
    }
  }
  assert.equal(designsForSale(designs).length, designs.length, "every file design should have a name, image and price");
});
