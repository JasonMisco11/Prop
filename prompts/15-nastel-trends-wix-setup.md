# 15 · Nastel Trends on Wix: new site, apps, clothing catalog and CMS collections

Status: done

<!-- review → approved → done, or dropped. Only the user approves. -->

**Request:** "We make it from a shoe ecom to a dresses ecom, since we have mens, women, kids." Then: "it's a new wix account I just created so.. we now doing the wix aspect", "yes write the plan". Answers in the question panel: clothing for all three (dresses lead Women and Kids, Men gets shirts and suits); keep 3D with recolorable garment zones; brand **Nastel Trends**; keep the site the CLI linked (the user renamed it Nastel Trends).

## Goal

When this is done, the code runs against the user's own Wix site (Nastel Trends) instead of the previous owner's. The site has Wix Stores, eCommerce and the Members Area installed. It sells 12 placeholder Nastel Trends garments in USD (dresses, shirts and suits for Women, Men and Kids), each in 2 colorways with an AI photo per colorway, sizes as variants, unique Features and Materials sections, and the optional "Design code" field. The category tree feeds the header, the explore sidebar and the home sections. The `ProductModels` and `SavedDesigns` CMS collections exist, so the product page and `/account` work (photos only until garment models exist). Members can sign in on `localhost:4321`. Home, `/shop`, `/category/*`, `/products/*`, `/cart` and `/account` render live data with no errors.

## Out of scope

- **The rebrand of the storefront itself:** the wordmark, palette, type, slides and sneaker copy ("sneakers", "pair", "Shop by Sport"…). The wordmark still says KIX and the hero slides still show sneakers after this plan. That's plan 16, which needs either new design images or an approved visual direction. Product data uses the Nastel Trends name from the start, because product names live in Wix and are costly to change later.
- **3D for garments:** the zone keys (`upper/sole/laces/accent` → garment zones), the `KIX-` design-code prefix, the Tripo models, the optimize/publish run. That's plan 17, after the user makes the models in Tripo Studio. Until then every product has no `ProductModels` row, so the 3D pill and Customize stay hidden (the existing no-model path).
- **Plan 13's remaining steps:** manual payments, the thank-you and orders checks, the order-paid event, the test coupon (`KIXTEST` lived on the old site and must be recreated), and the release. Plan 13 resumes after this one. Its Design code field is folded into this seed. Note for plan 13: the order-paid event extension (`order-paid.extension.ts`) was registered under the old app, so the first release on app `77fbffd0-…` needs `--version-type major` (AGENTS.md rule), and the live and preview origins only exist after that release.
- **PostHog:** the new `.env.local` has no `PUBLIC_POSTHOG_*` values, so analytics is off (both are optional by design). Connecting a PostHog project is its own step.
- **Release:** local verification on `localhost:4321` only.
- **Deleting anything.** Wix's sample products (added by the Stores install) and the user's empty signup site stay. The owner can remove them in the dashboard.

## Decisions

