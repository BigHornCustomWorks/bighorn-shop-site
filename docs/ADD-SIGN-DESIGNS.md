# Adding sign designs to the website

For the Website Manager (or anyone) putting Clint's sign artwork on the Signs page
without touching the code. One command per design. Each design shows up under
"Sign designs ready for sale" on `/signs`, with an Add to cart button, and checks
out through Stripe like any other order.

## What you need

- The artwork as an **SVG or PNG** (JPG/WebP work too). Clint's cut files live in
  his Google Drive folder "Plasma file". Use the SVG, not the DXF.
- A **name** customers will read ("Bugling Elk", not "elk_final2").
- A **category** for the heading it sits under (Wildlife, Ranch, Hunting, Holiday,
  Western, Custom Names…). Reuse existing ones: `npm run add-design -- --list`.
- One or more **sizes with prices**. The plasma table cuts at most **24 × 32 in**
  (either way round); the script refuses anything bigger.
- Node 22.6+ and `npm install` run once in the repo.

## Steps

1. Start from an up-to-date `main` and make a branch:
   `git checkout main && git pull && git checkout -b designs/<short-name>`
2. Add each design:

   ```bash
   npm run add-design -- --file "path/to/Elk.svg" --name "Bugling Elk" \
     --category Wildlife --size 24w:95 --size 16w:55 --label Large --label Small
   ```

   Sizes are `WIDTHxHEIGHT:PRICE` in inches and dollars:
   - `24x18:95` exact size
   - `24w:95` 24 in wide, height worked out from the artwork's shape (preferred)
   - `18h:70` 18 in tall, width worked out from the artwork's shape

   The script crops the artwork to its edges, renders a 1200 px square preview to
   `public/sign-designs/<id>.webp`, and adds the design to
   `content/sign-designs.json`. Use `--dry-run` first if you're unsure.
3. **Look at the preview image** before committing. Transparent artwork (most
   SVG cut files) is drawn as light cut steel on the dark plate the site uses.
   A photo or artwork with a solid background is fitted as-is (`--style photo`).
   If a cut file comes out as a solid block, its background isn't transparent:
   use `--style photo` or clean the SVG.
4. Run `npm test`. It checks the JSON, that every preview image exists, and that
   every size fits the table.
5. Commit both `content/sign-designs.json` and the new `public/sign-designs/*.webp`
   files, push the branch, and open a pull request listing the designs and prices.
6. **Clint approves the PR** ("merge it"). After it merges, the next deploy of
   `main` puts the designs on the site. Never merge or deploy without his OK.

## Changing or removing a design

- Change name, sizes, prices or picture: run the same command with the same
  `--id` (shown by `--list`) and `--replace`.
- Remove: `npm run add-design -- --remove art-bugling-elk` (deletes the preview too).
- You can also edit `content/sign-designs.json` by hand for small text or price fixes.

## Rules

- **Prices are Clint's call.** The site's custom-sign estimator rate is a guide
  only; until Clint confirms a price list, put the proposed prices in the PR for
  him to check. Minimum price is $0.50; a size with no price is not listed.
- **Don't list franchise, trademarked or political designs** (movie, comic,
  sports, brand logos, candidates) unless Clint confirms in writing that he has
  the rights to sell that specific design.
- Keep ids stable once a design is live: carts and order history refer to them.
  Size ids come from the dimensions, so changing a size's price keeps carts
  working, while changing its dimensions makes old cart lines unavailable
  (the customer is asked to re-add) instead of checking out the wrong sign.
- Designs added in Master Control (Signs tab) still work and appear first. If a
  Master Control design has the same id as a file design, Master Control wins.
- Up to 400 designs in the file, 8 sizes each.
