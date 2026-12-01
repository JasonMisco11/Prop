# 17 · Garment 3D: spin and recolor Nastel Trends clothing

Status: approved

<!-- review → approved → done, or dropped. Only the user approves. -->

**Request:** "plan" (after: "also the 3d is not working?" → "Hide now, plan 17 later"). Answers in the question panel: zones **Main, Trim, Details**; **pilot 2, then the rest**; **the pipeline drops mannequin parts**; design-code prefix **NT-**.

## Goal

Every Nastel Trends garment can be spun in 3D on its product page in the color the shopper picked. In 3D, Customize recolors three parts of the garment: **Main** (the body fabric), **Trim** (collar, cuffs, straps, hems, lapels) and **Details** (buttons, belt, sash, bow), from a clothing palette. Signed-in shoppers save designs to their account, and a customized piece goes into the bag with an `NT-` design code. It's the sneaker 3D from plans 10–12, with garment zones, garment colors and mannequins removed. The 3D buttons reappear on a product as soon as it has a model; until then it stays photos-only (already shipped: `ProductGallery` hides 3D controls when there's no model).

## Out of scope

- Splitting a part Tripo merged, for example buttons fused into the shirt front. That product gets fewer recolorable zones (see Risks).
- Patterns, prints or fabric textures. Recoloring is solid colors only.
- Fit, sizing or try-on views. Plan 14's 3D-first experiment isn't touched.
- Making models: you make them in Tripo Studio (the web app); there's no Tripo API or key.
- Sharing designs between members, and designs on wishlists.

## Decisions

- **Zones are `main`, `trim`, `detail` (user).** Labels: Main, Trim, Details. They cover dresses, shirts and suits alike. They replace `upper`/`sole`/`laces`/`accent` everywhere: the pipeline, `ProductModels` rows, `SavedDesigns` payloads, design codes and the UI. Both collections hold **0 items** (checked 2026-12-01), so the schema change breaks no content. Each part maps to one zone; a zone can have several parts or none.
- **A fourth spec zone, `remove` (user: the pipeline drops mannequins).** Parts mapped to `remove` (mannequin torso, neck, stand) are deleted by `optimize` before simplifying, so the triangle budget goes to the garment. They never reach the web file, the row or the UI.
- **Pilot 2, then the other 10 (user).** The pilot is **Atelier Slip Dress** (Champagne; satin, straps for Trim) and **Oxford Shirt** (White; collar and cuffs for Trim, buttons for Details). It covers a dress and a shirt, a light fabric and, through the Black preset, a dark one. I stop after the pilot and show you parts and presets before the rest.
- **Design codes become `NT-` plus 3 characters (user),** one per zone in `main, trim, detail` order, for example `NT-5S-`. Same alphabet: `0-F` palette index, `S` stock color, `-` the model has no such zone. Safe because no design codes are stored (no orders, no saved designs). AGENTS.md's "`KIX-` prefix stays" line is updated at close-out.
- **A clothing palette replaces the sneaker one (default).** 16 colors, still append-only after this plan: White, Ivory, Sand, Champagne, Blush, Terracotta, Wine, Sunflower, Sage, Olive, Emerald, Sky Blue, Navy, Lilac, Charcoal, Black. Hexes start from the garments' own colorways and are tuned by eye in the 3D view (step 6). It's safe to replace because no code references the old indices yet.
- **Raw models live per product: `models/raw/<slug>/<color>.glb` (default).** Garments share color names (both Oxford shirts are White / Light Blue; the jacket and trousers are Charcoal / Navy), so the flat `models/raw/<color>.glb` lookup would collide. `findRaw` looks in the product's folder only.
- **Reference photos (default).** A new `npm run models -- photo <slug>` saves the made color's main Wix photo to git-ignored `3d/<slug>/<color>.jpg` for you to upload to Tripo. **Made colors:** the lighter colorway of each product (Champagne, White, Terracotta, Sage, Chambray Blue, Emerald, Petal Pink, Sunflower, White, Sand, Charcoal, Charcoal). Light fabric shows folds better after neutral shading. You can pick another at the pilot.
- **Viewer faces the garment front-on (default).** `rotateY` in each spec turns the model so its front faces +Z. The viewer's existing camera direction (`(0, 0.15, 1)`) then shows the front, a little from above. `ShoeViewer.tsx` is renamed `GarmentViewer.tsx` (and its inner `Shoe` → `Garment`); comments and copy lose "shoe".
- **The 12 sneaker specs in `models/specs/` are deleted (default).** They describe products that no longer exist on this site; git history keeps them. Their raw and web files were never committed.
- **Everything else stays as plans 10–12 built it:**
  - Neutral shading, the size ladder and the 5 MB cap.
  - Wix Media upload, and `ProductModels` with `_id` = product ID.
  - `useGLTF(url, false)` and `RoomEnvironment`.
  - The lazy load behind `import.meta.env.SSR`, and the photo fallback without WebGL.
  - `SavedDesigns` permissions, the Customize panel's layout and the analytics events (none of them name zones).