- **Site (user): the site `headless link` created** (`siteId fa0afc27-0219-4b1e-8d25-15bc6bc168c4`, OAuth app `77fbffd0-a526-4202-97de-298e20f63089`), renamed Nastel Trends by the user. It already has the OAuth app, hosting and `.env.local`. The old site (`86f0930e-…`) isn't reachable from this account, and none of its data (12 sneakers, categories, coupon, CMS rows) carries over.
- **Windows build fix (done while planning, committed in step 1):** `scripts/patch-wix-adapter.mjs` runs on `postinstall` and fixes `@wix/astro-wix-hosting-adapter` 3.0.4/3.0.5 passing an absolute `C:\…` wrangler path that breaks `wix build` on Windows. No new dependency.
- **Catalog (user): clothing for Men, Women and Kids,** with dresses leading Women and Kids. 12 products, the same count and shape as the sneaker catalog, so the home sections (3 New Arrivals, 4 Popular) and the explore grid fill the same way.
- **Category parent: `styles` replaces `sports`.** The code finds the parent by the literal slug `'sports'` in 5 places (`index.astro`, `shop.astro`, `category/[slug].astro`, `product-page.ts`, and `explore.ts` through its callers). One exported constant `STYLE_PARENT_SLUG = 'styles'` in `src/components/storefront/explore.ts` replaces the literals. Variable and function names (`sportsId`, `sneakerNav`) and the visible labels stay for plan 16, to keep this diff small.
- **Category children: Dresses, Shirts, Suits** (3, where sneakers had 5 sports). Three real styles fit 12 products. The home "Shop by Category" grid shows 3 tiles instead of 5. Plan 16 judges that layout against the new design.
- **Currency: USD.** The user named none. The old store and every design price in `$`. The owner can change it before real products go in.
- **Stock: untracked (`"inStock": true`).** AGENTS.md forbids invented stock levels.
- **Photos: Wix AI, one per colorway, ghost-mannequin studio shots.** 24 images at up to 1 Wix AI credit each (~24 credits, charged to the user's Wix account; the seed tries a cheaper model first). **Approving this plan approves that spend.** A brand-new account may not hold 24 credits. If the seed reports image failures for credits, I stop and ask (top up, fewer images, or the user's own photos via `imageUrl`). Category images reuse a product's first colorway photo, so they cost nothing extra.
- **Design code field in the seed.** Every product gets `{ "name": "Design code", "type": "text", "maxChars": 20, "mandatory": false }`. That's the seed's free-text modifier (`buildModifiers` defaults `mandatory` to true, so the `false` is required). Plan 13 added the same field afterwards with `.seed/design-code.mjs`. `ProductView.tsx` finds the field by its title `Design code` and sends whatever key Wix generated (`catalog-core.ts` maps it), so step 6 checks the title and `mandatory: false`, not the key.
- **Info sections: the seed sends only "Care"; a script adds unique Features and Materials.** The kit's seed derives `uniqueName` from the title, so every product would share the first product's "Features" and "Materials" (plan 09's finding). The seed plan therefore carries only the shared "Care". Then `.seed/info-sections.mjs` (plan 09's procedure, recreated from this plan) creates `<slug>-features` and `<slug>-materials` with Get Or Create Info Section, and Update Product sets the full array. No orphaned sections are left. "Care" is shared on purpose, with one neutral line: "Follow the care label inside the garment." We don't invent wash instructions.
- **Materials lines are placeholders,** like the products themselves ("viscose crepe", "wool blend"). The owner or plan 16 replaces them with real fabric facts before anything sells.
- **Seed inputs stay out of git** (`.seed/` is already ignored). This plan holds everything needed to recreate them.
- **CMS collections: created by the existing commands.** `npm run models -- setup` creates `ProductModels` and `npm run models -- setup-designs` creates `SavedDesigns`. Schemas and permissions are as plans 10 and 12 set them, and both are idempotent. The schemas don't name zones (`parts` and `presets` are ARRAY fields), so plan 17's zone change needs no schema change.
- **Members: the kit's members seed** installs the Members Area app (needed for `fetchCurrentMember()`). Signup security (reCAPTCHA) on a new site is unknown: step 9 tests email signup, and if it's blocked it goes to You need to, like plan 05.
- **Login redirects: localhost only for now.** Step 3 reads the OAuth app's allowed redirect URIs and domains with the docs-confirmed API, and adds `/api/auth/callback` and `/api/auth/logout-callback` for `http://localhost:4321` if they're missing. Approving the plan approves only those additions. The site has no release or preview yet, so the live and preview origins are checked at plan 13's release.
- **Home slides point at garments.** Six slides get their photo and link from a Stores product by slug (`product()` in `mock.ts`; `index.astro` resolves the image). They're re-pointed at six garments, and each title becomes that product's name in capitals: hero Court 1 Retro → Riviera Wrap Dress, Strap High LX → Soirée Pleated Gown, Summit High → Oxford Shirt; collection Nightshift High → Atelier Slip Dress, Meridian Premium → Tailored Suit Jacket, Orbit High → Little Bloom Party Dress. The "design" slide's `/customize` (no such page) becomes `/shop`. Eyebrows, bodies and the two local photos change in plan 16.
- **Commits on `main`,** one per step that changes the repo, as in plans 07–14.
- **Plan review:** a general-purpose subagent reviewed this plan. It confirmed that the seed JSON passes `validateProducts`, that one hex per color name holds, that the 5 `'sports'` lookups are all listed, that zero `ProductModels` rows give a photos-only page, and that an empty `SavedDesigns` is handled. Its fixes are applied:
  - **blocker:** `models.mjs` can't run the Wix CLI on Windows. The fix is in step 9.
  - the Design code check is by title, not key
  - the slides keep product photos by moving to garment slugs instead of losing them
  - `/customize` doesn't exist, so it links to `/shop`
  - a rejected photo stays in the gallery after a regenerate
  - redirects for localhost only, until a release exists
  - the order-paid extension needs a major release (plan 13)
  - the seed sends only Care, so no sections are orphaned
  - step 1's `git add`
  - a runnable validate command
  - the `index.astro` comment
  - Materials marked as placeholders

## Context

