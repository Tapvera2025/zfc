# Full-Site CMS Rollout — Step-by-Step Plan

## Key finding before the plan

A page-content CMS already exists (`src/lib/page-content-store.ts` + `/admin/pages`), but it's only actually **connected** to the homepage. `About`, `Contact`, `Services` (index + all 10 detail pages), `Our Client`, and `Free Assessment` all have full data models and a working admin editor UI — but the live pages never call `getPageContent()`. Editing them in `/admin/pages` today silently does nothing. Also: `src/app/services/[slug]/page.tsx` is dead code (empty `SERVICES` map, unreachable — the 10 static folders under `src/app/services/*/` win routing precedence).

So this isn't a from-scratch build. It's: **reconnect what's already wired for other pages, extend the schema to match what's actually on each page, add media upload, and build a form builder.**

Existing infrastructure to reuse:
- `page-content-store.ts` — Mongo-backed (`page_content` collection), per-slug defaults + deep-merge, `getPageContent`/`setPageContent`. Solid, keep extending it.
- `/admin/pages/[slug]` — schema-driven field editor (`text`/`textarea`/`array`/`cards`/`testimonials`/`stats` field types). Generic enough to add `image`, `video`, and `richtext` field types to.
- `ImageUpload` component + `/api/upload` — already uploads to **Cloudinary** (not local disk), currently used only in the blog editor. Image fields in the page editor (`CardsEditor`, `TestimonialsEditor`) are raw text inputs for a path string — not wired to this component yet.
- Cloudinary is already configured (env vars present) — adding video support is a small extension (`resource_type: "video"`, higher size cap, video mime types), not a new subsystem.
- `rich-text-editor.tsx` (used in blog) — reusable for long-form body copy on About/Service pages instead of plain `<textarea>`.

Rollout order (per your answer): fix and finish the simpler pages first, service detail pages in a later phase. Form fields get a full field builder (add/remove/reorder/change type), not just editable labels. Navbar + Footer get a new "Site Settings" global section.

---

## Phase 0 — Cleanup & ground truth

1. Delete/neutralize `src/app/services/[slug]/page.tsx` (dead code, avoid confusion with the real per-service files).
2. Read `/api/content/[slug]/route.ts` to confirm the GET/PUT contract the editor already assumes.
3. Confirm how "Form Submissions" currently stores hardcoded-form data (needed before Phase 4 — does it already store arbitrary key/value pairs, or fixed named fields?).

## Phase 1 — Media fields (image + video)