## Context

- AGENTS.md: "Who owns what" for 3D models, other data and analytics; the Rules; "Building from designs" (no new design, so the Customize panel keeps plan 12's look).
- Plans 10 (`10-product-3d-models.md`, its Result and lessons), 11 (viewer) and 12 (Customize and saved designs). Plan 13's design codes; plan 15 (Nastel Trends catalog).
- Code read:
  - `scripts/models/models.mjs`: `ZONES`, `findRaw`, `shrink`, `specProblems`, `starterSpec` and `publish`.
  - `scripts/models/viewer.html`.
  - `src/wix/models/presets.ts`, `palette.ts`, `design-code.ts`, `designs.ts` and `product-models.ts`.
  - `src/components/storefront/ShoeViewer.tsx`, `CustomizePanel.tsx` (`ZONE_LABELS`) and `ProductView.tsx`.
  - `src/components/ui/ProductGallery.tsx` and `src/pages/account.astro` (`zoneLabel`).
  - `src/hooks/storefront/useDesign.ts`.
- Live data (2026-12-01): `ProductModels` has 0 items, `SavedDesigns` 0 items, and no orders exist. Colorways per product are from `.seed/store-plan.json` (listed under Decisions → made colors).
- Tripo: segmentation splits a model into parts exportable as one multi-part GLB ([Tripo: split into parts](https://www.tripo3d.ai/blog/auto-split-model-into-parts), [Scenario: Tripo Segmentation v2](https://help.scenario.com/articles/9861107995-tripo-segmentation-the-essentials)). Nothing found says how well it separates clothing details; the pilot finds out.

## Approach

**Pipeline** (`scripts/models/models.mjs`, local only, never on the server):

1. `photo <slug>` saves the made color's main Wix photo to `3d/<slug>/<color>.jpg`. You make the model in Tripo Studio from it, with part segmentation on, and save the GLB as `models/raw/<slug>/<color-kebab>.glb`.
2. `optimize <slug>`:
   - Reads the raw file.
   - If a spec exists, disposes every node whose spec zone is `remove` (with its mesh) and runs `prune()`, before taking the part signature.
   - Welds, simplifies to the ladder, neutral-shades, orients by `rotateY` and compresses, then writes `models/web/<slug>.glb`.
   - With no spec, it writes a starter spec: every part `main`, the made color from texture averages, other colors from Wix's color codes.
3. I map parts in the dev viewer: each part highlighted, then `main`/`trim`/`detail`/`remove`. I set `rotateY`, re-run `optimize`, and write presets: one per color choice, hexes from the Wix photo of each color.
4. `publish <slug> [--dry-run]`:
   - Validates the spec against the web file. Every remaining node needs a zone in `main|trim|detail`. `remove` parts must be absent from the web file. Presets list exactly the zones present.
   - Then uploads to Wix Media and saves the `ProductModels` row. Row fields are unchanged, except that zone values are the new names and `remove` parts are filtered out of `parts`.

**Storefront:**
- `ZONES = ['main', 'trim', 'detail']` in `presets.ts` drives:
  - `product-models.ts` parsing, so rows with unknown zones are rejected.
  - `designs.ts` validation and `design-code.ts`: `NT-`, 3 characters, regexes `^NT-[0-9A-FS-]{3}$` and the in-text match.
  - The Customize chips (`ZONE_LABELS`: Main, Trim, Details) and the account page's labels.
- `GarmentViewer` replaces `ShoeViewer`, with no behavior change. `ProductGallery` already shows 3D only when a row exists.

**Ownership** is unchanged: models in Wix Media and the `ProductModels` CMS site collection; designs in `SavedDesigns`, member-owned; the cart and design code through Wix eCom via the kit.

**Nothing new:** no new tokens, events, secrets, dependencies or services.

## Steps

- [x] 1. **Pipeline zones and layout:**
  - `ZONES` plus `remove`; per-product raw folders in `findRaw`.
  - **`optimize` prunes on the source document first:** dispose each `remove` node and its mesh, then run glTF Transform `prune()` so orphaned meshes, materials and textures go too. Only then take `expected = partSignature(...)`, `partColors` and the per-part arrays from the pruned document. Today `models.mjs:314–335` compares counts and indexes by position against the raw file, which would fail ("parts changed while optimizing") or point at the wrong parts.
  - `optimize` checks that the written file has no `remove` node names and no meshes outside the kept parts.
  - `specProblems` builds the preset-zone set (`models.mjs:268`) from non-`remove` parts only, allows `remove` parts to be absent from the web file, rejects a `remove` part still present, and rejects `remove` as a preset key.
  - **`publish` saves `parts: spec.parts.filter((p) => p.zone !== 'remove')`** (`models.mjs:488` saves them unfiltered today). Otherwise `product-models.ts:12,22` rejects the whole row and the product shows no 3D.
  - The starter spec uses `main`; viewer labels; delete the 12 sneaker specs.
  - (check: `node --check`; forced failures on a hand-made spec: zone `upper` rejected, a `remove` part present in the web file rejected, missing preset rejected; a dry-run row's `parts` holds no `remove` entries; the output is shown.)
- [x] 2. **`photo <slug> [color]` command** (check: `3d/nastel-atelier-slip-dress/champagne.png` and `3d/nastel-oxford-shirt/white.png` exist (the Wix originals are PNG) and match the Wix photos).
- [x] 3. **App zones:** `presets.ts`, `product-models.ts`, `designs.ts`, `design-code.ts` (`NT-`, 3 characters), `CustomizePanel` labels, `account.astro` labels, `useDesign` (if it names zones) (check: `npm run check` 0 errors; a throwaway round trip of `encodeDesignCode`/`decodeDesignCode` for `NT-5S-`, `NT-SSS` and a bad code, run with `npx jiti <script>`, because plain `node` can't load the extensionless TS imports in `design-code.ts`; output shown).
- [x] 4. **Clothing palette** in `palette.ts` (16 named colors, starting hexes) (check: `npm run check`).
- [x] 5. **Rename `ShoeViewer` → `GarmentViewer`**, update imports, comments and copy (check: `npm run check`; `npm run build` Complete; `rg -i "shoe" src` returns only plan-history comments, or none).
- [ ] 6. **Pilot. You:** make the two models in Tripo Studio and save them as `models/raw/nastel-atelier-slip-dress/champagne.glb` and `models/raw/nastel-oxford-shirt/white.glb`. **Me:**
  - `optimize`, map parts (including `remove` for the mannequin), set `rotateY` and re-optimize.
  - Write presets for both colors of each product and tune palette hexes by eye.
  - **Stop and show you:** viewer screenshots of each part highlighted, each preset beside its Wix photo, the zone maps and the file sizes. Wait for your OK.
  - (check: both web files under 5 MB with no mannequin parts left; screenshots shown.)
- [ ] 7. **Publish the pilot** and check the storefront:
  - On `/products/nastel-atelier-slip-dress` and `/products/nastel-oxford-shirt` at 1440px and 390px: the 3D pill and tile, spin, color switch, Customize chips Main/Trim/Details, recolor and Reset.
  - Save a design and see it on `/account`. This needs you signed in on localhost:4321.
  - Add a custom piece to the bag; the cart line shows an `NT-` code and `?code=` reopens it.
  - (check: the `ProductModels` rows read back; screenshots; a `SavedDesigns` row with `main`/`trim`/`detail` keys; the cart line's code.)
- [ ] 8. **The other 10.** You make the models; I run steps 6–7 per product without stopping, unless a model is missing a zone, then show a contact sheet of all 12 (check: 12 `ProductModels` rows, every file under 5 MB, every visible color choice has a preset; missing zones listed).
- [ ] 9. **Close-out:** Result, `Status: done`, index, AGENTS.md edits proposed (zones, `NT-` prefix, raw layout, `GarmentViewer`, `photo`), with your OK before saving.

## Files

- Create:
  - `src/components/storefront/GarmentViewer.tsx` (from `ShoeViewer.tsx`).
  - `models/specs/<slug>.json` for each garment.
  - Git-ignored: `3d/<slug>/<color>.jpg`, `models/raw/<slug>/<color>.glb` and `models/web/<slug>.glb`.
- Change:
  - Pipeline: `scripts/models/models.mjs`, `scripts/models/viewer.html`.
  - Model data layer: `src/wix/models/presets.ts`, `palette.ts`, `design-code.ts`, `designs.ts` and `product-models.ts`.
  - UI: `src/components/storefront/CustomizePanel.tsx`, `ProductView.tsx` (import, copy), `src/components/ui/ProductGallery.tsx` (import), `src/pages/account.astro` and `src/hooks/storefront/useDesign.ts` (if needed).
  - Docs: `AGENTS.md` (close-out, with OK) and `prompts/README.md`.
- Delete: `models/specs/kix-*.json` (12 files).

## Acceptance criteria

- WHEN a garment has a `ProductModels` row THE PRODUCT PAGE SHALL show the 3D pill and 3D View tile, and pressing either SHALL show the garment front-on in the selected color.
- WHEN a garment has no row THE PRODUCT PAGE SHALL show photos only, with no 3D controls.
- WHEN the shopper opens Customize THE PANEL SHALL offer a chip for each of Main, Trim and Details that the model has, and only those.
- WHEN a spec maps a part to `remove` THE WEB MODEL SHALL NOT contain that part.
- WHEN a spec uses a zone outside `main|trim|detail|remove`, misses a color choice, has an invalid hex, or lists a `remove` part in the web file THE SCRIPT SHALL stop before uploading and say what's wrong.
- WHEN a customized garment is added to the bag THE CART LINE SHALL carry a code matching `NT-[0-9A-FS-]{3}`, and opening that code SHALL show the same colors.
- WHEN a model fails to load or WebGL is missing THE GALLERY SHALL fall back to photos, as in plan 11.
- Every web model SHALL be under 5 MB and load only on a 3D press.

## Verification

- `npm run check` and `npm run build`, output shown.
- Forced pipeline failures (step 1) and the design-code round trip (step 3), output shown.
- The script's size and part report for each model: raw MB → web MB, triangles, parts kept, parts removed, zones.
- Wix: `ProductModels` rows read back (count, zones, presets), and one `SavedDesigns` row with the new zone keys.
- Pages at 1440px and 390px for both pilot products: photos, 3D, Customize open, a recolor, the cart line with its code. Screenshots in the report, compared with the plan 11/12 behavior (no new design exists).
- The contact sheet of all 12 at the end.

## Risks and open questions

- **Tripo may not split clothing details.** Buttons, collars or straps may fuse into the main fabric. That product then offers only Main (or Main + Trim); step 6/8 lists it, and fixing it means remaking the model in Tripo with different segmentation settings.
- **The mannequin may fuse with the garment.** Then `remove` can't drop it. Fallbacks: delete it in Tripo Studio before export, or keep it (it renders, unrecolored). Decided per product at the pilot.
- **Ghost-mannequin photos may give hollow or odd backs.** Tripo invents the unseen back; satin and pleats may look rough. Judged at the pilot.
- **Tripo credits:** each model uses your Tripo Studio credits (about 12 models, plus retries). No Wix AI credits are spent.
- **Model size:** long gowns and pleats may need the ladder's lower steps (60k triangles, 512 textures); the 5 MB cap still holds.
- **Saving designs needs a signed-in member.** Email sign-up is blocked by reCAPTCHA, so step 7's save check needs you signed in (Google sign-in or an existing account) on localhost:4321.
- **Checkout payment** is still blocked on the Wix plan or the Paystack connection. The cart-line code check (step 7) doesn't need payment.
- Untested on real phones and Safari, as in plans 11 and 12.

## Result

Filled at close-out.