- Skills read: `wix-headless-kit` (SKILL.md, `install/context.mjs`, `install/attach.mjs` header), `wix-headless-templates` `storefront/seed/SEED.md` and `read-site.mjs`, `members/seed/SEED.md`. Wix CLI `agents/instructions.md` (`headless link`, `init`).
- Site facts (read while planning): `context.mjs` shows shape `wix-project`, publisher `cli`, deploy and content site both `fa0afc27-…`, `.env.local` present, S3 reachable. `read-site.mjs` shows storefront **not installed** and members **not installed**.
- Earlier plans this repeats on the new site: 05 (members install, redirect URIs), 07 (seed, category-tree script, photo inspection), 09 (info-sections fix), 10 (`ProductModels` setup), 12 (`SavedDesigns` setup), 13 (Design code field).
- Code read: `src/wix/config.ts` (members client id now `77fbffd0-…`), `src/data/mock.ts` (slides, `navCategories` men/women/kids), the `'sports'` lookups listed under Decisions, `src/wix/models/design-code.ts` (`DESIGN_CODE_FIELD`), `src/components/storefront/product-page.ts` (info sections by title).
- Tooling: Node 26.13.1 at `C:/Program Files/nodejs` (in the Bash tool: `export PATH="/c/Program Files/nodejs:$PATH"`). `npm run check` passes (0 errors) and `npm run build` completes with the patch.
- `<SKILL_ROOT>` = `node_modules/@wix/agent-skills/skills/wix-headless-kit`; `<templates>` = `node_modules/@wix/agent-skills/skills/wix-headless-templates`.

## Approach

### The 12 garments (placeholder catalog for approval)

Prices in USD. Every product has `"inStock": true`, a Color option (`type: "color"`, 2 choices with `colorCode`, `imagePrompt` and `altText`), a Size option and the Design code modifier. "Was" becomes `compareAtPrice`. A color name maps to one hex across the catalog.

| # | Name | Price | Was | Ribbon | Style | Gender | Curated | Colorways (hex) | Sizes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Nastel Riviera Wrap Dress | 128 | | New | Dresses | Women | New Arrivals | Terracotta `#C0603F`; Ink Navy `#1E2A44` | Women's |
| 2 | Nastel Solstice Midi Dress | 145 | | | Dresses | Women | Popular | Sage `#9DB19A`; Blush `#E8B4B0` | Women's |
| 3 | Nastel Atelier Slip Dress | 159 | 189 | Sale | Dresses | Women | Popular | Champagne `#E6D3B3`; Black `#161616` | Women's |
| 4 | Nastel Meadow Shirt Dress | 98 | | | Dresses | Women | | Chambray Blue `#8FA9C8`; Ivory `#F3EDE1` | Women's |
| 5 | Nastel Soirée Pleated Gown | 210 | | New | Dresses | Women | New Arrivals | Emerald `#1F5E4A`; Wine `#6B1F33` | Women's |
| 6 | Nastel Little Bloom Party Dress | 64 | | New | Dresses | Kids | New Arrivals | Petal Pink `#F2B5C4`; Lilac `#C9BBE8` | Kids' |
| 7 | Nastel Twirl Tiered Dress | 54 | 64 | Sale | Dresses | Kids | | Sunflower `#F2C14E`; Sky Blue `#8EC5E8` | Kids' |
| 8 | Nastel Mini Oxford Shirt | 39 | | | Shirts | Kids | | White `#F4F4F1`; Light Blue `#BFD4EA` | Kids' |
| 9 | Nastel Oxford Shirt | 79 | | | Shirts | Men | Popular | White `#F4F4F1`; Light Blue `#BFD4EA` | Men's |
| 10 | Nastel Linen Camp Shirt | 69 | 85 | Sale | Shirts | Men | | Sand `#D8C7A6`; Olive `#6B6B3A` | Men's |
| 11 | Nastel Tailored Suit Jacket | 249 | | | Suits | Men | Popular | Charcoal `#3A3D42`; Navy `#1F2A44` | Jacket |
| 12 | Nastel Tailored Suit Trousers | 119 | | | Suits | Men | | Charcoal `#3A3D42`; Navy `#1F2A44` | Waist |

Curated: New Arrivals = #1, #5, #6 (home shows 3). Popular = #2, #3, #9, #11 (home shows 4). Categories by gender: Women = #1–5, Kids = #6–8, Men = #9–12. Styles: Dresses = #1–7, Shirts = #8–10, Suits = #11–12. Category images (each style's first colorway photo): Dresses ← #1, Shirts ← #9, Suits ← #11.

**Size choices.** Women's `XS, S, M, L, XL`. Men's `S, M, L, XL, XXL`. Kids' `2Y, 4Y, 6Y, 8Y, 10Y, 12Y`. Jacket `36R, 38R, 40R, 42R, 44R, 46R`. Waist `28, 30, 32, 34, 36, 38`. All use one option named "Size", so the explore Size filter mixes systems, and the gender and style categories scope that in practice.