1. Add `image` and `video` field types to `PAGE_FIELDS`'s `FieldDef` union in the admin editor.
2. Swap the raw-text "image path" inputs in `CardsEditor` and `TestimonialsEditor` for the real `ImageUpload` component.
3. Extend `/api/upload/route.ts`: accept a `type` param (`image` | `video`), branch `resource_type` and `ALLOWED_TYPES`/`MAX_BYTES` accordingly (video needs a much higher cap — check Cloudinary plan limits, and raise nginx's `client_max_body_size` for `/api/upload` since we already know nginx sits in front and can silently reject large requests).
4. Add a `VideoUpload` component (mirrors `ImageUpload`, accepts `.mp4`/`.webm`, shows a `<video>` preview instead of `<img>`).
5. Add `image`/`video` fields wherever a page has a hero/section background image or embedded video (audit each page in Phase 2–7 as you go — don't try to guess every spot up front).

## Phase 2 — Finish Home (close the remaining gaps)

Home is the only page actually wired, but several sections still ignore `cms` entirely: `HomeWhoWeAreSection`, `VisaStepsSection`, `VideoTestimonialsSection`, `FAQSection`, `MapSection`. (`whyUs` in `PAGE_DEFAULTS` also looks like dead/mismatched data — confirm what `HomeWhoWeAreSection` should actually read before wiring it.)

1. Pass `cms` props into those five components the same way `AboutSection`/`ServicesSection`/etc. already do.
2. Add matching `PAGE_FIELDS.home` entries (`visaStepsSection.steps`, `videoTestimonialsSection.reviews`, `faqSection.questions`, `mapSection.embedUrl`).
3. Add image fields for the hero background/video and any section images not yet covered.
4. Verify in the browser, not just typecheck — this whole project's core bug is "looks wired, isn't." Change a value in `/admin/pages/home`, confirm it shows on `/`.

## Phase 3 — Wire About

1. Convert `src/app/about/page.tsx` to call `getPageContent("about")`, matching the `(home)/page.tsx` pattern.
2. Pass real props into `AboutHero`, `AboutIntroSection`, `AboutCommitmentSection` (currently all hardcoded inline).
3. Expand `PAGE_FIELDS.about` to match what's actually on the page (check `AboutCommitmentSection`'s real content — the current `mission`/`vision` fields in defaults may not map to what that component renders).
4. Add image field(s) for the hero.

## Phase 4 — Wire Contact + build the form field builder

This is the biggest single piece of new work in the whole plan.

1. **Data model** (new `src/lib/form-store.ts`, mirrors `redirect-store.ts`):
   - `FormField`: `{ id, type: "text"|"email"|"tel"|"textarea"|"select"|"checkbox"|"file", label, placeholder?, required, options?: string[], width?: "full"|"half" }`
   - `FormDefinition`: `{ id, slug, title, fields: FormField[], submitButtonText, successMessage }`
   - Mongo collection `forms`.
2. **Dynamic renderer**: new `DynamicForm` component that takes a `FormDefinition` and renders real inputs — replaces the hardcoded JSX in `ContactFormCard` and the contact form inside `ContactSection`.
3. **Submission handling**: confirm (from Phase 0) whether the existing submissions store can take an arbitrary field map; adjust if it currently assumes fixed field names.
4. **Admin UI**: new "Forms" section — field list with add/remove/reorder (drag or up/down like `ArrayEditor` already does), per-field settings panel (type picker, label, placeholder, required toggle, options editor for `select`).
5. Wire `src/app/contact/page.tsx`'s office info (phone/email/address heading text) into `getPageContent("contact")` — this page has zero CMS entry today, need to add it to `PAGE_DEFAULTS`/`PAGE_FIELDS`/`listPages()`.
6. Repoint the homepage's and About's embedded contact forms at the same `DynamicForm` + `FormDefinition` (confirm whether they should be the *same* form instance or separate ones — check current field differences between `ContactFormCard` and homepage `ContactSection` first).

## Phase 5 — Wire Services index, Our Client, Free Assessment

Same pattern as Phase 3, applied to three smaller pages:
1. `src/app/services/page.tsx` → `getPageContent("services")`.
2. `src/app/our-client/page.tsx` → `getPageContent("our-client")`.
3. `src/app/free-assessment/page.tsx` → `getPageContent("free-assessment")` + hook `submitButtonText` into whatever form ends up here (likely the same `DynamicForm` from Phase 4).

## Phase 6 — Site Settings (Navbar + Footer)

1. New `src/lib/site-settings-store.ts` (single-document Mongo pattern, not per-slug) covering: logo image, nav menu items (label + href, reorderable), topbar phone/email/address, footer columns (company links, contact block), social links, copyright text.
2. New `/admin/settings` page using the same field-editor patterns already established (array editor for nav items/footer links).
3. Wire the actual Navbar/`ServicesPageHeader` and `Footer` components to read from it (currently fully hardcoded, appears on every page).

## Phase 7 — Service detail pages (10 pages, do last)

Confirmed via `permanent-residency/page.tsx`: each service page has ~7 distinct content sections (intro w/ image, benefits grid, benefit-detail list, eligibility w/ image, basic-requirements list, refusal-reasons list, process/CTA) — this does **not** match the current generic `hero`/`detail.paragraphs`/`extra.paragraphs` schema in `PAGE_DEFAULTS`/`SVC_FIELDS` at all. That schema needs to be rebuilt from the real pages, not reused as-is.

1. Read all 10 service page files (not just permanent-residency) to confirm how much structure they share vs. differ.
2. Design one shared, richer field schema if they're structurally consistent; otherwise a per-page schema like today's `PAGE_FIELDS` but accurate.
3. Rebuild `PAGE_DEFAULTS["svc-*"]` from each page's actual current hardcoded copy (so nothing changes visually on first deploy).
4. Wire each of the 10 page files to `getPageContent()`, including all images.
5. Update `SVC_FIELDS` (or per-service overrides) with list-editors for benefits/requirements/refusal-reasons, matching the pattern already established by `ArrayEditor`/`CardsEditor`.

## Phase 8 — Verification

1. `npm run typecheck` / lint after each phase, not just at the end.
2. Manual click-through: for every page, change one value per section in `/admin/pages/...`, reload the live page, confirm it changed. This project's central risk is silent disconnection (exactly what we found already exists) — typecheck passing proves nothing about that.
3. Confirm image/video uploads round-trip through Cloudinary correctly and render on the live page.
4. Confirm the new dynamic contact/free-assessment forms still submit correctly into Form Submissions.

---

## Open items to decide when we get there (not blocking the start)

- Whether service pages 2–10 share enough structure with permanent-residency to use one shared schema (Phase 7, needs reading all 10 files first).
- Cloudinary plan limits for video (size/duration caps) — check current plan tier before setting `MAX_BYTES` for video.
- Whether `ContactFormCard` (used on `/contact`) and the homepage/About embedded contact form should become the *same* `FormDefinition` or stay separate (Phase 4).

## Suggested starting point

Phase 1 (media upload wiring) first — it's small, self-contained, and every later phase needs it. Then Phase 2 (finish Home) since it's the page closest to actually done.
