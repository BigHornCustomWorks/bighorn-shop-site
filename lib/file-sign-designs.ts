/**
 * Sign designs kept in the repo (content/sign-designs.json + public/sign-designs/).
 * Added with `npm run add-design`, so new artwork reaches the Signs page with a
 * normal commit instead of a Master Control session. Merged after the designs
 * saved in Master Control; checkout prices them the same way.
 */
import file from "../content/sign-designs.json";
import { MAX_FILE_DESIGNS, mergeSignDesigns, normalizeSignDesigns } from "./sign-designs";
import type { ShopStore, SignDesign } from "./types";

const FILE_DESIGNS: SignDesign[] = normalizeSignDesigns(
  (file as { designs?: unknown }).designs,
  MAX_FILE_DESIGNS,
);

/** Every ready-to-cut design: Master Control first, then the repo file. */
export function allSignDesigns(store: ShopStore): SignDesign[] {
  return mergeSignDesigns(store.metalSigns.designs, FILE_DESIGNS);
}