**Copy** (`description` is the two `<p>` paragraphs, `Features` is one `<p>` per line, and `Materials` is one `<p>`):

1. **Riviera Wrap Dress.** "One tie, endless ways to wear it. A true wrap that cinches the waist and flows to the knee." / "Fluttered sleeves catch the breeze from brunch to sunset." Features: True wrap with waist tie · Flutter sleeves · V-neckline · Knee-length flowing skirt. Materials: Shell: viscose crepe. Lining: none.
2. **Solstice Midi Dress.** "Long light, easy days. A smocked bodice and a tiered midi skirt that moves with every step." / "Adjustable straps set the fit just right." Features: Smocked stretch bodice · Adjustable shoulder straps · Tiered midi skirt · Side pockets. Materials: Shell: cotton poplin. Lining: cotton.
3. **Atelier Slip Dress.** "Pure line, pure ease. A bias-cut slip that skims and drapes." / "Wear it alone after dark or layered over a tee by day." Features: Bias cut · Cowl neckline · Adjustable spaghetti straps · Midi length. Materials: Shell: satin-finish polyester.
4. **Meadow Shirt Dress.** "The shirt you love, now a dress. Button through, belt it, go." / "A relaxed cut and roll-up sleeves keep it easy all day." Features: Full button front · Self-tie belt · Roll-up sleeves with tabs · Chest pocket. Materials: Shell: cotton chambray.
5. **Soirée Pleated Gown.** "Made for the big night. Sunray pleats fall from a fitted bodice to the floor." / "Every turn sets the skirt in motion." Features: Fitted bodice · Sunray-pleated skirt · Hidden back zip · Floor length. Materials: Shell: polyester chiffon. Lining: polyester.
6. **Little Bloom Party Dress.** "Ready for the party. A tulle skirt that twirls and a bow that finishes the look." / "Soft lining keeps it comfy from first song to last slice of cake." Features: Layered tulle skirt · Satin waist bow · Soft cotton lining · Back button closure. Materials: Bodice: cotton. Skirt: polyester tulle. Lining: cotton.
7. **Twirl Tiered Dress.** "Spin-ready. Three tiers that flare out on every twirl." / "Easy on, easy off, ready for the playground." Features: Three-tier skirt · Pull-on fit · Flutter sleeves · Gathered waist. Materials: Shell: cotton.
8. **Mini Oxford Shirt.** "Small size, sharp style. A classic oxford for big days." / "A soft, sturdy cotton that holds up to play." Features: Button-down collar · Chest pocket · Curved hem · Full button front. Materials: Shell: cotton oxford.
9. **Oxford Shirt.** "The everyday essential. Crisp oxford cotton that gets softer every wear." / "Dress it up or roll the sleeves and keep moving." Features: Button-down collar · Chest pocket · Box pleat at the back · Curved hem. Materials: Shell: cotton oxford.
10. **Linen Camp Shirt.** "Warm days, cool shirt. An open camp collar and a boxy cut in breathable linen." / "Wear it open over a tee or buttoned up for dinner." Features: Camp collar · Relaxed boxy fit · Straight hem · Coconut-style buttons. Materials: Shell: linen.
11. **Tailored Suit Jacket.** "Sharp from every angle. A two-button jacket cut close at the waist." / "Pair it with the Tailored Suit Trousers or wear it on its own." Features: Two-button front · Notch lapel · Flap pockets · Double back vent. Materials: Shell: wool blend. Lining: viscose.
12. **Tailored Suit Trousers.** "Clean lines, steady stride. A slim, flat-front trouser that matches the jacket." / "A tapered leg sits sharp over every shoe." Features: Flat front · Slim tapered leg · Belt loops · Back welt pockets. Materials: Shell: wool blend.

Every product also gets the shared info section `{ "title": "Care", "description": "<p>Follow the care label inside the garment.</p>" }`.

**Image prompt** (one per colorway; `<garment>` is the product's whole Features list as one phrase, identical in both colorway prompts so the two photos show the same garment; `<bg>` per product):

> Studio product photo of a single garment on an invisible ghost mannequin: <garment>. <Name without "Nastel"> in <colorway>. Front view, centered, full garment in frame, plain <bg> background, soft even commercial lighting, original unbranded design, no logos, no labels, no tags, no text, no watermarks, no person

Backgrounds (both colorways share one): 1 warm beige, 2 pale mint, 3 soft peach, 4 pale sky blue, 5 pale lilac, 6 soft rose, 7 pale aqua, 8 pale periwinkle, 9 pale aqua, 10 warm sand, 11 pale periwinkle, 12 pale mint. `altText`: "<Name> in <colorway>".

### Seed plan file (`.seed/store-plan.json`)

Same shape as plan 07's, with `modifiers` added:

```json
{
  "currency": "USD",
  "products": [
    { "name": "Nastel Riviera Wrap Dress", "price": 128, "ribbon": "New", "inStock": true,
      "description": "<p>One tie, endless ways to wear it. …</p><p>Fluttered sleeves …</p>",
      "options": [
        { "name": "Color", "type": "color", "choices": [
          { "name": "Terracotta", "colorCode": "#C0603F", "altText": "Nastel Riviera Wrap Dress in Terracotta", "imagePrompt": "Studio product photo … no person" },
          { "name": "Ink Navy", "colorCode": "#1E2A44", "altText": "…", "imagePrompt": "…" } ] },
        { "name": "Size", "choices": ["XS", "S", "M", "L", "XL"] } ],
      "modifiers": [{ "name": "Design code", "type": "text", "maxChars": 20, "mandatory": false }],
      "infoSections": [
        { "title": "Care", "description": "<p>Follow the care label inside the garment.</p>" } ] }
  ],
  "categories": {
    "Men": ["Nastel Oxford Shirt", "Nastel Linen Camp Shirt", "Nastel Tailored Suit Jacket", "Nastel Tailored Suit Trousers"],
    "Women": ["Nastel Riviera Wrap Dress", "Nastel Solstice Midi Dress", "Nastel Atelier Slip Dress", "Nastel Meadow Shirt Dress", "Nastel Soirée Pleated Gown"],
    "Kids": ["Nastel Little Bloom Party Dress", "Nastel Twirl Tiered Dress", "Nastel Mini Oxford Shirt"],
    "New Arrivals": ["Nastel Riviera Wrap Dress", "Nastel Soirée Pleated Gown", "Nastel Little Bloom Party Dress"],
    "Popular": ["Nastel Solstice Midi Dress", "Nastel Atelier Slip Dress", "Nastel Oxford Shirt", "Nastel Tailored Suit Jacket"]
  }
}
```

Products with a "Was" price add `"compareAtPrice": <was>`. Features and Materials copy for each product sits in a git-ignored `.seed/info-copy.json` (`{ "<name>": { "features": [...], "materials": "..." } }`), which the info-sections script reads. The "é" in "Soirée" is kept in the name. Step 7 checks that the slug comes out as `nastel-soiree-pleated-gown`; if Wix keeps the accent or drops the letter, I stop and ask.

### Category tree script (`.seed/category-tree.mjs`)

Plan 07's script, with Sports → **Styles** (`styles`) and its children **Dresses** (`dresses`), **Shirts** (`shirts`), **Suits** (`suits`). It imports `makeCtx`, `queryCategoriesByNames` and `addProductsToCategories` from `<templates>/storefront/seed/seed-store.mjs`.

1. `ctx = makeCtx()`.
2. Read the 12 products: `POST https://www.wixapis.com/stores/v3/products/search` with headers `Authorization: Bearer <ctx.token>`, `wix-site-id: <ctx.siteId>`, `Content-Type: application/json` and body `{ "fields": ["MEDIA_ITEMS_INFO"], "search": { "filter": { "$and": [{ "visible": true }] }, "cursorPaging": { "limit": 100 } } }`. Map name → `{ id, mediaId: media.main.image.id, url: media.main.image.url }`. Fail loudly if any of the 12, or an image, is missing.
3. Skip any of the four names `queryCategoriesByNames` already finds (idempotent).
4. Create Styles, then Dresses, Shirts, Suits, one at a time (concurrent creates 409 on the tree revision): `POST https://www.wixapis.com/categories/v1/categories` with `{ "category": { "name": "Styles", "slug": "styles", "visible": true }, "treeReference": { "appNamespace": "@wix/stores", "treeKey": null } }`. Children add `"parentCategory": { "id": <stylesId> }` and `"image": { "id": <mediaId> }` (or `{ "url": <url> }` when the id is missing).
5. `addProductsToCategories(ctx, { <dressesId>: [#1–#7], <shirtsId>: [#8, #9, #10], <suitsId>: [#11, #12] })`.
6. Query the tree and print `{ created, reused, tree: [{ name, id, slug, parentId, index }] }`.

The script copies these calls from plan 07, which copied them from the docs and the seed's source. Before running, I re-read `seed-store.mjs` and the [Create Category](https://dev.wix.com/docs/api-reference/business-solutions/stores/catalog-v3/categories/create-category.md) page to confirm they're unchanged.

### Info-sections script (`.seed/info-sections.mjs`)

Plan 09's procedure. For each product: Get Or Create Info Section with `uniqueName` `<slug>-features` (title "Features") and `<slug>-materials` (title "Materials"), with the copy from `.seed/info-copy.json`. Then Update Product (`PATCH /stores/v3/products/{id}`) with its `revision` and the full `infoSections` array: its Features, its Materials, the shared Care. I look up both endpoints in `wix-docs` before writing the script. It's idempotent: it skips a product that already has both sections. It prints `{ updated, skipped, failures }` to `.seed/info-sections-result.json`. Nothing is deleted.

### Models script on Windows (`scripts/models/models.mjs`)

`wix()` runs `node_modules/.bin/wix token`. On Windows that file is a `#!/bin/sh` script, so `execFileSync` fails with `ENOENT` and `setup`/`setup-designs` can't get a token (found in review). The fix imports `resolveWixCli` from `<templates>/shared/seed/wix-cli.mjs`, the kit's own resolver: on Windows it runs the CLI's JS entry through `process.execPath`, elsewhere it uses `.bin/wix` as today. The call becomes `execFileSync(cli.file, [...cli.prefix, "token", "--site", siteId], …)`. If that import path is too fragile (it's inside `node_modules/@wix/agent-skills`), the fallback inlines the same three lines. Behavior on macOS and Linux is unchanged.

### Code changes (small, data-driven)

- `src/components/storefront/explore.ts`: `export const STYLE_PARENT_SLUG = 'styles';`. `index.astro` (lines 36, 38, and its header comment), `shop.astro`, `category/[slug].astro` and `product-page.ts` use it instead of `'sports'`, and `index.astro`'s missing-category log names it.
- `src/data/mock.ts`: the six `product()` slugs and titles as in Decisions, and `/customize` → `/shop`. Eyebrows, bodies and local images are unchanged (plan 16).
- `scripts/models/models.mjs`: the Windows CLI fix above.
- `AGENTS.md` at close-out, after you approve the edits: site, catalog, categories, Node path and the Windows patch, `.seed` contents.

No new tokens, events, secrets or dependencies. Sub-requests per page are unchanged.

## Steps

- [x] 1. **Commit the relink.** `git add wix.config.json` (today a staged delete plus an untracked file), then commit it with `src/wix/config.ts`, `package.json`/`package-lock.json` (Wix's patch bumps and `postinstall`), `scripts/patch-wix-adapter.mjs`, and this plan and the index. (check: `git status` clean apart from line-ending-only noise; `.env.local` stays ignored; `npm run check` passes.)
- [x] 2. **Members Area.** `node <templates>/members/seed/seed-members.mjs`. (check: `read-site.mjs` for members reports `installed: true`.)
- [x] 3. **Login redirects (localhost).** Look up the OAuth app API in `wix-docs`, read the app's `allowedRedirectUris` and `allowedRedirectDomains`, and add `/api/auth/callback` and `/api/auth/logout-callback` for `http://localhost:4321` if missing. (check: the read-back lists both. If there's no API, it goes to You need to with the dashboard path.)
- [x] 4. **Seed inputs.** Write `.seed/store-plan.json` and `.seed/info-copy.json` from the tables above. (check: `node -e "import('./<templates>/storefront/seed/seed-store.mjs').then(m => m.validateProducts(JSON.parse(require('fs').readFileSync('.seed/store-plan.json','utf8')).products))"` throws nothing, after confirming `validateProducts` is exported. A short `node -e` count prints 12 products, 24 color choices each with an `imagePrompt`, 24 prompts where both colorways of a product share one `<garment>` phrase, 12 Design code modifiers with `mandatory: false`, and 12 entries in `info-copy.json`.)
- [x] 5. **Seed the store.** `node <templates>/storefront/seed/seed-store.mjs .seed/store-plan.json > .seed/seed-result.json`. It installs Stores and spends up to ~24 Wix AI credits. (check: exit 0; 12 products created; `failures`, `imageFailures` and `choiceImageFailures` empty; `choiceImagesLinked` = 24; `preexisting` lists Wix's sample products. If images fail for credits, stop and ask.)
- [x] 6. **Inspect the 24 photos and the Design code key.** Read the products with Search Products (`fields: ["MEDIA_ITEMS_INFO", "PRODUCT_CHOICES_MEDIA_REFERENCES"]`), download all 24 photos to the scratchpad and view them. Read one product's modifiers. (check: no logo, label, text, watermark or person; each photo matches its colorway and garment; both colorways read as the same garment; the modifier's title is `Design code` with `mandatory: false`. If a photo fails, stop and ask. A regenerate costs ~1 credit: edit that choice's `imagePrompt` and re-run the seed, which is idempotent. The seed only adds to a gallery, so the rejected photo stays as a third gallery item until it's removed. Removing it is a media delete on the product, so I ask first, or it goes to You need to as a dashboard step.)
- [x] 7. **Info sections and slugs.** Write and run `.seed/info-sections.mjs`. Read each product's slug. (check: 12 updated, then 12 skipped on a re-run; Get Product for two products shows their own Features and Materials text; the 12 slugs are the names lowercased and hyphenated, `nastel-riviera-wrap-dress` … `nastel-tailored-suit-trousers`, with `nastel-soiree-pleated-gown`.)
- [x] 8. **Category tree.** Write and run `.seed/category-tree.mjs`. (check: the tree has Men, Women, Kids, New Arrivals, Popular and Styles top-level with exactly the slugs `men`, `women`, `kids`, `new-arrivals`, `popular`, `styles`, and Dresses, Shirts, Suits under Styles in that `index` order, each with an image. If an auto slug differs, stop and ask.)
- [x] 9. **CMS collections.** First the Windows CLI fix in `models.mjs` (check: `npm run models -- setup` gets past the token step). Then `npm run models -- setup` and `npm run models -- setup-designs`, each run twice. Commit the fix. (check: Get Collection output for both, matching plans 10 and 12's fields and permissions; the second runs report "exists".)
- [x] 10. **Code.** The `STYLE_PARENT_SLUG` constant and the six slides. (check: `grep -rn "sports'" src` is empty and `index.astro`'s header comment names `styles`; `grep -n "kix-\|/customize" src/data/mock.ts` is empty; `npm run check` and `npm run build` pass.) Commit.
- [x] 11. **Live checks on `localhost:4321`** (`npx astro dev --port 4321 --background`, Node 26):
  - `/` shows 3 style tiles with photos, 3 New Arrivals and 4 Popular with live prices, and all six product slides show their garment's photo and link to its page. `curl -s localhost:4321/ | grep -c 'Nastel Oxford Shirt'` ≥ 1, and so does `static.wixstatic.com`.
  - `/shop` lists the 12 and not Wix's samples. `/category/dresses` lists 7, `/category/men` lists 4.
  - `/products/nastel-atelier-slip-dress` shows both colorways' photos, sizes XS–XL, the struck $189.00, its own Features, and no 3D pill. Add to bag updates the header count. `/cart` shows the line, and Checkout reaches Wix's checkout page (no order placed).
  - Sign in with Google or email on `/login` lands on `/account`, which shows the member and an empty Saved Designs list. Email signup is tried with a test address from you: if reCAPTCHA blocks it, that goes to You need to.
  - *Ran 2026-11-29:* all checks pass except two. The 3D pill and 3D View tile show **disabled** ("3D view not available"), which is plan 11's existing no-model path; this plan wrongly called it hidden. Sign-in and signup need your account, so they move to You need to.
  - Screenshots at 1440 and 390 (390 through a same-origin iframe) of `/`, `/shop` and the product page, to show live data. The visual match to the designs is plan 16's job.
- [x] 12. **Review.** A reviewer subagent compares the work with this plan; fix real gaps.
- [x] 13. **Close out.** Write Result, set `Status: done`, update the index, and propose AGENTS.md edits: the opening line ("3D sneaker store" → a clothing store in transition), Commands (the Node path on this machine, `postinstall`), "Who owns what" (site, catalog, `styles` tree, the Design code field from the seed), and plan 13's status note (coupon to recreate).

## Files

- Create: `prompts/15-nastel-trends-wix-setup.md`, `scripts/patch-wix-adapter.mjs` (done while planning)
- Create (git-ignored): `.seed/store-plan.json`, `.seed/info-copy.json`, `.seed/seed-result.json`, `.seed/info-sections.mjs`, `.seed/info-sections-result.json`, `.seed/category-tree.mjs`
- Change: `wix.config.json`, `src/wix/config.ts`, `package.json`, `package-lock.json` (done while planning); `scripts/models/models.mjs`, `src/components/storefront/explore.ts`, `src/components/storefront/product-page.ts`, `src/pages/index.astro`, `src/pages/shop.astro`, `src/pages/category/[slug].astro`, `src/data/mock.ts`, `prompts/README.md`; `AGENTS.md` at close-out after your OK
- Wix (live site): Members Area and Stores installed, currency USD, 12 products with 24 images and Design code fields, 4 new categories plus the 5 the seed makes, `ProductModels` and `SavedDesigns` collections, and redirect URIs if any were missing

## Acceptance criteria

- WHEN the Wix dashboard's Products page opens THE STORE SHALL list the 12 Nastel Trends garments with prices, compare-at prices, ribbons, 2 colorways with photos, sizes as variants, and the Design code field, all in stock.
- WHEN a shopper opens `/` THE SITE SHALL show Dresses, Shirts and Suits under Shop by Category with photos, the 3 New Arrivals and the 4 Popular products, server-rendered from the new site.
- WHEN a shopper opens `/shop` THE SITE SHALL list only the 12 garments, never Wix's sample products.
- WHEN a product page opens THE SITE SHALL show that product's own Features and Materials, and no 3D controls while it has no model.
- WHEN a member signs in on `localhost:4321` THE SITE SHALL return them to the page they came from, signed in, and `/account` SHALL show their name and an empty Saved Designs list.
- WHEN `npm run build` runs on Windows THE BUILD SHALL complete.

## Verification

- Command output: `read-site.mjs` (storefront and members) before and after; the seed result JSON; the info-sections and category-tree outputs; both `models` setup outputs; `npm run check`; `npm run build`.
- Images: a contact sheet of the 24 colorway photos as inspected.
- Pages: `/`, `/shop`, `/category/dresses` and a product page at 1440 and 390 on `localhost:4321`; the sign-in round trip; Checkout reaching Wix's page.
- Wix dashboard links: Products, Categories, CMS.

## Risks and open questions

- **Wix AI credits on a new account.** Unknown balance. The seed reports per-image failures; I stop and ask rather than ship gray tiles.
- **AI garment photos.** Ghost-mannequin shots may come out with a visible mannequin, a model, or text-like tags. Each regenerate costs ~1 credit and needs your OK past the first round.
- **Rejected photos linger.** A regenerated photo is added beside the rejected one. Removing the old one needs your OK (a delete).
- **reCAPTCHA on signup** may block email signup on the new site too (plan 05). Google sign-in also needs Google enabled in the site's member login settings. Both are dashboard steps for you if needed.
- **Visual mismatch until plan 16:** the KIX wordmark, sneaker slides and copy beside clothing products. That's expected and temporary.
- **Cost:** up to ~24 Wix AI credits (plus ~1 per approved regenerate). No money. No order is placed.

## Result

**Shipped.** The project runs on the user's own Wix site (Nastel Trends, `siteId fa0afc27…`, app `77fbffd0…`) with Members Area and Stores in USD. Wix Stores holds 12 Nastel Trends garments (7 dresses, 3 shirts, 2 suit pieces). Each has 2 colorways with AI ghost-mannequin photos, sizes as variants, an optional `Design code` text field, its own Features and Materials sections and the shared Care section. Categories are Men (4), Women (5), Kids (3), New Arrivals (3), Popular (4) and the new `styles` parent with Dresses (7), Shirts (3) and Suits (2), each with a photo. The CMS has `ProductModels` (empty until plan 17) and `SavedDesigns`. In code, `STYLE_PARENT_SLUG = 'styles'` replaces the `sports` lookups, and the home slides point at six garments. On Windows, `postinstall` patches the hosting adapter's config path so `wix build` works, and `npm run models` starts the Wix CLI through Node.

**Verified (2026-11-29/30):** `npm run check` gave 0 errors and `npm run build` completed. On localhost:4321, `/` shows the 3 style tiles, 3 New Arrivals, 4 Popular and the garment slides. `/shop` lists the 12 garments and no Wix samples. `/category/dresses` lists 7 and `/category/men` lists 4. On the Atelier Slip Dress, add to bag set the count to 1, `/cart` showed the line at $159.00 (was $189.00), and Checkout reached Wix's "Nastel Trends Checkout" page; no order was placed. Phone width (390px) showed no horizontal overflow and no broken images. A reviewer subagent found no blocking gaps; its fixes (stale comments, a guard on the CLI entry in `models.mjs`) are in.

**Differs from the plan:**
- With no model, the 3D pill and 3D View tile show **disabled** with the label "3D view not available" (plan 11's existing behavior), not hidden.
- The sign-in round trip wasn't run: it needs the user's account.
- The gown's slug is `nastel-soiree-pleated-gown` (the accent was dropped, user-approved). `.seed/seed-result.json` still has the old slug, and the scripts look products up by ID, so nothing breaks.

**Credits:** about 28 Wix AI credits (24 for round 1, 4 for approved regenerates).

**Follow-ups:**
- The Mini Oxford Shirt's Light Blue photo still shows a tiny collar tag, accepted after the approved extra try.
- The Materials lines are placeholder copy.
- Re-running the seed duplicates gallery photos; run `.seed/gallery-fix.mjs` afterwards.
- `/category/[slug]` returns 404 when the category read fails, not only when the category is missing. This predates plan 15; it was seen once in dev and fixed itself on reload.
- The site name "Kix Apparel" still shows in Wix's SEO titles.
- Checkout says "We can't accept online payments" until a payment provider is connected.
- Next: plan 16 (rebrand), plan 17 (garment 3D) and plan 13's remainder (`--version-type major` release and recreating the coupon).
