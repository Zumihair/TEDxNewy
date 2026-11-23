# CLAUDE.md

Working notes for AI/code sessions on this repo. `README.md` is the full
reference; this is just the things that will bite you if you don't know them.

## The stack, briefly

Next.js 16.4.3 (App Router; upgraded from 16.2.6 on 2026-10-28 for security fixes) · React 19 · Tailwind v4 · TypeScript · Supabase
(Sydney) · Resend (transactional email) · Mailchimp (newsletter campaigns) ·
Vercel (auto-deploys on push to `main`, functions pinned to `syd1`).

## Design system

The site, admin, emails and brand hub all follow one design system, the
**TEDxNewy Design System** (rolled over 2026-10-16). Source of truth:

- `design/tokens.json` -> `scripts/build-tokens.mjs` generates
  `app/tokens.css` before every build. Edit the JSON, never the CSS. Classes
  like `bg-maroon`, `text-stone`, `rounded-pill` come from it.
- `app/ds.css` is the component CSS; `components/ds/` holds the React
  components (Button, Field, Segmented, Card, Stat, Modal, ...) and
  `components/ds/Icon.tsx` the curated Lucide map (add names there as needed).
- `design/README.md` is the written system (rules, voices, motifs);
  `/dev/design-system` is a live gallery; `/dev/admin-preview` renders the
  admin frame with sample data and no login.
- One Claude Code skill, `.claude/skills/tedxnewy-design/`, packages the README,
  tokens and component types. Reach for it before hand-rolling a colour,
  spacing value, radius or component.

Rules to keep: one red (#E62B1E); white-first (cream only as a tint); maroon for
flagship sections; pills for anything pressed; **no eyebrows or kickers**; no em
or en dashes; sentence case. Two voices: Bricolage (`.voice-brand`, the public
site) and Inter (the admin and documents). On phones buttons are full width
(`.tx-btn--auto` / `.btn-auto` opts out). `prefers-reduced-motion` is
deliberately **not** honoured, so UI motion runs on every phone. The old
`.btn-*`, `.pill-*` and `.card` classes in `globals.css` are mapped onto the
design-system look; `section-theme.ts` is a retired neutral stub.

## Gotchas (read before changing anything here)

- **Deploy = `git push origin main`.** GitHub triggers a production Vercel
  build on push to `main`; other branches make preview URLs.
  - **The GitHub to Vercel link was down earlier on 2026-08-18 and is
    working again as of that evening.** Re-tested by pushing two commits to
    a branch and watching Vercel pick both up on its own within seconds
    (preview builds for `claude/buffer-scheduled-post-delay-xu0cy7`), so
    the automatic path can be trusted again. While it was broken, pushes
    landed on GitHub fine and Vercel simply never heard about them; the
    hand deploy is `npx vercel --prod --scope claused --yes` (see the CLI
    scope note below) if it ever goes quiet again. Check before assuming
    either state.
  - **How to tell in seconds, rather than waiting on `vercel ls`:** a
    commit that Vercel has picked up gets a commit status attached within
    seconds. `gh api repos/Zumihair/TEDxNewy/commits/<sha>/status --jq
    '.state, (.statuses|length)'` returning `pending` with zero statuses
    means the webhook never arrived, and no amount of waiting will help.
    A healthy commit shows one status. This is what identified the outage:
    the commit before it had one success, the two after had none. The production
  Vercel/Supabase/Resend/Mailchimp accounts may differ from whatever a
  generic MCP connection shows, so do not assume a project you can see via
  tooling is this site's — the Vercel MCP plugin in particular cannot see
  this project.
- **Vercel CLI access (not MCP):** the repo is `vercel link`-ed locally
  (`.vercel/`, gitignored) to `claused/tedxnewy`. Will's CLI login
  (`williamberry`) has two team scopes — `williamberrys-projects` (his own)
  and `claused` (zumihair's, where this project actually lives) — so every
  `vercel` command needs `--scope claused` or it'll look in the wrong team
  and find nothing. This is how the Blob store was provisioned and how
  deploys can be watched/verified from the CLI.
- **`vercel blob create-store`/`delete-store` re-syncs `.env.local`
  wholesale** as a side effect, which can silently drop unrelated vars that
  aren't set on Vercel (it stripped `SUPABASE_URL`/`SUPABASE_PUBLISHABLE_KEY`
  placeholders once already). Check `.env.local` against
  `.env.local.example` after running either. Also: `create-store`'s "link to
  project?" prompt hangs/loops under a non-interactive shell — pass
  `--yes --environment production --environment preview --environment
  development` up front rather than trying to answer the prompt.
- **Migrations are applied by hand** in the Supabase dashboard SQL editor,
  or by a session through the Supabase MCP (see "Supabase access from
  sessions" at the end of this file); there is no runner. Every migration in `supabase/migrations/` is applied
  to production, most recently `20260818c_social_autopublish.sql`
  (`social_posts.autopublish_claimed_at` / `autopublish_done_at`, applied
  2026-08-18, the bookkeeping behind the social scheduler below). Before
  that, the 2026-08-14 batch:
  `20260814_draft_stages.sql`, then `20260814b_flow_enrolment.sql`
  (`subscribers.flow_started_at`), then
  `20260814c_flow_step_enabled_at.sql`
  (`subscriber_flow_steps.enabled_at`), and
  `20260817_admin_access_levels.sql` (`cms_admins.access_level`,
  `is_full_cms_admin()`, restrictive write policies).
  `20260817b_event_reports.sql` (impact reports table, applied
  2026-08-17 via the Supabase MCP). If it is ever missing,
  `/admin/events/[id]/reports` shows a "not set up yet" notice instead
  of crashing. Write new ones safe to
  re-run (`if not exists`, `drop policy if exists`), with SHORT lines and
  short single-piece string literals: the owner's clipboard path corrupts
  long lines and multi-line `||` string concatenations, producing misleading
  errors like `relation "a" does not exist`. No JSON literals in seeds; seed
  skeleton rows and author content in the admin instead.
- **Anon key is insert-only on form tables** (RLS). Public form routes can
  `insert` but cannot `select`. Duplicate protection is client-side
  (`components/SubmitLockForm.tsx`). All eight form routes also run the
  server-side bot filter `checkSubmission` from `lib/anti-spam.ts`.
- **Service key boundary.** `lib/supabase-admin.ts` (`getAdminSupabase`,
  env `SUPABASE_SECRET_KEY`) bypasses RLS. Only server-only code imports it:
  the cron route, the unsubscribe routes/page, the Mailchimp webhook, and
  the newsletter/flow send libs. Never import it anywhere client-reachable.
- **Newsletter opens and clicks** show on `/admin/newsletter/campaigns` (Sent
  tab, one strip per newsletter) and as a one-liner on the hub tile, pulled
  live from the Mailchimp `/reports` endpoint via `listRecentCampaigns()`.
  A newsletter is matched to its campaign through `newsletters.send_batch_id`
  → `email_sends.batch_id`, whose `resend_id` holds the Mailchimp campaign
  id; subject line is the fallback. The fuller report (bounces, subscriber
  activity) is still `/admin/emails/history`, linked from the Sent tab.
  - **The Sent tab's report fetch is client-side, as of 2026-08-18.**
    `listRecentCampaigns` is a live Mailchimp call; it used to be awaited on
    the server before the campaigns page could render at all, which made
    switching to Sent look hung rather than loading (no visible progress at
    all). Now `app/admin/newsletter/campaigns/page.tsx` runs only the fast
    local Supabase query and renders immediately; `CampaignsList.tsx` (a
    client component, list rendering for all three tabs) fetches
    `/api/admin/newsletter/reports` itself after mount and shows a small
    spinner in each row's results-strip spot until it resolves. The hub tile
    (`app/admin/newsletter/page.tsx`, count=1) and `/admin/emails/history`
    (count=10) still await theirs server-side — cheap enough not to need the
    same treatment, but the same "page looks hung" risk if that ever grows.
  - **Gotcha that bit this exact page once: a plain-data value export from a
    `"use client"` file isn't real data when a server component imports it
    back.** `TABS` (an array) was defined in `CampaignsList.tsx` and imported
    into the server `page.tsx`; only the *type* survives across that
    boundary, the runtime import resolved to a client-reference stub, and
    `TABS.map` threw (`TypeError: TABS.map is not a function`, briefly live
    in production). Fixed by moving `TABS`/`Tab`/`NewsletterListRow` into a
    plain `campaigns/shared.ts` with no client/server directive, imported by
    both. If a "works locally, throws in prod" bug involves a value (not a
    component) crossing from a client file into a server one, this is the
    first thing to check.
- **Newsletter campaigns send through Mailchimp, not Resend.** When
  `MAILCHIMP_API_KEY` + `MAILCHIMP_AUDIENCE_ID` are set (they are, in prod),
  `lib/newsletter-send.ts` creates and sends a Mailchimp campaign to the
  audience "TEDxNewy Email Subscribers". Without them it falls back to
  per-recipient Resend, which hits the free 100/day cap on real lists.
  Transactional email (confirmations, Quick Compose, welcome flow) stays on
  Resend either way. The Mailchimp API key expires around July 2027; when
  sends go quiet, rotate it first.
- **Scheduling runs on a Vercel cron** hitting `/api/cron/newsletter` every
  5 minutes with `Authorization: Bearer $CRON_SECRET`. It sends due
  newsletters (atomic claim, stale-"sending" recovery after 15 min), the
  welcome-flow drip steps (claim-first ledger upserts on
  `subscriber_flow_sends`, so overlapping runs cannot double-send), and due
  **social posts** (`processScheduledPosts` in `lib/social-publish.ts`, added
  2026-08-18). It is the site's only cron entry in `vercel.json`, so anything
  scheduled rides on it rather than earning its own; the 5-minute cadence is
  what "scheduled for 6pm" means everywhere on the site.
- **A scheduled social post publishes itself, and before 2026-08-18 it did
  not.** `publish_at` used to be decoration: it drove the Scheduled chip via
  `statusFor` and nothing read it to send, so a post sat at its time waiting
  for somebody to press Publish, with the editor's own hint saying "It is a
  target, not a scheduler". That is the bug the scheduler fixes; don't
  reintroduce a date that means nothing. Migration
  `20260818c_social_autopublish.sql` adds the two bookkeeping columns. All
  three channels verified publishing live on 2026-08-18. Full write-up in
  `README.md`, "Publishing and scheduling social posts".
  - **The stage is deliberately NOT consulted.** A date is the instruction to
    publish, exactly as it is for a newsletter. Gating auto-publish on
    `stage === "ready"` would recreate the original failure mode: a post
    sitting unsent with nothing on screen explaining why. The run sheet is
    still stage-gated, because that panel is for a human posting early or
    mopping up a manual channel.
  - **Two columns, because they answer different questions.**
    `autopublish_claimed_at` is an in-flight claim, so overlapping passes
    cannot both publish one post; it is NOT NULL defaulting to `-infinity`
    and released back to that sentinel, which keeps the claim a single
    `< cutoff` comparison covering never-claimed and stale alike (stale after
    10 min, for a run that died mid-flight). `autopublish_done_at` means the
    cron has nothing further to do: every connected channel is out, or what
    is left is manual or has exhausted its retries. Without the second one a
    post carrying a manual channel could never reach Posted and would be
    re-claimed every 5 minutes forever.
  - **Saving a post clears `autopublish_done_at` but NOT the claim.** An edit
    is what makes a settled post actionable again (new date, channel added,
    caption trimmed). Clearing the claim too would hand the post to the next
    pass while Buffer was still being called, which is the one window that
    could double-post.
  - Retries are capped at `AUTOPUBLISH_MAX_ATTEMPTS` (3) per channel, counted
    in `channel_results[channel].attempts`. A publish failure is nearly
    always something real about the post rather than a blip, and retrying
    every 5 minutes until someone notices turns one bad post into hundreds of
    API calls. The Publish button ignores the cap: somebody is watching.
  - `autopublishActionable` in `app/admin/socials/shared.ts` is the single
    rule deciding both "try this channel now" and "is this post finished".
    Those two answers have to agree or a post is retried forever or abandoned
    half-sent, so keep it one function rather than two condition lists.
- **The welcome flow runs on explicit enrolment, in strict order**
  (rebuilt 2026-08-14, migration `20260814b_flow_enrolment.sql`). An
  address enters the flow once, stamped on `subscribers.flow_started_at`;
  NULL means it is not in the flow and never receives a step. Every path
  that creates a genuinely new address enrols it: the public subscribe
  route (which also sends the instant first step) and the Mailchimp
  webhook (enrolment only, so the webhook stays fast and always answers
  200; the cron sends step 1 within 5 minutes). The admin's bulk Mailchimp
  import deliberately does NOT enrol, so the pre-existing list stays out.
  `processFlowDrips` then applies exactly three rules per enabled step:
  due (`now >= flow_started_at + delay_days`), in order (the previous
  ENABLED step is already on record for that subscriber), and was-on-when-
  they-joined (`flow_started_at >= step.enabled_at`, migration
  `20260814c_flow_step_enabled_at.sql`). Nothing else gates a send.
  - `enabled_at` is stamped on a false to true transition only, by
    `enabledPatch` in the flow actions, which both the list toggle and the
    editor's save go through. Re-saving an already-on step must NOT move
    it, or everyone who joined since would be silently cut off. Switching
    a step off leaves the value; the next switch-on overwrites it, which
    is what makes off-then-on restart the step for new joiners only.
  - Net effect, and the thing to preserve: **writing a new step and
    turning it on sends to nobody already in the flow.** It applies to
    people who join from that moment. The backfill treats already-on
    steps as on since their `created_at` so nobody mid-sequence was cut
    off when the column arrived.
  - **The old 3-day grace window is gone**, and that was the bug: steps
    were selected off `subscribers.created_at` within a window, so
    webhook-created addresses were never sent step 1 but were still picked
    up by later steps (step 2 outran step 1), and anyone outside the window
    was skipped for good. Do not reintroduce a window to make enabling a
    step safer. The safety now comes from who is enrolled.
  - Zero-delay steps are included in the cron pass, so it doubles as the
    retry for any instant welcome that failed or never ran. A subscriber
    can never receive two steps in one pass (`sentThisRun`), and each step
    dispatches at most `MAX_PER_STEP_PER_RUN` (200) per pass, with the
    remainder picked up 5 minutes later.
- **Scheduling is the only way to send a newsletter.** The "Send now" button
  and its `sendNewsletterNow` action were removed 2026-08-14: a campaign goes
  out by being scheduled and picked up by the cron, which means a mis-click
  is always undoable with Unschedule right up until it sends. The cron runs
  every 5 minutes, so "send it now" is "schedule it a few minutes out". The
  editor's Send as field went with it (one verified sender: nothing to
  choose). The Audience field went with it too at the time, then came back
  2026-09-06 as a real segment picker — see below.
- **A newsletter can target a segment, not just the whole audience** (added
  2026-09-06). `newsletters.audience` was a dead column until now — every
  row already carried `'subscribers'` (the migration's default, never
  changed since the original "Send as/Audience" fields were removed
  2026-08-14) — so this reuses it rather than needing a new migration.
  Three values, `NewsletterSegment` in `lib/newsletter-segment-types.ts`:
  `subscribers` (everyone, the untouched default), `ticket-purchasers`
  (Signal buyers) and `subscribers-not-ticket-purchasers`. The picker lives
  in the editor's Settings card ("Send to"), editable any time the campaign
  isn't `readOnly` (same gating as Subject/Preview text), with a live count
  fetched via `previewSegmentCount` in `actions.ts` as the selection
  changes.
  - **Split across three files on purpose, to keep a server-only module out
    of the client bundle.** `lib/newsletter-segment-types.ts` is pure data
    (the type, the label map, the `asNewsletterSegment` guard) with no
    `server-only` and no Supabase/Humanitix imports, so `NewsletterEditor.tsx`
    (a client component) can import it directly. `lib/segment-audiences.ts`
    (`import "server-only"`) re-exports those same three plus the real
    logic: `getTicketPurchaserEmailsCached` (Humanitix, cached 5 min via
    `unstable_cache`, same `/signal/i` event lookup `lib/ticket-summary.ts`
    uses for stock counts) and `resolveNewsletterSegmentEmails` (turns a
    segment into its email list, or `null` for "subscribers" meaning "no
    segment needed"). Both Quick Compose's own "Ticket purchasers" audience
    (`app/admin/emails/audiences.ts`) and this feature read the same cached
    Humanitix fetcher, so the two agree on who counts — see the Quick
    Compose extras bullet below for how that audience differs in one
    respect (it does not filter out unsubscribed addresses; a real
    marketing segment must).
  - **The actual targeting happens in `sendCampaign` (`lib/mailchimp.ts`),
    which builds a throwaway Mailchimp static segment from the resolved
    email list** (`POST /lists/{id}/segments` with `static_segment`), points
    the campaign at it via `recipients.segment_opts.saved_segment_id`, and
    deletes the segment again (best-effort) once the send is accepted.
    **Mailchimp itself is the compliance boundary here, not this code**: an
    address in that list that isn't an actual subscribed Mailchimp member
    (or is unsubscribed) is silently excluded from the segment — a ticket
    buyer who never subscribed to the newsletter will never receive a
    segmented campaign, by design. If the resulting segment has zero
    members (nobody in the list is actually subscribed), `sendCampaign`
    deletes it and throws rather than "sending" to nobody; `sendNewsletter`'s
    existing catch-all reverts the newsletter to `scheduled` for that, same
    as any other pre-send failure.
  - **The non-Mailchimp Resend fallback path also honours the segment**
    (filtering the `subscribers` table query by the same resolved list)
    even though in practice this path only ever runs locally/dev without
    `MAILCHIMP_API_KEY` set — a chosen segment should never be silently
    ignored just because the fallback took over.
  - `sent_count` on a segmented send is the Mailchimp segment's own
    `member_count` from the creation response (the real number of
    subscribed members it could actually reach), not the raw candidate list
    length or the whole-audience count.
- **GIF block replaced the video block; the logo is optional; images start
  full width** (2026-11-13). Email can't play video, so `gif` is an image that
  animates (never sent through the crop endpoint, which would freeze it).
  `validateBlocks` migrates any stored `video` block into a `gif` (thumbnail
  becomes the picture, link kept), so no data migration. The header wordmark
  is hidden by a `{ type: "logo", show: false }` MARKER kept first in the
  blocks array, not by a column: that way the newsletter, flow steps, Quick
  Compose, templates and every send path pick it up with no plumbing. No
  marker means shown, so every older email keeps its logo. Always use
  `logoShown` / `contentBlocks` / `setLogoShown`; any "is this email empty"
  check must count `contentBlocks`, or a lone marker passes as content. The
  canvas pins a Logo row above the blocks (show/hide only, never moved or
  duplicated). New image and GIF blocks default to `"full"` width; column
  images stay 100%. The same marker carries **Section padding**
  (`padding: false` drops the 18px gap under every block so images stack
  flush, and the 12px above the footer too; `sectionPadding` / `setSectionPadding`). It is written only when
  something differs from the default, and the canvas row is labelled "Logo
  and spacing".
- **One block editor drives all rich email.** Blocks (header, text, image,
  columns, button, gif, divider) are defined in `lib/newsletter-blocks.ts`,
  edited with `app/admin/_blocks/BlockCanvas.tsx`, and rendered server-side by
  `lib/newsletter-render.tsx` (React Email). `columns` is a container (2 or 3
  columns, width ratios + vertical align) holding a stack of curated children
  (text, image, button) per column; buttons carry a colour theme (incl. a
  gradient) and a solid/outline style; images add a full-bleed width; most
  top-level blocks take an optional standout background tint. `divider` has
  four looks (hairline, accent bar, 70% short line, X mark) in three colours
  (soft, ink, red), defined in `DIVIDER_STYLES`/`DIVIDER_COLOURS` and drawn
  by `DividerView` in the renderer; both fields default to the original
  full-width hairline, so dividers saved before the options existed render
  unchanged. The X mark is a three-cell React Email `Row` (a real table) so
  Outlook can be trusted with it, and the ink colour carries an
  `e-rule-ink` class that flips it light in dark mode, where near-black
  would vanish. **Alignment splits by block type.** A header carries an
  optional `align` (left / centre / right), stored only when it is not left,
  since it has no toolbar of its own. Text aligns **per paragraph** instead,
  from the rich text toolbar's own justify buttons, which write
  `text-align` straight onto the paragraph the cursor is in; `align` still
  exists on text blocks and text column children as the block default, but
  nothing sets it any more (a text block briefly had a block-level picker on
  2026-08-19, so a draft from that day can carry one, and the renderer still
  honours it). Two things make that work,
  both load-bearing:
  - **`styleRichBodyForEmail` MERGES its inline styles into an existing
    `style` attribute** rather than prepending a second one. With two
    `style` attributes a browser keeps only the first, so the old blunt
    `<p` to `<p style="margin:0 0 14px"` replacement silently threw the
    alignment away. Verified: a `<p>` with duplicate style attributes
    computes `text-align: start`.
  - **A line typed with no paragraph around it gets wrapped in a bare
    `<div>`** when it is aligned (that is what execCommand does), so `div`
    is in the list of tags that receive the paragraph margin, or that line
    would lose its spacing.
  The subject-line preview field is labelled **Preview text**
  in the UI; the column and every internal name is still `preheader`. The canvas
  reorders by drag handle (arrows kept for a11y). `validateBlocks` is the safety
  net: it drops unknown types and migrates any legacy `twoColumn` block to
  `columns` and drops the retired `countdown` on load, so old stored drafts keep
  working with no migration. The newsletter, the subscriber-flow steps, and
  Quick Compose all use it. The
  renderer's `unsubscribeUrl` is optional: newsletters and flow steps pass it
  (compliance footer), Quick Compose omits it (ad-hoc recipients have no
  tokens). Keep multi-part JSX text as single string expressions in the
  footer: React Email separates adjacent text nodes with HTML comments and
  some mail clients eat the whitespace at that boundary.
- **A columns block can choose the order it stacks in on a phone**
  (`mobileOrder`: `asShown` default / `imageFirst` / `reverse`, resolved by
  `stacksReversed` + `stackOrder` in `lib/newsletter-blocks.ts`). Undefined
  means unchanged, so every columns block saved before this stacks as it did.
  - **It works by emitting the columns BACKWARDS with `direction: rtl` on the
    row**, and that is the whole mechanism: stacked cells follow markup order,
    side-by-side cells follow reading direction, so reversing the markup
    reorders the phone while the rtl puts desktop back exactly where the
    author left it. Verified in a browser at 900px and 375px. Deliberately
    NOT the duplicate-and-hide approach (two copies of the row, each hidden
    at one width): one copy cannot fall out of sync with the other, and no
    client can end up showing both.
  - **Only a reversal is available, so `imageFirst` is not always
    expressible.** Two columns can always honour it. Three can only when the
    image is last, since reversing an image in the middle just moves it to
    the middle of the other end. That case falls back to `asShown` rather
    than shuffling into an order nobody asked for, and the editor prints the
    resolved stacking order underneath the picker so it is visible rather
    than a silent no-op.
  - **Gutters key off the DESKTOP position, `nl-col-last` off the STACK
    position.** `padding-left`/`padding-right` are physical and do not flip
    with `direction`, so they follow the column's desktop index; the
    bottom-spacing class has to follow markup order, since that is what the
    phone stacks. Reversing swaps which index is which, so they are computed
    from two different numbers on purpose.
- **Email dark mode is one rule list, emitted three ways** (`DARK_RULES` in
  `lib/newsletter-render.tsx`). It is `[selector, declarations]` pairs rather
  than a CSS string because the same list has to go out inside
  `@media (prefers-color-scheme: dark)`, again prefixed with Outlook.com's
  `[data-ogsb]`/`[data-ogsc]` dark-mode attributes, and a third time bare for
  the admin's pinned preview. Hand-written as a string, the two that existed
  before had already drifted: the Outlook mirror was missing `.e-rule`. Add
  anything new to the list rather than writing a rule by hand.
  - **`previewScheme` (RenderOptions) is PREVIEW ONLY.** `"dark"` drops the
    media query and applies the rules unconditionally, `"light"` leaves them
    out entirely (so an admin on a dark-mode machine still sees the light
    version). A real send must leave it undefined or the email carries one
    scheme's colours to every reader regardless of their device. The three
    `preview*` server actions (`previewNewsletter`, `previewCompose`,
    `previewStep`) take it; nothing on a send path does, test sends included.
  - **A toggle in the preview is the only way to see the other half.** Dark
    mode is a media query inside the document, so it follows the viewer's OS
    and nothing outside the iframe can override it: the toggle re-renders on
    the server rather than switching a class. `SchemeToggle.tsx` is shared by
    `PreviewModal` (pop-up) and `PreviewPane` (flow editor's side panel).
  - **A button flips too, and a near-black one INVERTS.** `buttonPaletteDark`
    maps each theme to what it becomes on the dark card: Ink and Deep red go
    to a LIGHT fill with dark text, because darkening a near-black button on a
    #1c1a18 card leaves a dark shape with only its label showing. That was the
    reported bug. Red solid is left alone (vivid on both surfaces); only its
    outline, which is red-on-background, lifts to `ACCENT_DARK`. The classes
    are per theme AND variant, since a solid and an outline of one colour flip
    differently. The theme is LOWERCASED in the class, so `redDeep` is
    `.e-btn-reddeep-s`: grepping the camelCase name finds nothing.
  - **Block background tints flip from `BLOCK_BACKGROUNDS.darkSwatch`**, so
    the editor swatch and the rendered email read from one place. The pickers
    draw a split light/dark swatch off the same values: the pairing is the
    feature, so it is shown rather than described.
  - **`<Body>` alone does not paint the page surround.** React Email's Body
    renders an inner table cell that copies the body's inline style but NOT
    its className, so cream sat around the card on a dark device while
    everything else had flipped. The outer `Section` carries `e-bg` too, which
    covers it. Don't remove that class thinking it duplicates the body's.
- **Bulk email is batched on purpose.** `sendBulkEmail()` and
  `sendBulkEmailPersonalized()` send via Resend's batch endpoint in chunks
  of 100 with a paced per-recipient fallback. Do not replace with a naive
  per-recipient loop: Resend rate-limits at 2 req/sec and the old loop
  silently dropped everyone after the first ~2. Same trap in reverse: call
  these helpers ONCE with the whole recipient array; never call them inside a
  per-recipient loop (passing a one-element array each iteration re-creates the
  exact per-request storm the batching exists to prevent, and quietly drops
  sends on a big list). Build the full messages array, send once, then act on
  the returned per-recipient results.
- **`/speakers` is retired (2026-08-16). Speaker bios open in place.**
  There is no speakers index any more: `/speakers` and `/speakers/[slug]`
  redirect to `/talks` (`next.config.js`), and a speaker is now a
  `?speaker=<slug>` view on whatever page shows their card. The machinery is
  `components/SpeakerLineup.tsx`, a client provider that owns the modal, the
  prev/next cycling and the URL sync (`replaceState` on the CURRENT pathname,
  so the same component works on any page). Wrap any set of speaker cards in
  it and the cards inside become buttons. It works by React context rather
  than rendering the cards itself, because the four places that show a lineup
  all have their own markup: the event-page grid, the flagship carousel,
  Signal's dark teaser (`app/signal/SignalSpeakerCard.tsx`), and `/talks`
  (where TalkModal's "More about the speaker" opens it). **A card outside a
  lineup renders as plain content, not a dead link** — so if bios stop
  opening, the missing `<SpeakerLineup>` wrapper is the first thing to check.
  Event pages must fetch via `getSpeakersWithTalksForEvent` (not
  `getSpeakersForEvent`) or the modal has no talk video to show. Speakers are
  deliberately absent from `sitemap.ts`: a query-string view of a URL already
  listed is noise.
- **Every event page ends with the same live "recent events" band**
  (`components/RecentEvents.tsx`): the three most recent past events straight
  from `cms_events`, with the current one excluded. The point is that marking
  an event Past in `/admin/events` updates every event page at once, so
  nobody maintains a hardcoded list. Wired into the generic
  `/events/[slug]` template AND each bespoke page, since those inherit
  nothing. `variant="inline"` on `/signal` only, because that page is already
  dark and a second background would stack. **Adding a bespoke event page?
  Add the band to it by hand**, same as the photo teaser.
- **Events are CMS content** (`cms_events`) edited at `/admin/events`. Public
  consumers (`/events`, `/salons`, the home page) fall back to static content
  (`lib/data.ts`, `FALLBACK_EVENTS`) if Supabase is unreachable, so the site
  never breaks.
- **The public header nav is static, defined in code** (`lib/nav-fallback.ts`,
  consumed by `components/Nav.tsx` via `getNavConfig()`). To change a header
  menu, edit that file. The one dynamic piece is the "Upcoming" menu, filled
  from announced events (`status = announced` + `show_in_nav`) so publishing an
  event in `/admin/events` keeps the header in sync. Nav caching is
  `unstable_cache` tag "nav" (revalidate 300); `/admin/events` actions
  revalidate it. There is no nav admin and no `cms_nav_*` tables in code (the
  old `/admin/navigation` editor was removed 2026-07-19). Nav.tsx also renders
  an always-present `sr-only` link list so the mega-menu's destinations are in
  the SSR HTML for crawlers and assistive tech (the visual menu mounts its
  links only on hover/click).
- **The form admin pages live in one hub** at `/admin/forms` (registry
  in `app/admin/forms/registry.ts`, slugs: youth-futures, student-speaker,
  talk-night, nominations, volunteers, sponsors, contact). The old routes
  redirect. Admin sidebar config is the single source
  `app/admin/nav-config.ts` (consumed by AdminShell and the dashboard).
  A registry entry flagged `archived: true` (currently talk-night) stays
  routable with its rows intact but drops out of the dashboard chips, the hub
  tile grid and the per-form tab bar. Those three surfaces read the exported
  `VISIBLE_FORMS` (archived filtered out), not `FORM_REGISTRY`. Retire a form
  by setting the flag; un-retire by removing it.
- **Admin is workspaces, with a horizontal tab bar** (2026-10-16). `NAV_GROUPS`
  in `app/admin/nav-config.ts` is the single source: Home, Events, Comms,
  Partners, Inbox, Library, Settings. The rail (`AdminShell.tsx`) lists them;
  inside one a tab bar lists its pages. `workspaceForPath()` maps a path to its
  workspace and is what the access guards use. Comms and Library have an
  Overview landing page at `/admin/w/<key>`; Events and Inbox land on their first
  page; Partners lands on Sponsors; Settings on Access. Home (`app/admin/page.tsx`)
  and the Comms dashboard read live numbers via `lib/admin-stats.ts`.
- **Admin revision, 2026-10-18 (read this before touching the admin).**
  - The rail collapses (icon beside the logo, remembered in `localStorage` key `adm-rail`);
    `html { scrollbar-gutter: stable }` stops pages jumping when a scrollbar appears.
  - **No side preview in editors.** `adm-editor__side` is hidden in CSS; the Preview button in
    the action bar opens the render. The message is edited as **email-shaped blocks**
    (`_blocks/BlockCanvas.tsx`): every block is always open and drawn like the email
    (heading is a big input, text is the rich editor, button is a styled button); an
    "Options" button per block toggles its settings instantly (no expand animation).
  - **Library is now "Resources"** (workspace key stays `library`, because the key is stored in
    `cms_admins.workspaces`). Tabs: Overview, Logos and branding (`/admin/brand`), Templates
    (`/admin/brand/templates`), Images, Documents. The Studio is gone: backgrounds, banners and
    signatures are templates (`Studio.tsx` with `fixedKind`), the PowerPoint deck is
    `DeckTemplate.tsx`, the social-post graphic editor (`CreativeStudio`) lives only in Socials.
  - **Images = the event photo library** (`event_photos`), not site images. The old image
    manifest script was removed.
  - **Tickets shows only the campaign on sale** (next upcoming Humanitix event); past events
    live on the Events page. Demographics is inline. Presentation is `tickets/TicketsView.tsx`.
  - **Talks and speakers share one layout** (`talks/ArchiveToolbar.tsx`: search, year, list/grid).
  - **Newsletter, Subscribers and Welcome flow are three tabs** in Comms; campaign rows show a
    title, last updated, and preview/duplicate/delete.
  - **Media list**: the Apollo list builder, the release composer and the "prospect" status were
    removed. `lib/apollo.ts` stays for the retired partners CRM only.
  - **Sponsors**: `cms_sponsors.is_current` (current or past) and `sponsor_files` (migration
    `20261018_sponsor_roster_files.sql`, apply by hand). Logos sit on a tile that turns black
    behind a pale logo. The public `/signal` and `/sponsors` still render the fixed list in
    `lib/signal-links-partners.ts`, so removing a sponsor from the roster never changes the
    Signal page.
  - Fields are rounded rectangles (16px), never pills, across the public site and admin.
- **Admin editors share one layout.** `adm-editor` + `adm-editor__grid` (form left,
  live `PreviewPane` right from 1280px) + `adm-actionbar` (sticky bottom bar). Grid
  children need `minmax(0, 1fr)` columns and `min-width: 0`, or a wide control (a
  segmented switcher) pushes a column past its edge: that bug shipped once. The
  newsletter has ONE switcher (`NewsletterNav`: Campaigns, Subscribers, Welcome flow)
  rather than a hub of tiles; `/admin/newsletter` redirects to Campaigns.
- **No live Humanitix sync into attendees** (removed 2026-10-25; attendee lists are saved
  by hand; Signal and 2050 tickets sit raw in `event_ticket_records`).
- **The Partners workspace is a tracker plus the roster.** `/admin/sponsorship` (table
  `sponsorship_pledges` + `sponsorship_goals`) replaced the old CRM for new work; the
  old `/admin/partners` code remains routable but is out of the nav.
- **Events are READ-ONLY in the admin.** Will wants event pages, hero images,
  links and menu entries changed through code and SQL migrations (each event
  page is a bespoke build). `/admin/events` lists events with Submissions,
  Attendees, Feedback, Impact report and Demographics tools, shown blocked out
  when unavailable. `EventForm.tsx`/`actions.ts` remain on disk but nothing
  imports them. Do not rebuild an event editor without asking.
- **The old Partners CRM page is retired from the nav** (still routable at
  `/admin/partners`). A simpler 2027 partner tracker (commitments and total
  fundraising) is planned; do not extend the old one.
- **Admin sign-in is by password, with per-access workspaces.** (Replaced the
  two-level magic-link model on 2026-10-16/17.) Each access is a shared Supabase
  Auth user plus a `cms_admins` row (`shared`, `label`, `workspaces`). Create,
  change and remove them at Settings > Access; that calls the `create_admin_access`
  / `update_admin_access` / `delete_admin_access` SQL functions (migration
  `20261017_admin_access_workspaces.sql`, apply by hand), so there is no service
  key in the app. Login (`app/admin/login/page.tsx`) fetches the account list from
  `admin_access_logins()` and tries the typed password against each.
  - **Enforcement is path-based and fails closed.** Middleware sets an
    `x-pathname` request header; `requireAdmin()` and `requireFullAdmin()`
    (`lib/cms-auth.ts`) map it to a workspace with `workspaceForPath()` and send a
    partial sign-in to `/admin?denied=1` unless that workspace was granted. A
    server action posts to its own page, so it inherits the page's workspace.
    `requireFullAdmin()` additionally refuses API routes for a partial sign-in.
  - **Any new page belongs in a workspace in `nav-config.ts`**; a path in no
    workspace is full-access only. Keep the guard and the nav in agreement.
  - Never commit real passwords. `20261016_admin_password_accounts.sql` in the repo
    has placeholders; the filled copy lives only on Will's machine.
- **`/admin/calendar` is the Community overview**, second in the group after
  Quick email. Four Mon to Sun weeks (`?start=<Monday>`, prev/next are plain
  links so the page stays a server component) showing scheduled social posts
  (`social_posts`, anchored on `posted_at ?? publish_at`), newsletter
  campaigns (`newsletters`, `sent_at ?? scheduled_at`) and a read-only band
  for `cms_events.starts_at`. Two queries per table rather than one `.or()`,
  merged by id. **Everything buckets by Sydney local date**, never UTC
  (`app/admin/calendar/dates.ts`: day keys are plain `YYYY-MM-DD` strings
  stepped with `Date.UTC`, so DST can't shift a cell and a 9pm post can't
  land on tomorrow). The previews are the existing `RowPreviewButton`s from
  socials and newsletter, so a post previews here exactly as on its own list
  page. Below `md:` the grid is replaced by an agenda list; seven columns on
  a phone is unreadable.
  - **Chips are coloured by TYPE, not status** (`TYPE_CHIP` in
    `CalendarBoard.tsx`): newsletters red, socials green, notes grey. That is
    what makes the month scannable, and it is what Will asked for. The cost
    is that the grid no longer separates draft from scheduled by colour, so
    a draft is drawn with a dashed outline and lighter fill (`DRAFT_TINT`),
    and the popover still shows the untouched `STATUS_CHIP`/`STAGE_CHIP`
    pills. A legend under the toolbar explains the three colours; don't drop
    it, three unexplained tints are a puzzle rather than a shortcut.
  - **Notes (`calendar_notes`, migration `20260818_calendar_notes.sql`) are
    deliberately inert.** Date, title, optional description, nothing else.
    No foreign key to a post, newsletter or event, and no reader outside
    this page, so a note can never disturb something scheduled to go out.
    Both admin levels can read and write them (`requireAdmin()`, not
    `requireFullAdmin()`, matching the page itself).
    - **`day` is a plain `date` column, not a timestamptz.** Everything else
      on the board is an instant that must be bucketed into a Sydney day
      key; a note has no time, so a bare date keeps it out of that
      conversion entirely and it cannot drift a day either way. Query it
      with the day keys (`gte(startKey)`/`lte(endKey)`), never the ISO
      bounds used for the other tables.
    - Notes sort last within a day, are appended after the time sort, and
      are excluded from the "N scheduled items" count.
    - The popover swaps Preview/Open for Edit/Delete. `NoteDialog` sets
      `role="dialog"` for the same reason the preview modals do: the
      popover stands down from all its dismiss paths while one is on
      screen, and without it the first click inside the dialog would close
      the popover and unmount the dialog mid-edit. It sits at z-[60],
      above the popover (z-45).
    - **`deleteNote` selects the deleted rows and treats zero as a
      failure.** An RLS-blocked delete returns no error and no rows, which
      is exactly how an admin delete silently no-opped for weeks once
      before. The board surfaces that message rather than appearing to
      work.
  **Three things in the chip popover are load-bearing, each from a real bug:**
  - It renders **once at board level and portalled to the body**, never
    inside the chip. Both preview modals `createPortal` into `document.body`,
    so a modal opened from inside the popover sits OUTSIDE the popover's DOM
    subtree; the outside-click handler then reads every click in the modal as
    "outside", closes the popover, and unmounts the modal with it. That was
    "Preview does nothing".
  - **Every dismiss path stands down while a `[role="dialog"]` is on screen**
    (outside mousedown, Escape, scroll, resize). A React `stopPropagation`
    inside those modals cannot help: these are native listeners on document
    and window. The scroll guard matters on its own, or scrolling inside the
    newsletter preview's own scroll container unmounts it.
  - **z-45, deliberately.** Above the page, BELOW both preview modals. Note
    the two modals sit on different layers (`PreviewModal` is z-50,
    `PostPreview` is z-70), so a popover between them looks fine on socials
    and broken on newsletters. Anything new that must sit under a preview
    has to clear z-50, not z-70.
  - **Drag-and-drop rescheduling, desktop grid only** (2026-08-25,
    `@dnd-kit/core` + `@dnd-kit/utilities` — the first real npm dependency
    added to this admin; Leaflet's CDN-load pattern was deliberately NOT
    reused here because a smooth, accessible drag needs the real library,
    not a hand-rolled one). Drag a future note, social post or newsletter
    onto a different day; the TIME never changes, only the day. The mobile
    agenda list is NOT draggable on purpose — it's a vertical stack of
    day-groups below `md:`, with no spatial "drop onto this day" target the
    way grid cells have, so `DndContext` wraps only the desktop grid.
    - **`canDrag()` gates by day AND terminal status**
      (`item.day < today` → not draggable; a posted/sent/sending item →
      not draggable either, checked again server-side in
      `moveCalendarItem`), and `DayCell`'s `useDroppable` is `disabled` for
      any day before today — so a drag can start in the past and it simply
      won't, and nothing can be dropped INTO the past either.
    - **The day moves, the time doesn't, via
      `applyDayKeepingSydneyTime()`** (`dates.ts`): reads the item's
      current Sydney wall-clock time, then reconstructs an instant on the
      target day at that same wall-clock time — timezone-aware (uses
      `Intl` to read the actual Sydney UTC offset at the target date, with
      a one-step fixed-point correction for the rare case a drag lands
      exactly on the AEST/AEDT transition day), not a naive `+/- 24h`,
      which would drift an hour across a DST boundary. A note has no time
      to preserve, so its move is just `day = newDay`.
    - **Optimistic via `useOptimistic`**, same pattern as
      `EventsTable.tsx`'s delete: the board repaints the instant a chip is
      dropped, then the server action (`moveCalendarItem` in
      `actions.ts`) confirms or rejects; a rejection (past, or already
      sent — re-checked fresh server-side, since a send can complete
      mid-drag) surfaces as a small red banner rather than silently
      reverting with no explanation.
    - **A plain click still opens the popover.** `PointerSensor`'s
      `activationConstraint: { distance: 6 }` is what makes this work: a
      drag only "activates" past a 6px pointer movement, so a stationary
      click's `onClick` fires normally and dnd-kit never intercepts it.
      This is the whole reason `useDraggable`'s `listeners` can be spread
      onto the SAME button that already has `onClick={onOpen}` — no
      separate drag handle needed.
    - **`ChipVisual` is the chip's look, factored out so the `DragOverlay`
      shows the exact same thing being dragged**, not a generic ghost —
      `Chip` (the in-grid button) and the overlay both render it.
- **Status is derived, stage is chosen.** Socials and newsletter campaigns
  both split "where is this in its lifecycle" from "how finished is it".
  Lifecycle status is never picked by hand any more: a social post with a
  **schedule date** (the `publish_at` column, labelled "Schedule date" in the
  editor) is Scheduled (computed by `statusFor` in
  `app/admin/socials/shared.ts`, applied on every save), a newsletter is
  Scheduled once it has a schedule, and Posted/Sent is reached by the thing
  actually happening. What a human sets is `stage`: early draft / needs
  polish / ready (`app/admin/stages.ts`, column `stage` on both tables,
  migration `20260814_draft_stages.sql`). Both list pages `select("*")`
  rather than naming columns, so a missing `stage` column (migration not yet
  applied) can't empty the list. The socials run sheet is gated on
  `stage === "ready"`, not on the tab. **Clear scheduling** on the post editor
  (`clearSchedule` in `app/admin/socials/actions.ts`) wipes `publish_at` and
  drops the post back to Drafts immediately; it still routes the new status
  through `statusFor` rather than hardcoding "draft", so it can't drift from
  what a save would produce, and it no-ops on a posted post because Posted is
  terminal.
  - **The Drafts tabs GROUP by stage** (2026-08-20): ready to schedule,
    then needs polish, then early draft, each under a quiet heading, so the
    top of the list is what could go out today. Order and bucketing are
    `STAGE_ORDER`/`groupByStage` in `app/admin/stages.ts`, kept beside the
    stage data itself; the heading is `app/admin/StageHeading.tsx`.
    - **Only the Drafts tabs group**, because stage isn't even displayed on
      Scheduled/Sent rows — grouping those would sort by an invisible field.
    - **`StageHeading.tsx` carries no `"use client"` directive on purpose.**
      It's pure presentation, so the server socials page and the client
      `CampaignsList` can both import it. Same fix pattern as
      `newsletter/campaigns/shared.ts`; don't "helpfully" add the directive.
    - The per-row stage chip is suppressed inside a group (it would just
      repeat its own heading) and empty stages render no heading at all.
      A null/unknown `stage` buckets into early via `asStage`, so a
      pre-migration row can never drop out of the list.
  - **The stage picker only shows on a draft, as of 2026-08-18.** Once a post
    or campaign is Scheduled or Posted/Sent, the content is treated as
    finalised, so `stage === "draft"` (not `!readOnly`) gates the picker in
    both `PostEditor.tsx` and `NewsletterEditor.tsx`. A scheduled item still
    shows a one-line "editing that again needs Unschedule/Clear scheduling"
    note in its place.
  - **A posted social post is fully locked, same day.** `PostEditor.tsx`
    swaps the whole editable form for a read-only view once
    `post.status === "posted"`: no inputs, no Save, the media grid drops to
    view + Download only, and the "Get it out" run sheet is replaced by a
    read-only Published summary (per-channel result + permalink, same data,
    `resultFor`). The way out is **Duplicate to drafts**
    (`duplicatePost` in `app/admin/socials/actions.ts`), which copies the
    post and its media into a new draft with stage reset to early. A sent
    newsletter was already `readOnly` (inputs disabled); it now also gets a
    **Duplicate to draft** button inside the editor itself (previously only
    on the campaigns list), reusing the existing `duplicateNewsletter`
    action.
- **Socials matches the newsletter campaigns status model.** `/admin/socials`
  (`social_posts` + `social_post_media`, migration `20260719b`; connections +
  results in `social_connections`/`channel_results`, migrations `20260809*`/
  `20260810*`; status aligned to Draft/Scheduled/Posted in `20260811_social_status_align.sql`)
  uses the same three-status shape and `?tab=` tab bar as
  `/admin/newsletter/campaigns` (no separate "needs changes" review status —
  `status_note` is now a plain, always-editable Notes field, not gated to a
  status). **Per-channel captions are opt-in per channel**, not one global
  toggle: "Select a channel to modify the caption for" offers a chip per
  channel the post is going to, and only a picked channel renders a textarea.
  The usual case is a LinkedIn version for link posts. Unpicking a channel is
  how you delete its version: the `caption_<id>` input stops existing, so the
  next save writes it away. Don't reintroduce hidden inputs for unpicked
  channels or that deletion path silently breaks. A Scheduled channel that has been synced from Buffer
  (`lib/buffer-social.ts`) publishes on the cron when its date arrives, and
  also gets a real **Publish** button with a phone-mockup preview confirm for
  sending it early. Both routes go through `publishChannel` in
  `lib/social-publish.ts` and both use `mode: shareNow`: **Buffer's own
  scheduling (`customScheduled` + `dueAt`) is deliberately not used**, so a
  post exists in one place only and Unschedule never has to reach into Buffer
  to cancel something. An unconnected channel falls back to the
  original manual run sheet (copy caption, post by hand, mark Posted) — keep
  that fallback framing for any channel that isn't synced.
  - **Buffer's per-channel `metadata` differs per network, and the only way
    to learn it is to publish and read the error.** It is validated at
    publish time, not when the draft is built, so a wrong shape shows up as
    a failed publish with nothing wrong on screen. `metadataFor` in
    `lib/buffer-social.ts` is a switch over the three, each verified against
    a real send on 2026-08-18:
    - **Facebook**: `{ type: "post" }` and nothing else. Always `post`, never
      `reel`, because a Facebook Reel carries constraints nothing here
      enforces (vertical, capped length) and a landscape recap cut would be
      rejected as one.
    - **Instagram**: `{ type, shouldShareToFeed }`. **`shouldShareToFeed` is
      `Boolean!`, required even for a plain photo post**, and we send `true`
      so a Reel lands on the profile grid rather than only the Reels tab.
      `type` is `reel` for a video and `post` otherwise, which is the rule
      `mediaAddError` already enforces (Instagram publishes video as a Reel;
      a post is one video or images, never both).
    - **LinkedIn**: NO metadata at all. `LinkedInPostMetadataInput` has no
      `type` field, and sending one fails the post. The key is omitted
      entirely rather than sent as an empty object.
    Two wrong guesses got shipped before this settled: first "only Instagram
    needs a type" (Facebook fails the same way), then "so every network
    does" (LinkedIn has no such field). **Do not infer a fourth network's
    shape from these three** and do not assume a shared interface across
    them: add it, let it fail once, and read what Buffer says.
  - Stories are deliberately never sent on any network. Nothing in the admin
    models a post that vanishes after 24 hours: it would need its own
    lifecycle, and "Posted" would stop meaning what it means everywhere else.

- **Social posts take video as well as images** (migration
  `20260817_social_media_video.sql`). `social_post_media.media_type` is
  `image` or `video`; **`image_url` holds the video URL too**, rather than a
  second nullable column every reader would have to coalesce. Rows written
  before the migration have no column at all, so always go through
  `mediaType()`/`isVideo()` in `app/admin/socials/shared.ts`, never read
  `media_type` directly.
  - **A post is either ONE video or a set of images, never both.** That is
    Instagram's rule (a single video publishes as a Reel; it won't take a
    video beside photos). Enforced three deep: `mediaAddError()` in the
    editor before the file is even uploaded, again in `addMedia`, and a
    partial unique index in Postgres. Don't relax one without the others.
  - Buffer's `assets` array takes exactly one of image/video per entry;
    video is `{ video: { url, metadata: { thumbnailOffset } } }`. The offset
    is 1000ms, not 0, because frame zero is often black. **Buffer fetches the
    URL when the post goes out, not when it is created**, so the media must
    stay public and permanent: our `cms-uploads` URLs are, don't swap them
    for signed or expiring ones.
  - **The `cms-uploads` bucket needs two settings changed for video, and
    either one alone still blocks it**: `video/mp4` + `video/quicktime` added
    to the allowed MIME types (the bucket enforces an allowlist and the
    browser sends the file's own type, so `.mov` is refused without it), and
    the file size limit raised to at least `VIDEO_MAX_BYTES` (50MB, vs 8MB
    for images). Both fail at the storage layer with Supabase's own message,
    not ours, so check the bucket before the code when an upload errors. The
    Creative studio is image-only and hides itself on a video post.
- **`components/GalleryPicker.tsx` is a self-contained gallery photo picker**
  (fetches `cms_events` + `event_photos` straight from the browser client —
  both public-read RLS, so no server action or prop-threading needed). Wired
  into `app/admin/ImageUploadField.tsx` (covers every one of its call sites:
  newsletter image/video-thumbnail/column-image blocks, Speaker/Event/Team
  forms) and into the Creative studio's photo step
  (`components/team-brand/CreativeStudio.tsx`). Any new image picker should
  reuse `ImageUploadField` rather than building its own upload UI, to get
  this for free. Two behaviours inside it:
  - **Events are collapsible rows, closed by default.** Not just tidier:
    a closed row renders no thumbnails at all, and one gallery is 280 photos,
    so opening the picker no longer fires hundreds of image requests. Photos
    also load `lazy`.
  - **Used photos are tinted and badged** (megaphone for socials, envelope
    for email), with a tooltip naming the drafts. That mark is **derived on
    every open, never stored**: `lib/photo-usage.ts` (server-only, service
    client) walks `social_post_media` (`image_url` and `source_image_url`,
    so a studio graphic still credits the event photo behind it), plus the
    block JSON of `newsletters` and `subscriber_flow_steps`, and intersects
    the URLs it finds with `event_photos.url`. Nothing writes a flag, so
    deleting a draft clears its marks by itself and no delete path needs a
    cleanup hook. Do not "optimise" this into a stored `used` column: the
    self-clearing behaviour is the whole point. Quick Compose sends
    (`email_sends`, HTML bodies, one row per recipient) and the two saved
    template tables are deliberately NOT scanned; add them to
    `getPhotoUsage()` if that changes. Marked photos stay fully selectable.
    The feed is `app/api/photo-usage/route.ts`, a route rather than a direct
    browser query because the picker also runs on the unauthenticated
    `/team-brand`, where an admin-RLS query would silently return empty:
    signed-in admins get full detail, everyone else gets the marks with
    titles stripped. A failed fetch just means no marks, never a broken
    picker.
- **`RESEND_FROM` must be a verified `tedxnewy.com.au` sender** (prod uses
  `noreply@tedxnewy.com.au`). The `onboarding@resend.dev` fallback gets
  spam-filed.
- **Email errors are swallowed on form routes** (a send failure must not
  break a submit). The newsletter/flow pipelines do NOT swallow; they record
  results. Source of truth for delivery is Resend's log at
  `/admin/emails/history` and Mailchimp's campaign reports.
- **Email Resend refuses is parked and retried, not lost** (2026-10-20,
  `lib/email-outbox.ts`, migration `20261020b_email_outbox.sql`, hand-applied).
  Resend's free plan allows 100 emails a day (UTC day, resets about 11am
  Sydney) shared by everything the site sends, and answers 429 past it. A 429
  or 5xx on a form notification, confirmation, Quick Compose send or welcome
  flow drip is queued in `email_outbox` and the 5-minute cron
  (`processEmailOutbox`) sends it once Resend accepts mail again, with an
  idempotency key per email. Other 4xx errors (bad address) are not queued.
  Without the table everything behaves as before.
  - **Queueing is opt-in per caller, because some already retry themselves.**
    `sendBulkEmailPersonalized` takes `{ queue: true }`; only the welcome flow
    drip batch passes it. The instant welcome email (the ledger releases its
    claim and the cron retries it) and the ticket-holder Resend follow-up
    (`sendViaResend` in `lib/newsletter-send.ts`, capped at 90 a run by
    `resendSendCap()`, `RESEND_DAILY_LIMIT` overrides) must not, or they would
    send twice.
  - A queued Quick Compose failure keeps `status = failed` in `email_sends`
    but its error gains "(queued, will retry automatically)".
- **Unsaved-changes guard is shared.** `app/admin/useUnsavedGuard.ts` holds
  both halves (a `beforeunload` handler, and a capture-phase document click
  listener that catches in-app anchor clicks before the router sees them,
  since Next's `<Link>` gives no cancellable navigation hook). The newsletter
  builder and the socials post editor both use it; give any new admin editor
  the same treatment rather than letting a back click drop edits.
- **Dates are picked with `app/admin/DateTimePicker.tsx`, not native inputs.**
  The browser `datetime-local` / `date` controls looked nothing like the rest
  of the admin and differ per browser, so socials, newsletters and calendar
  notes all use this one component. **Its value shape is identical to the
  input it replaced** (`YYYY-MM-DDTHH:mm` in `datetime` mode,
  `YYYY-MM-DD` in `date` mode, always LOCAL wall-clock, empty string for
  unset), which is why no call site had to change how it stores anything.
  Pass `name` when a plain `FormData` submit needs it: that renders a hidden
  input alongside (the calendar note dialog relies on this). Two details:
  - **All date maths goes through `Date.UTC`**, never `new Date(y, m, d)`,
    even though the values are local wall-clock. The local constructor can
    land on the previous day across a DST jump; the parts here are only used
    to count days and weekdays, so UTC arithmetic is correct and immune.
    Same reasoning as `app/admin/calendar/dates.ts`.
  - The panel portals to the body at **z-[80]**, above the calendar's chip
    popover (45), both preview modals (50, 70) and `NoteDialog` (60), since
    it can open on top of any of them. Escape is handled in the CAPTURE
    phase so it closes the picker rather than the dialog behind it.
  - `app/admin/events/EventForm.tsx` still uses a native `datetime-local`;
    it was out of scope for the original change, not a deliberate exception.
- **An action result is a toast; a standing notice is still inline.** Toasts
  rise from the bottom of the screen and are coloured by outcome (green it
  worked, red it did not, yellow it needs attention). Built 2026-08-31,
  replacing the inline `<Flash>` banner that every action result used to push
  into the top of the page. `app/admin/Toaster.tsx` holds the provider, the
  viewport and `useToast()`; it is mounted once by `AdminShell`, so every
  signed-in admin page has it and `/admin/login` (which renders outside the
  shell) keeps its own inline messages.
  - **The line, and it is the whole design:** a toast answers "what happened
    when I pressed that" (saved, deleted, sent, published, imported, failed).
    Everything else stays an inline `Flash`, because that copy has to still be
    on screen while the reader does something about it: a capability that is
    not configured ("Mailchimp isn't connected", the `resend.dev` sender
    warning, "Humanitix couldn't load this event"), a validation message bound
    to a field (`Field error=`, which is where `ImageUploadField` reports), and
    in-flight progress (`BuildMediaList`, `SuggestProspects`, which now clear
    it and toast the summary at the end). Don't move those into toasts.
  - **A server action's redirect goes through `app/admin/FlashToast.tsx`**, a
    component that renders nothing and pushes its children into the toaster:
    `{saved && <FlashToast clear="saved">Saved.</FlashToast>}`. The page still
    owns the copy, because the codes are page-local (two pages' `?error=no-key`
    mean different things), so there is deliberately no central code-to-message
    map.
    - **`clear` is load-bearing, not tidiness.** It strips those keys from the
      URL with `replaceState` once the toast is up. Without it, saving twice in
      a row redirects to a URL that is already current, the component never
      remounts, and the second save looks like it did nothing. It also stops a
      refresh re-announcing an action from ten minutes ago. Only the named keys
      are removed, so `?tab=`, `?event=`, `?q=` and the hash survive.
    - `useSearchParams()` is the re-fire signal, and the gate reads
      `window.location` rather than that value, so a stale render can only cost
      a re-check, never a duplicate toast. Every `/admin` route is dynamic (`ƒ`
      in the build output), so it never hits the static-prerender bailout; the
      component wraps itself in `<Suspense>` anyway.
  - **A free-text `?flash=` redirect carries a `?tone=` beside it**
    (`app/admin/flash.ts`: `flashUrl()` to write it, `asTone()` to read it).
    Tickets, attendees and impact reports all used to hand back both successes
    and failures through one green banner; an unknown or absent tone still
    reads as success, which is what those messages meant before.
    `flash.ts` carries no `"use client"` on purpose: server actions and client
    components both import it (the `TABS.map` trap above).
  - **`useFormErrorToast(state, errors)`** is the `useActionState` record forms
    (speaker, talk, sponsor, team, event, social post). Field errors stay inline
    beside their input; this announces the general ones, and a purely
    field-level failure now says something ("Not saved. Check the highlighted
    fields") where the old banner said nothing at all. `state` identity is the
    trigger, so two identical failed saves both announce themselves.
  - **`useToast()` outside the provider is a no-op that warns in development**,
    rather than throwing: a component shared with a public page must not be
    able to take that page down. The warning is there because the alternative
    failure mode is a message nobody ever sees.
  - Toasts sit at **z-[100]**, above every other admin layer (calendar chip
    popover 45, the two preview modals 50 and 70, `NoteDialog` 60,
    `DateTimePicker` 80). That is why a message can now be reported from inside
    an open dialog (a failed publish, a note that would not save) instead of
    being squeezed into the dialog itself.
  - The entrance is a `translateY` + opacity keyframe in `globals.css`
    (`.admin-toast`), deliberately NOT added to the reduced-motion exemption
    list: a toast that simply appears is still a toast. The removal is a
    `setTimeout`, not an animation event, so nothing is stranded on screen when
    the animation is flattened.
- **Admin performance patterns:** auth is deduplicated per request via React
  `cache()` in `lib/cms-auth.ts`; every admin section has a `loading.tsx`
  skeleton; form-action buttons use `app/admin/PendingButtons.tsx`
  (useFormStatus). Keep new admin pages on these patterns. No
  `window.confirm`/`window.prompt`: use `app/admin/ConfirmDialog.tsx`. No
  inline banner for the result of an action either: that is the toaster
  above (`useToast()` / `<FlashToast>`). `Flash` has no `ok` tone left, so
  a green "Saved" banner will not compile.
- **Admin colour: the design system, not section colours.** The per-section
  colour families are gone; `app/admin/section-theme.ts` is a neutral stub kept
  so older imports compile (delete it once nothing imports it). Admin chrome
  uses `app/admin/admin.css` and the `components/ds` parts. Rules baked into
  `admin.css`: every `.tx-btn` is 40px tall; inputs and selects are 44px pills and
  textareas have a 22px radius (so a single-line and a multi-line field match);
  these also apply inside portalled modals (`.adm-portal`). **`TabBar`**
  (`app/admin/ui.tsx`) and **`Modal`** (`app/admin/Modal.tsx`) still exist; for
  navigation between a workspace's pages use the shell's tab bar instead.
  **`Modal`** remains the one way to add or edit a record.
- **Quick Compose extras.** Audience chip counts come from the same list
  that sends (`app/admin/emails/audiences.ts`), deduped rather than a raw
  row count (relevant to any future audience whose source table can carry
  more than one email per row, e.g. a guest field, though none of the
  current three Supabase-backed ones do). Two audiences read Humanitix
  instead of Supabase (added 2026-09-06): **Ticket purchasers** (Signal
  buyers, via the same `/signal/i` event lookup `lib/ticket-summary.ts` uses
  plus `listHumanitixAttendees`) and **Subscribers, not ticket holders**
  (the newsletter list minus that same set). Both go through
  `getTicketPurchaserEmailsCached` (`unstable_cache`, 5 min), so opening
  Compose — which reads every audience's count at once — doesn't fire a live
  Humanitix call per page load; a few minutes of staleness is fine for an
  email-recipient convenience list. **A 100+ recipient audience (ticket
  purchasers included) is not a problem**: `sendComposedEmail` already
  routes through `sendBulkEmail`/`sendBccEmail` in `lib/email-notify.ts`,
  both of which chunk at Resend's 100-per-request limit with a paced
  fallback (see the bulk email gotcha above) — this was true before these
  two audiences existed, not something added for them. Sends confirm the recipient
  count first, get attributed to the signed-in admin (`sent_by` on
  `email_sends`, shown as a colour chip in the history), and admins can save
  reusable templates (`compose_templates`, `app/admin/emails/templates.ts`).
  Those two features have hand-applied migrations dated `20260711_*`.
- **`html` uses `overflow-x: clip`, NOT `hidden`. Don't change it back.**
  (`app/globals.css`.) It's there to stop anything pushing the document
  wider than the viewport on mobile. `hidden` does that too, but it also
  makes the element a scroll container, which silently breaks
  `position: sticky` for every descendant on the page: the symptom is a
  sticky section simply not sticking, with no error anywhere. `clip`
  contains the overflow identically without creating that scroll container.
  The same trap applies locally: **never put `overflow-hidden` on a section
  that contains a sticky child** (this bit `/youth-futures-lab`'s scroll
  wheel once already).
- **Social share cards are one shared design, driven by a catalogue.**
  `lib/og-card.tsx` renders every card (page photo full bleed, maroon scrim,
  logo top left, and a one-word-ish eyebrow above the headline on the bottom
  edge, and **nothing else on the image by design**: no description line and
  no date/venue row. The platform already prints the page's `og:description`
  beneath the image, so anything more in the picture duplicated it. Event
  cards therefore read just "Salon" or "Signature" above the event name. The
  headline is set large and allowed to wrap to two lines, which is why the
  scrim starts darkening by 55% rather than 74%) and
  `lib/og-content.ts` holds the words and photo for each route. Every
  `app/**/opengraph-image.tsx` is a four-line file that looks its page up, so
  changing a card means editing the catalogue, not the routes. Event pages
  are the exception: `app/events/[slug]/opengraph-image.tsx` builds from the
  `cms_events` row (hero image, then first gallery photo, then a fallback),
  so a new event gets a real card with no code change. **Review the whole set
  at `/dev/og`** (dev only, 404s in production): it renders each card beside
  the `og:title`/`og:description` fetched live from that page, so a card and
  its headline drifting apart is visible rather than silent.
  Four things in here are load-bearing:
  - **Photos go through sharp first**, never straight to the rasteriser.
    Most of our imagery is WebP, which it cannot reliably decode: the card
    renders with a blank panel and no error. sharp also crops to 1200x630 and
    re-encodes to JPEG, which keeps event photos off the 2400px originals.
  - **Not Bricolage Grotesque.** The only file of it we have is a variable
    font and the rasteriser's parser throws on it (`Cannot read properties of
    undefined (reading '256')`, which reads like our bug and is not). Google
    Fonts publishes no static instance. Plus Jakarta Sans is used instead,
    matching `lib/brandkit-canvas.ts`'s generated brand assets.
  - **Two logo files, picked by background.** `tedxnewy-white.png` keeps TEDx
    in brand red, which vanishes on the red gradient used when a page has no
    photo; the mono lockup is solid white and is used there instead.
  - **Cropping is a number per page**, `crop` 0 to 1, where the 1200x630
    window sits on the source: 0 flush with the top (the default, since the
    headline occupies the bottom edge and faces sit high), 1 flush with the
    bottom. Done by hand with a scale-then-`extract` in `loadImage`, because
    sharp's cover crop only takes gravity keywords and the useful adjustments
    are small ("move it down a bit" is 0.5 to 0.3). Not sharp's `attention`
    strategy: that chose a different region per image and once cropped a crew
    photo down to a torso.
- **Do not put `title` or `description` inside `openGraph` in
  `app/layout.tsx`.** A page that declares no `openGraph` of its own inherits
  the parent's whole object, so a headline set there is stamped on every page
  that does not override it. That is exactly what had happened: 20 of 23
  pages shared as "TEDxNewy · Season 2026" with a blurb promoting the
  30 April salon, months after it ran, and nothing surfaced it because each
  page's own `<title>` was correct. The layout now sets only `type`,
  `siteName` and `locale`, which lets Next fall back to each page's own
  `title`/`description`. `/dev/og` is the check.
- **The Meta ads pixel must load `beforeInteractive`, and that is not a
  style preference.** `components/MetaPixel.tsx` (ID `1515999640565864`,
  mounted once from `app/layout.tsx`) originally used `afterInteractive`.
  It worked perfectly in a real browser and still reported **"no pixels
  found on this page"** in Meta's installation check, because
  `afterInteractive` injects the script from client JS after hydration, so
  it is absent from the server-rendered HTML that any plain-fetch checker
  reads. `beforeInteractive` inlines it into the document. Don't "tidy" it
  back to a later strategy.
  - **`PageView` is re-fired on route change.** App Router navigation never
    reloads the document, so the base snippet's own PageView is the only one
    that would ever be recorded. The component skips its own first fire so
    that initial view isn't double-counted.
  - **Conversions live in `lib/pixel-events.ts`, and there are only two.**
    `InitiateCheckout` on any Get tickets click, `Lead` on a completed
    subscribe. **There is deliberately no `Purchase` event**: checkout
    happens on Humanitix and nothing here can confirm a sale, so firing one
    would be inventing a conversion. Don't add it without a real webhook.
  - **Ticket clicks track on `pointerdown`.** The Humanitix widget swallows
    `click` on those links before React sees it (verified in a browser, not
    assumed), so an `onClick` here silently never fires. `components/
    TicketLink.tsx` exists so server components can render an instrumented
    ticket link without going client themselves.
  - **`Lead` is caught centrally on `/thanks`**
    (`components/ThanksConversion.tsx`, gated on `source=subscribe` and no
    error), which covers every plain-POST subscribe form at once — homepage,
    `/subscribe`, `/contact`, `/signal`. A new subscribe form needs nothing.
    The one exception is `SeasonAnnouncePopup`, which submits by `fetch` and
    never navigates, so it fires the event itself.
- **Every event page emits `schema.org/Event`, built from the CMS row**
  (`app/events/[slug]/page.tsx`), so a new event is machine-readable to
  search and AI crawlers with no code change. Optional fields are only
  included when the row has them, so a sparse event can't emit an empty
  `location` or a null `startDate`. `/signal` has its own hand-written one
  because it isn't generated from the template. There is also
  `public/llms.txt`, a plain-text org summary for LLM crawlers; keep it in
  step with the routes when pages come and go.
- **Verify before pushing:** `npx tsc --noEmit` and `npm run build`. The
  build prints `ENOTFOUND your-project-ref.supabase.co` when the local
  `.env` has a placeholder URL. Expected noise, not a failure (exit 0).
- **`.env.local` has PLACEHOLDER Supabase credentials, so localhost cannot
  render anything CMS-driven.** `getEvents`/`getEventBySlug` fail, the site
  falls back to `FALLBACK_EVENTS` in `lib/cms-content.ts`, and the result is
  not a broken page but a *different* one: four of those fallback rows have
  `heroImageUrl: null`, so cards that show photos in production render the
  red "Photos coming soon" state locally, and the homepage gallery section
  does not render at all. **Do not chase those as bugs**, and do not judge a
  CMS-dependent layout from localhost.
- **For anything visual on a CMS-driven surface, screenshot PRODUCTION.**
  Neither `tsc` nor the build can see layout, and localhost shows the
  fallback. Puppeteer is already a dependency (it came with the impact
  reports work) and drives local Chrome fine:
  `puppeteer.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true })`,
  then clip to a section's bounding box, or measure an element and assert on
  the numbers. This is how the collapsed homepage feature panel above was
  found, after `tsc` and `npm run build` had both passed clean.
- **To eyeball a block-built email, add a throwaway dev route.** There is no
  standing gallery for these: `/dev/emails` renders the TRANSACTIONAL
  templates only, and everything that renders a newsletter sits behind
  `requireAdmin()`, which localhost's placeholder Supabase credentials cannot
  get past. A route under `app/dev/` calling `renderNewsletter` with a
  hand-written block array and returning the html works in seconds, and is
  the only way to see what a change to `lib/newsletter-render.tsx` actually
  produces. Pass `previewScheme` to see either colour scheme without touching
  your OS setting. Delete it before committing (or it fails the build's route
  typing once the folder is gone). In this container Chromium for puppeteer
  is at `/opt/pw-browsers/chromium`, and the script has to live in the repo
  root to resolve `puppeteer-core`.
- **Adding a dependency? Commit `package-lock.json` in the same commit,
  and nothing will tell you if you forget.** `vercel.json` sets
  `installCommand` to `npm install`, not `npm ci`, so a lockfile missing
  the package still deploys green: npm just resolves it fresh. The damage
  is silent, and it is twofold. Every build re-resolves the range, so the
  version that ships is whatever is newest that day rather than anything
  pinned (worst on things like the headless Chromium the PDF route uses,
  where a patch bump breaks output with no code change to blame), and
  `npm ci` refuses to install at all, locally or in any future CI. This
  happened for real: `836e31b` added `@sparticuz/chromium` and
  `puppeteer-core` to `package.json` alone and went unnoticed until a
  later session ran `npm install` and saw 915 unexpected lockfile lines.
  Repaired in `45cb6a1`. To check the tree is honest, run
  `npm ci --dry-run`: it is fast, touches nothing, and fails loudly when
  the manifest and lockfile disagree.

## Environment variables (prod, all set)

`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`,
`RESEND_API_KEY`, `RESEND_FROM`, `CRON_SECRET`, `MAILCHIMP_API_KEY`,
`MAILCHIMP_AUDIENCE_ID`, `MAILCHIMP_WEBHOOK_SECRET`,
`MAILCHIMP_WEBHOOK_SIGNING_SECRET` (stored, not yet verified in code),
`BUFFER_API_KEY` (socials publishing, **expires 10 August 2027** — see the
Socials gotcha above), `APOLLO_API_KEY` (Partners page contact lookup AND the
Media room's journalist search — both degrade gracefully without it, just
hiding those tools), `HUMANITIX_API_KEY` (read-only ticket sales, powering
`/admin/tickets` and the `/signal` stock counter; `humanitixConfigured()` gates both, so
an unset key shows a "not configured" notice rather than erroring),
`BLOB_READ_WRITE_TOKEN` (Vercel Blob, event photo
galleries only — the app doesn't read it, only
`scripts/upload-event-photos.mjs` does), plus optional `NTFY_TOPIC` /
`SLACK_WEBHOOK_URL` / `DISCORD_WEBHOOK_URL`.

**Not yet confirmed set in Vercel** (added 2026-09-06, in `.env.local` for
dev only): `NEXT_PUBLIC_MAPBOX_TOKEN` for the ticket-buyer dot map on
`/admin/tickets` and the Events page's Demographics chip. Without it the map
renders a blank tile background; the suburb list beside it still works.

## Where things live

- Block schema + validation: `lib/newsletter-blocks.ts`
- Block renderer (React Email): `lib/newsletter-render.tsx`
- Newsletter send pipeline (Mailchimp or Resend): `lib/newsletter-send.ts`
- Newsletter/Quick Compose segment targeting: `lib/newsletter-segment-types.ts`
  (client-safe types/labels) + `lib/segment-audiences.ts` (server-only
  resolution, Humanitix ticket-purchaser fetch)
- Welcome-flow sends (instant + cron drips): `lib/subscriber-flow-send.ts`
- Mailchimp client (campaigns, audience sync, webhook): `lib/mailchimp.ts`,
  `app/api/mailchimp/webhook/`
- Transactional builders + branded shell: `lib/email-templates.ts`
- Email delivery (channels, batch send): `lib/email-notify.ts`
- Resend activity read: `lib/resend-activity.ts`
- Shared block editor + preview: `app/admin/_blocks/`
- Quick Compose ("Quick email" in the sidebar): `app/admin/emails/`
  (audiences `audiences.ts`, saved templates `templates.ts`) ·
  Newsletter hub: `app/admin/newsletter/` (`page.tsx` is a tile dashboard;
  the campaign list lives at `campaigns/`, the editor at `[id]/`; the hub
  also fronts `/admin/subscribers` and `/admin/subscriber-flow`, which keep
  their routes but sit under Newsletter in the sidebar via the nav item's
  `also` prefixes) · Welcome flow: `app/admin/subscriber-flow/`
- Speaker bios in place: `components/SpeakerLineup.tsx` (+ `SpeakerCard.tsx`,
  `SpeakerModal.tsx`, `SpeakerCarousel.tsx`, `app/signal/SignalSpeakerCard.tsx`)
- Shared "recent events" band: `components/RecentEvents.tsx` · canonical event
  link helper: `eventHref()` in `lib/cms-content.ts`
- Running a new event, end to end, and publishing a photo gallery (where the
  raw photos go, the upload script, and everywhere the photos then show up
  including the admin picker): see "Running a new event, end to end" and
  "Event photo galleries" in `README.md`
- Community calendar: `app/admin/calendar/` (`page.tsx` server + queries,
  `CalendarBoard.tsx` client grid/agenda, `dates.ts` Sydney day keys,
  `types.ts`) · admin access levels: `app/admin/access.ts` +
  `requireFullAdmin()` in `lib/cms-auth.ts`
- Admin section colour theme: `app/admin/section-theme.ts` (consumed by the
  dashboard, `PageHeader.tsx`, `SectionLabel.tsx`, `AdminShell.tsx`)
- Events CMS: `app/admin/events/`, public `app/events/`. Per-event admin
  chip config (Submissions/Attendees/Feedback/Impact-report opt-in maps,
  the Humanitix name-matcher) lives inline in `app/admin/events/page.tsx`;
  the modal-first list + Edit-modal wiring is `EventsTable.tsx` +
  `EventForm.tsx`. Shared content components reused by both the standalone
  sub-pages and the Events-list modals: `[id]/attendees/AttendeesContent.tsx`,
  `[id]/feedback/FeedbackContent.tsx`, `[id]/reports/ReportsListContent.tsx`
- Icon-only admin row actions: `IconButton` in `app/admin/ui.tsx` (plain
  `onClick`, for the `useOptimistic` delete flows Events/Talks/Speakers/
  Team/Sponsors all use), `PendingIconButton` in `PendingButtons.tsx` is
  the `<form action>`-bound equivalent, used elsewhere (socials, newsletter)
- Impact reports (per past event, admin only, exported to PDF): list +
  editor `app/admin/events/[id]/reports/`, content model
  `lib/report-schema.ts`, storage + data seeding `lib/event-reports.ts`
  (table `event_reports`, migration `20260817b_event_reports.sql`, apply by
  hand), HTML renderer `lib/report-render.ts`, preview/print route
  `app/api/admin/reports/[id]/preview`, server PDF route
  `app/api/admin/reports/[id]/pdf` (headless Chromium via
  `@sparticuz/chromium` + `puppeteer-core`, listed in
  `serverExternalPackages`; output stored on Vercel Blob at
  `event-reports/<slug>/`). Report font committed at
  `public/fonts/BricolageGrotesque.ttf`. Full write-up in `README.md`
  "Impact reports". Design lineage: the hand-built Newcastle 2050 LinkedIn
  PDFs (Aug 2026): 4:5 pages, one idea per page, big type, real quotes.
- Documents library (admin only, `/admin/documents`): `app/admin/documents/`
  (page, `actions.ts`, client `DocumentUploader.tsx`). Rows in
  `cms_documents`, files in the public Supabase Storage bucket `documents`
  (60 MB cap, PDF/Office/ZIP/images), migration `20260818_documents.sql`
  (applied 2026-08-18). Uploads go browser → Storage under the admin's own
  session, like image uploads; the server action only records the row.
  Download links are public URLs on purpose, so they can be pasted into
  emails and LinkedIn posts. Seeded with the six hand-built impact-report
  PDFs (Newcastle 2050 overview + three rooms, 60-Second Talk Night, Youth
  Futures Lab) under `impact-reports/`; their HTML sources live outside the
  repo in Jake's `Documents\TEDxNewy Impact Reports\source\`.
- Partnerships portal (admin only, `/admin/partners`): a light CRM for
  Signal/season prospects. Pages + actions in `app/admin/partners/`
  (pipeline list with search + status filter, detail page with outreach
  email composer, status control, notes timeline); data layer
  `lib/partners.ts` (tables `cms_partners` + `cms_partner_events`, migration
  `20260818b_partners.sql`, applied 2026-08-18, seeded with a dozen
  Newcastle prospect orgs). The Signal prospectus (8pp A4, their name on the
  cover, suggested tier highlighted) renders via `lib/prospectus-render.ts`
  — pure string templating, frozen numbers on purpose — served as HTML by
  `app/api/admin/partners/[id]/prospectus` (GET only) and opened in a new
  tab from "Open prospectus" on the partner page. **There used to also be a
  "Generate prospectus" button** (POST on that same route, headless Chromium
  → Vercel Blob at `partner-prospectus/`, URL stamped on `cms_partners.
  prospectus_url`/`prospectus_generated_at`): removed 2026-08-25 after it
  proved unreliable in production (the button surfaced a generic "PDF
  renderer could not start" for any failure inside Chromium launch,
  `page.setContent` or `page.pdf()` alike, so the real cause was never
  visible), in favour of the one link that already worked — a browser's own
  Save as PDF covers the rest. Those two columns still exist on the row and
  render as a "previously generated" download link when already populated
  from before the removal, but nothing writes them any more; don't
  reintroduce writes to them without fixing the underlying reliability
  problem first. Outreach emails send via Resend through the newsletter
  renderer, log to `email_sends` and the partner timeline, stamp
  `last_contacted_at` and bump a prospect to "contacted"; "Attach
  prospectus" falls back to the general prospectus PDF in the Documents
  library (`GENERIC_PROSPECTUS_URL` in `app/admin/partners/actions.ts`) when
  a partner has no PDF of their own. The composer sits behind a closed
  `<details>` on the partner page (collapsed by default, 2026-08-19) since
  most visits aren't "send an email right now". **"Add a prospect" is a
  `Modal`** (2026-08-25, was an inline `<details>` panel squeezed into a
  narrow column) so the board underneath stays full width; the form and the
  Apollo suggestions both sit inside it, form fields two-per-row since the
  modal is `wide`. Prospectus package pricing lives in `TIERS` in
  `lib/prospectus-render.ts`; update there when pricing changes. A fifth
  target tier, `in_kind`, has no fixed price (excluded from the list page's
  $ pipeline totals) and highlights the Community package in the generated
  prospectus, since In-kind itself isn't one of the four priced packages.
  **Conversations stuck 7+ days in Contacted or In discussion sort first**
  on the board and carry a small red "No update · Nd" badge
  (`staleDays()` in `app/admin/partners/page.tsx`, keyed off
  `cms_partners.updated_at`) — that's the number worth a nudge, not the
  freshest additions.
  - **Status chips step up in intensity toward Confirmed** (`STATUS_CHIP` in
    `app/admin/partners/page.tsx`, 2026-08-19): Prospect is quiet grey,
    Contacted/In discussion are progressively stronger tints, Confirmed is a
    solid fill with a checkmark. Confirmed is a closed state, not another
    shade of "in progress" — the previous all-pastel chips made 2 confirmed
    partners hard to pick out from the rest of the board.
  - **Once a partner is Confirmed, the two-column layout swaps roles.**
    Apollo's "Find contacts" and "Personalised prospectus" both assume
    you're still selling, so they disappear entirely; the WIDE left column
    instead holds Brand assets and Commitments (2026-08-19, both replacing
    an earlier same-day version — see below).
    - **Brand assets is an open-ended logo list, not fixed light/dark
      slots.** The first cut used two side-by-side `ImageUploadField`s and
      didn't fit the column width, so `cms_partners.logo_urls` (`text[]`,
      migration `20260819b_partner_logo_list_and_commitments.sql`) replaced
      the earlier `logo_light_url`/`logo_dark_url` columns entirely.
      `LogoUploader.tsx` (client) is a thumbnail grid with a hover ×, plus
      an "Upload logo" button — each upload saves itself immediately via
      `addPartnerLogo` (into `cms-uploads/partners/`, same bucket as any
      other admin image), each remove via `removePartnerLogo`, both called
      directly (not `<form action>`) so the grid updates without a
      round-trip. No batch "Save" step, matching the socials Graphics grid
      rather than the retired two-field form.
    - **Commitments is a checklist of what's been promised.** Table
      `cms_partner_commitments` (same migration): `label`, `done`,
      `done_at`. `CommitmentCheckbox.tsx` calls `toggleCommitment` directly
      (same reasoning as the logo grid: instant, no navigation) rather than
      through a form; adding (`addPartnerCommitment`) and removing
      (`deletePartnerCommitment`) a whole item are plain form actions,
      since those aren't the frequent click. The intro line doubles as a
      progress readout ("3 of 5 done") once the list isn't empty.
    **Details moves to the narrow right column and locks**:
    `LockedDetails.tsx` renders it read-only with an Edit button rather than
    a live form, since a signed deal's org name, contact and tier shouldn't
    be one accidental keystroke from changing. Edit swaps in the same fields
    `updatePartner` always took, Cancel swaps back without saving. Moving
    the partner back out of Confirmed restores the un-confirmed layout
    (Details live-editable and wide, Apollo/prospectus narrow); nothing
    about the logos, commitments or details is lost either way — this is a
    view swap, not a data migration.
- Ticket sales (admin only, `/admin/tickets`, Management): live Humanitix
  numbers plus a one-click attendee import. Client `lib/humanitix.ts`
  (`listHumanitixEvents`, `getHumanitixEventStats`, the attendee list), page +
  `actions.ts` in `app/admin/tickets/`, import lands in `event_attendees` via
  `importHumanitixAttendees` in `lib/event-feedback.ts`, so an imported buyer
  is immediately a feedback-form recipient. The weekly digest email was
  removed 2026-10-20 to save Resend quota.
  - **The Humanitix API is READ-ONLY and so is everything here.** Nothing on
    this page can change a listing, a price or a ticket. Humanitix stays the
    source of truth for money (same reason `TICKET_TIERS` on `/signal` is a
    hand-kept copy, see the Signal section).
  - **No table of our own.** Every number is fetched live per request
    (`dynamic = "force-dynamic"`, `cache: "no-store"`), so there is nothing to
    sync and nothing to go stale. The only thing written to our database is an
    imported attendee row.
  - **Every function returns a soft failure** (`{ ok: false, error }`) rather
    than throwing, because Humanitix response shapes are not pinned by a
    schema we control. Parsing is deliberately defensive: unknown in,
    best-effort numbers out. Keep new readers on that pattern.
  - **There is no weekly ticket digest any more** (removed 2026-10-20: Resend's
    free plan allows 100 emails a day and the digest spent some of them).
    `lib/ticket-digest.ts` is in git history if it should come back.
  - **The public sell-through badge was built and then removed** (`f3ed21f`,
    `lib/ticket-pulse.ts` deleted). Event pages show no live ticket counts.
  - **Reworked 2026-08 for focus**: the page defaults to on-sale (upcoming)
    events only, not the full Humanitix history. A past event only appears
    when specifically asked for — `?event=<humanitixId>` (a direct link) or
    `?q=<title>` (a loose name match, used by the "Tickets" button on an
    Events CMS row, which only knows the CMS title) — pinned first in the
    grid with a small "past" label. The "Audience intelligence" cross-event
    table (first-timer %, checked-in %, everything since dropped or moved)
    was removed the same round: it read as a puzzle, not a decision-making
    tool, and "checked in" wasn't a number anyone acted on.
  - **`/admin/events` no longer has a "Tickets" link-out at all** (removed
    2026-09-06): Signal and the 2050 salon, the only two events with real
    Humanitix data, get a Demographics chip instead, opening the same
    content in a modal without leaving the Events page. See the "Modal-first
    admin CRUD" section above; the match is now a live Humanitix name
    comparison, not a hardcoded title regex, so a future ticketed event
    picks this up with no code change.
  - **Demographics panel** (button labelled "Demographics", was "Who's
    coming"): **a `Modal` trigger** (`app/admin/Modal.tsx`, `size="xl"`) on
    any event card with `sold > 0`, not a `?whos=<humanitixId>` query-param
    panel, that was an earlier iteration; don't go looking for the param,
    it's gone. `buildAudience()` and `DemographicsContent` now live in
    `app/admin/tickets/demographics.tsx` (extracted 2026-09-06 so the Events
    page's own per-event Demographics chip can render the same thing, see
    the "Modal-first admin CRUD" section above for the full mechanism and
    the same-day Mapbox tile-provider swap in `AudienceMap.tsx`). A dot map
    of buyer postcodes plus first-timer, t-shirt-size-as-gender,
    work-vs-personal email and organisation-domain breakdowns. Answers come
    from the Humanitix checkout questions, read by
    `profileFor()`/`collectAnswers()` in `lib/humanitix.ts`, which walks the
    ticket payload for any `{question, value}`-shaped array because the key
    names aren't pinned. If no answers are found the panel prints the
    ticket's top-level keys so the reader can be pointed at the right one.
    Postcode centroids and suburb names are hand-kept in
    `lib/hunter-postcodes.ts` (add a row when the panel reports a postcode
    it can't place). The map is Leaflet loaded from the CDN at runtime in
    `AudienceMap.tsx`, deliberately not an npm dependency (no local Node
    toolchain to regenerate the lockfile safely).
    **Editorial asides were cut 2026-08-25** (the t-shirt note explaining
    it's a rough gender proxy, the "cross-check against the partnerships
    portal" line under organisations) — the data speaks for itself, and
    what's left is what's asked for.
  - **Momentum and order numbers are `StatChip` tiles, not a run-on
    sentence.** Sold-7d/28d/cancelled and orders/per-order/avg-order used to
    render as two lines of plain text; both are now a `grid-cols-3` row of
    small value+label tiles on each event card (`StatChip` in
    `app/admin/tickets/page.tsx`), matching how the dashboard and stat bands
    already present a number.
- Media room (admin only, `/admin/media`, Management): Newcastle journalist
  contacts and the Signal media release, in `app/admin/media/` (page,
  `actions.ts`, client `BuildMediaList.tsx` and `ReleaseComposer.tsx`) over
  `lib/media.ts`, with Apollo lookups through `lib/apollo.ts` and
  `app/api/admin/media/suggest/route.ts`. Deliberately a smaller shape than
  `lib/partners.ts`: one table, a status per contact
  (prospect / pitched / responded / covered / declined), sends logged to
  `email_sends`.
  - **Two tabs via `TabBar`, New release default** (2026-08-25, `?tab=`):
    New release (the composer) and Contacts (add/edit/remove/Apollo). New
    release used to be the only view, with contacts management crammed
    below it.
  - **`cms_media_contacts` has NO migration in `supabase/migrations/`.** The
    table exists in production and the code reads it, but nothing in the repo
    creates it, so a rebuild from migrations alone would miss it. Jake built
    this area; check with him before writing one, and don't assume the shape
    from `lib/media.ts` alone.
  - **"Build my media list" spends Apollo credits**, at most one reveal per
    outlet. An outlet where Apollo finds nobody gets a "News desk" placeholder
    row rather than nothing, specifically so it stays visible for manual
    filling and is not retried (and re-charged) on every run.
  - **Two signatures, chosen with a link toggle, not client state**
    (`MEDIA_SENDERS` in `lib/media.ts`: Jake — Licensee and CEO,
    jake@tedxnewy.com.au, 0431 814 227 — and Will — COO,
    will@tedxnewy.com.au, 0401 239 213). `?sender=` picks which
    `defaultPitchIntro`/`signalMediaRelease` variant renders, and
    `ReleaseComposer` is mounted with **`key={sender}`** so switching always
    starts a fresh draft in that signature rather than silently leaving an
    edited body in place — the previous version had no way to tell which
    signature was actually in the box.
  - **Preview reuses the Quick Compose pattern**: `previewMediaRelease` in
    `actions.ts` (mirrors `previewCompose`) renders through the same
    `renderNewsletter` call the send uses, shown via the shared
    `_blocks/PreviewModal.tsx`. Subject/body are controlled state in
    `ReleaseComposer.tsx` specifically so Preview reads whatever is
    currently in the boxes, edits included — this is what actually answers
    "which signature did I end up with", not the sender toggle itself.
  - **The attachment is a URL, not a fixed file.** Un/like before
    (`attach_pdf` was a checkbox always pointing at one hardcoded PDF),
    `ReleaseComposer` uploads to the `documents` Storage bucket under
    `media/` (same bucket DocumentUploader uses, no `cms_documents` row
    written — it's a one-off send attachment, not a library entry) and puts
    the URL/filename in hidden `attachment_url`/`attachment_name` inputs. A
    "Use branded release PDF" button is a shortcut that fills those two
    fields with the existing `MEDIA_RELEASE_PDF_URL`/`_FILENAME` constants
    without uploading anything, for the common case.
  - **The release sends one email at a time, not through the batch endpoint.**
    A per-send attachment rules batching out, which is why the page sets
    `maxDuration = 60`. This is the one deliberate exception to the "always
    batch" rule in the bulk email gotcha above.
- Sponsors CMS: `app/admin/sponsors/`, public `app/sponsors/`, reader
  `getSponsors()` in `lib/cms-content.ts`
- Signature/Signal: `app/signature/` (listing), `app/signal/` (bespoke
  ticket page, dark theme, gated behind `SIGNAL_LIVE` — see the dedicated
  section below for the full build, including `SignalPromoBanner.tsx`,
  `StickyTicketButton.tsx`, `TestimonialCarousel.tsx`), flagship event
  detail pages via `app/events/[slug]/page.tsx`'s `isFlagship` branch
  (`SpeakerCarousel.tsx`)
- Socials drafts log: `app/admin/socials/` (shared defs `shared.ts`,
  actions `actions.ts`, editor `[id]/PostEditor.tsx`, connections UI
  `ConnectionsCard.tsx`); publishing + the scheduler `lib/social-publish.ts`
  (`publishChannel` shared by the button and the cron,
  `processScheduledPosts` called from `/api/cron/newsletter`);
  Buffer API client `lib/buffer-social.ts`; canvas
  renderer `lib/creative-canvas.ts`; shared studio UI
  `components/team-brand/CreativeStudio.tsx` (also used by the brand hub)
  - **Creative studio shapes: Square (1:1), 4:5, Story (9:16).** "4:5" was
    "Portrait" until 2026-09-15; the aspect id itself (`"4:5"`) didn't
    change, only the display label, so no data migration was needed there.
  - **A Story can keep its layout inside the 4:5 crop** (`PostSpec.safe45`,
    2026-09-27, the "Keep logo and text inside the 4:5 area" checkbox shown
    only on Story). It exists for reel covers: the file has to be 9:16, but
    a profile grid shows it cropped to 4:5, which cut off a logo or headline
    near the edges. With it on, `renderPost` still paints the photo across
    the full 1080x1920, then translates into a centred 1080x1350 box and
    draws the overlay, logo, text, chip and swipe cue there with that box's
    height, so every element lands exactly where the 4:5 version puts it.
    The overlay's fill still covers the whole canvas (gradient end colours
    just carry on past the box). The dashed guides in the preview are DOM,
    not canvas, so they never reach the export. The field is optional and
    `normalizeSpec` defaults it off, so saved specs load unchanged.
  - **One overlay, not two, as of 2026-09-15.** `PostSpec.overlay` (colour:
    dark/red/white, direction: none/bottom/top/whole/diagonal, strength)
    replaced the old separate `dark` (black only, no diagonal) and `brand`
    (red/white, had diagonal) overlays, which could previously be stacked
    together. **A `PostSpec` saved before this change has no `overlay`
    field**, so `normalizeSpec()` in `creative-canvas.ts` migrates the
    legacy `dark`/`brand` shape into the new one on load (`brand` wins if
    both were set, since it was drawn on top). `CreativeStudio.tsx` always
    routes `initialSpec` through it before putting it in state; don't read
    a saved spec's `overlay` field directly without going through this
    first, or an old draft throws on reopen instead of rendering.
- Brand hub (`/admin/brand`, behind the admin login; `/team-brand` redirects to it; community access allowed): content in
  `lib/brand-portal-data.ts` (colours, statements, `EVENT_FORMATS`,
  `COLOURWAYS`, `TAGLINE_ORIENTATIONS`/`TAGLINE_SVG`, `FONTS`), page in
  `components/team-brand/BrandPortal.tsx` (one `LogoSwatch` card shared by
  the logos and the tagline; logos toggle Standard/Salon/Youth). Tagline
  files sit in `public/brand/lockups/` as
  `TEDxNewy-Tagline-{Horizontal|Vertical}-{black|white|mono}.png`; an
  orientation only offers SVG once it is listed in `TAGLINE_SVG`, so adding
  SVGs is files plus that one line. The guide calls `ink-2`/`ink-3`
  **Charcoal** and **Stone** (ink itself is plain black now); the Tailwind
  tokens kept their names on purpose rather than touching hundreds of
  classes. Inter is loaded via `next/font` in `app/team-brand/page.tsx`
  only, for the Fonts section's specimen.
- Media page (`/media`, public, replaced `/press` 2026-09-29; `/press` is a
  permanent redirect in `next.config.js`). Partner-facing, unlike the
  internal brand hub. `app/media/{page,MediaKit,opengraph-image}.tsx`.
  Logos come from `public/brand/media/`, tight-cropped copies generated
  from `public/brand/lockups/` by `node scripts/build-media-logos.cjs`
  (never hand-edit them; the originals stay untouched for the brand hub).
  The footer logo is `brand/media/TEDxNewy-Standard-white.png`. The photo
  row is driven by past events that have photos; `PREFERRED_THUMBS` in
  `page.tsx` avoids the old TEDxCooksHill branded Reframe thumbnails.
  `/media` is also in `heroIsDark`, `sitemap.ts`, `lib/og-content.ts`,
  `public/llms.txt` and the footer (labelled Media); keep those in step.
- Gallery photo picker (event photos, reused wherever an image is picked):
  `components/GalleryPicker.tsx`, wired into `app/admin/ImageUploadField.tsx`
  and `CreativeStudio.tsx`; "already used" marks derived by
  `lib/photo-usage.ts` and served by `app/api/photo-usage/route.ts`
- Draft stage (early / polish / ready), shared by socials and campaigns:
  `app/admin/stages.ts` · unsaved-changes guard: `app/admin/useUnsavedGuard.ts`
- Header nav (static, in code): `lib/nav-fallback.ts`, `components/Nav.tsx`
  (event injection in `getNavConfig`, `lib/cms-content.ts`)
- Forms hub: `app/admin/forms/` (registry + dynamic page)
- Admin sidebar config: `app/admin/nav-config.ts`
- Admin primitives: `app/admin/ui.tsx`, `PageHeader.tsx`, `SectionLabel.tsx`,
  `PendingButtons.tsx`, `ConfirmDialog.tsx`, `SubmissionsTable.tsx`,
  `Toaster.tsx` (+ `FlashToast.tsx`, `flash.ts`)
  (`ui.tsx` re-exports `PageHeader`/`SectionLabel`, which are client so they
  can read the route to colour themselves)
- Public form guard: `components/SubmitLockForm.tsx` · bot filter:
  `lib/anti-spam.ts`
- Static content fallback: `lib/data.ts`
- Unsubscribe: `app/unsubscribe/`, `app/api/unsubscribe/`
- Event recap videos: committed to `public/video/` as two derivatives per
  event, `<event>-banner.mp4` (short muted autoplay loop for the hero, no
  audio track) and `<event>-recap.mp4` (the full cut, with audio, played
  via `components/RecapVideo.tsx`'s click-to-play so the large file isn't
  fetched until asked for), each with a matching `-poster.jpg` frame. Both
  are 1080p H.264 `+faststart`; the recap runs about 25 to 45MB, which is
  in line with what's already committed. The 4K masters live OUTSIDE the
  repo in `../Source-Videos/` (see the workspace CLAUDE.md) and are never
  committed. To cut a new pair, ffmpeg the master: `-ss <start> -t <len>
  -an` for the banner, full length with `-c:a aac` for the recap, and pull
  posters with `-vframes 1`.
- Event photo galleries: per-event photos hosted on Vercel Blob (store
  `tedxnewy-event-photos`, project-linked, `BLOB_READ_WRITE_TOKEN` in env),
  catalogued in `event_photos` (migration `20260806_event_photos.sql`,
  public read). Reader: `getPhotosForEvent` in `lib/cms-content.ts`. Public
  UI: a 6-photo teaser + "See the full gallery" button wherever an event's
  photos are shown, full grid + lightbox at `/events/[slug]/gallery`
  (`components/PhotoGallery.tsx`), plus a homepage section (`app/page.tsx`,
  "Check out our gallery") listing every event that has photos with a
  two-image preview each. The preview always takes the first two photos by
  `display_order` ascending, same field/order as the full gallery, no
  separate "featured" flag; to pin specific photos into that preview without
  reordering the whole gallery, set just those photos' `display_order` to
  negative values (e.g. -2/-1) via the Supabase Table Editor so they sort
  first regardless of everything else's positive values (done 2026-08-13 for
  all three galleries). To publish a batch: drop the raw photos in
  `raw-event-photos/<event-slug>/` (see its README), run `node
  --env-file=.env.local scripts/upload-event-photos.mjs <event-slug>`
  (resizes to a 2400px display WebP + 640px thumbnail WebP, uploads both to
  Blob), then paste the generated `catalogue.sql` into the Supabase SQL
  editor to publish. No production Supabase credentials are ever needed
  locally for this flow. Safe to re-run for a full swap of an existing
  event's gallery (e.g. `reframe-2025` was fully replaced with a new
  280-photo batch 2026-08-12): the generated SQL deletes that event's
  existing rows before inserting, and Blob uploads overwrite by pathname,
  so nothing needs manual cleanup first — just replace the contents of
  `raw-event-photos/<slug>/` and re-run. **Gotcha before uploading a batch
  Will drops in an ad-hoc folder:** sample a few photos spread across it
  first — the source filenames are the photographer's own export naming,
  not evidence of which event/chapter they're actually from (one such
  "reframe" batch turned out to be a different TEDx chapter's own event).
  **Gotcha:** the teaser only renders for free on the
  generic `/events/[slug]` template. `newcastle-2050-salon` and
  `60-second-talk-night` are bespoke hand-built pages that `link_url`
  redirects to instead (see the header nav section below), so each fetches
  its own event + photos and carries its own copy of the teaser section —
  a new bespoke event page needs the same wiring added by hand.
- Season announcement pop-up (October 24 signature event): mounted site-wide
  in `app/layout.tsx`, component `components/SeasonAnnouncePopup.tsx`, image
  `public/images/season-2026-announce.webp`. Shows once, 5s after first
  visit; closing with the X minimises it to a reopenable edge tab (persisted
  in localStorage key `season-announce-oct24`); a completed signup hides it
  for good. Samples the page background behind it at trigger time to switch
  between a dark and a light card, so it does not need a hardcoded page
  list. Has a `FORCE_SHOW_FOR_PROOFING` flag at the top of the file (off by
  default) that makes it ignore stored dismissal state and show on every
  visit; only for a proofing pass, never leave it on in a deploy. The
  collapsed label reads "Join the club".
  **It has TWO variants, chosen by `SIGNAL_LIVE`** (2026-08-20). Flag off:
  the pre-sale card above, photo plus email capture, storage key
  `season-announce-oct24`, edge tab "Join the club". Flag on: an image-free
  card (no photo, by request) reading "Tickets are on sale." with a single
  "Grab tickets now" link straight to Humanitix, storage key
  `signal-tickets-onsale`, edge tab "Get tickets". **The two keys are
  deliberately separate**, so somebody who dismissed or completed the
  pre-sale card still sees the on-sale one; don't merge them. Without the
  photo the card is only a few lines tall, so the on-sale variant also stays
  a centred card on mobile instead of going full-page, and its close button
  moves onto the card (there is no photo to sit over).
  **The minimised state is two different elements by breakpoint, on
  purpose.** The rotated vertical edge tab (`fixed right-0`) renders from
  `sm:` up only. On mobile it kept landing partly off-screen: first fixed
  globally with `overflow-x` on `html` (below), then with a
  `window.visualViewport` measurement, and neither fully held, because some
  mobile/in-app browsers size `position: fixed` against a layout viewport
  that doesn't match what's visible. Rather than keep chasing the offset,
  mobile gets its own compact pill inset from the corner
  (`fixed bottom-4 right-4`, plain horizontal text) where being a few pixels
  out is invisible. Don't "simplify" these back into one flush-to-the-edge
  element.

## Header nav behaviour (deliberate design)

`components/Nav.tsx` follows one rule: **blend at the top, contrast on
scroll.** At the very top the bar is transparent and its logo/links take the
hero's contrast colour; once scrolled it lifts into an opaque cream surface
with a soft shadow. `heroIsDark` is `pathname === "/" || pathname === "/signal" ||
pathname === "/media"` plus the current flagship event detail slugs
(`/events/reframe-2025`, `/events/beyond-boundaries-2024` — see the
Signature/Signal section below) — these are the only dark heroes (white
content over them); every other public page opens on a cream hero (ink
content). Opening a menu/drawer at the top of a dark hero tints the bar deep
maroon; everywhere else the open state is the cream surface. If you add a new
dark-hero page, extend the `heroIsDark` check or the top state will show ink
links over a dark background. The desktop and mobile nav CTA reads "Get
tickets" → `/signal` only when `SIGNAL_LIVE` is `true`; while it's gated the
CTA reverts to its pre-Signal "Subscribe" → `/subscribe` (see the `SIGNAL_LIVE`
bullet below — don't hardcode "Get tickets"/`/signal` here again, it's
computed from the flag). The bar's `top` is also not always `0`: it reads
`var(--banner-offset, 0px)` so a page-specific promo banner (currently only
Signal's) can push it down without touching this shared file per page — see
the `SignalPromoBanner` bullet below.

**On `/signal` the CTA opens the Humanitix pop-up instead of navigating**
(2026-08-21). It used to be a `<Link>` to `/signal`, so on the one page where
someone is most likely to press it, the button looked live and did nothing.
That page loads the widget script, which intercepts clicks on
`TICKET_POPUP_URL`, so `ticketsInPlace` swaps the `<Link>` for an `<a>` with
that href. Two details: the tracking is on `pointerdown`, since the widget
swallows the click before React sees it (see the Meta Pixel section), and the
href is a real working URL, so a page where the widget hasn't loaded navigates
to checkout rather than doing nothing. The button is rendered by `renderCta`
rather than an inline component, because the desktop bar and the mobile drawer
style it differently and a component defined during render would remount the
anchor on every render of Nav.

**The bar retreats on the way down and returns on the way up** (2026-08-21),
which is where the vertical space on a phone comes back from: banner plus nav
is 99px of permanent chrome, and this hands the nav's 57px of it back while
you are reading. Four things in it are deliberate:
- **It is a `transform`, not a change to `top`.** `top` belongs to the banner
  (`--banner-offset`) and animating both would have the two fighting over one
  property. `translateY(-115%)` clears the bar's drop shadow as well as its
  box, and since the banner is z-60 against the nav's z-50, any part still on
  screen slides in behind it rather than over it.
- **An open menu or drawer always wins** (`barRetreated = retreated &&
  !barExpanded`), or tapping the burger low on a page would slide the drawer
  away as it opened.
- **Two guards stop it feeling twitchy**: nothing happens in the first
  `HIDE_AFTER` (160) pixels, since at the top of a page there is nothing to
  reclaim and a bar that vanishes on the first flick reads as a glitch; and a
  movement under `DIRECTION_NOISE` (6px) is not treated as a direction at all,
  which is what keeps rubber-banding from flickering it.
- **It never retreats out from under the keyboard.** If focus is inside the
  bar the scroll handler leaves it alone, and `onFocus` on the `<nav>` brings
  it straight back, so tabbing can't strand someone on an off-screen control.
  The scroll listener tracks its previous offset in a plain local, not state:
  it is written on every scroll event and must not re-render anything.

## Events, the Upcoming menu, and "past" hygiene

The header **Upcoming** menu auto-injects any `cms_events` row that is
`status = announced` + `show_in_nav = true` (see `getNavConfig` in
`lib/cms-content.ts`). Status is the source of truth: when an event has
happened, set it to **Past** in `/admin/events`, or it stays in Upcoming
forever. The 60-Second Talk Night (16 July 2026) is now a past `special`;
its recap lives at `/60-second-talk-night` and it is surfaced on `/salons`
with a hardcoded row (a `special`, so the CMS salon query does not catch it).

**The Student Speaker Competition is retired for the year, not deleted**
(2026-09-06, entries closed on schedule 6 September 2026). Nothing that
holds an entry was touched: `student_speaker_submissions`, the API route
and `StudentSpeakerEntryForm.tsx` are all untouched, and its Forms hub entry
(`app/admin/forms/registry.ts`, slug `student-speaker`) is flagged
`archived: true` the same way Talk Night's is, so the rows and the
`/admin/forms/student-speaker` route stay intact, just off the dashboard
chips and tile grid. `/admin/events` now also links straight to those
submissions: `EventsTable.tsx` renders a "Submissions" button next to any
event whose title matches `/student speaker/i`, since entries live in their
own table rather than the generic `event_attendees` the Attendees/Feedback
buttons read. The public page `/student-speaker-competition` was rewritten
from a live entry form to a short closed notice (the pre-2026-09-06 version
with the entry form, prizes and how-to-enter steps is in git history — pull
it back rather than rebuilding by hand when 2027 entries open), and the
promoted links were pulled: `lib/nav-fallback.ts`'s Upcoming menu and
`CursorSpotlightHero.tsx`'s ticker no longer mention it. **The `cms_events`
row itself still needs flipping by hand** in `/admin/events` (status to
Past, "Show in nav" off), same as every other retired event above; nothing
here does it automatically since there is no code path that flips event
status on a date.

## Event attendees + feedback (generic, per-event)

Any event can keep an attendee list and collect feedback, keyed on
`cms_events`. Two service-role-only tables (RLS on, no anon/authenticated
policies): `event_attendees` (one row per person, guests expanded, a flexible
`details` jsonb, plus a `feedback_token` and `feedback_requested/reminded/
completed_at`) and `event_feedback_responses`. All access goes through
`lib/event-feedback.ts` (`import "server-only"`, uses `getAdminSupabase`).

- Admin: `/admin/events/[id]/attendees` (import from Talk Night registrations,
  Youth Futures Lab EOIs, or CSV; export; "Email everyone" deep-links Quick
  Compose; "Send feedback request") and `/admin/events/[id]/feedback`
  (responses + stats + CSV). Both routes still exist as standalone pages,
  but their actual content is factored into `AttendeesContent.tsx` /
  `FeedbackContent.tsx` (2026-09-06) so the Events list's modals (below) can
  render the identical thing without the page's back-link/PageHeader chrome.
  The page and the modal share one implementation, not two. Each
  registration-table import (`importTalkNightAttendees`,
  `importYouthFuturesAttendees` in `lib/event-feedback.ts`) stuffs its
  source-specific fields into `event_attendees.details` (jsonb) rather than
  adding columns, so a new import source needs no migration. **Student
  Speaker Competition is deliberately NOT here**: its entries live in
  `student_speaker_submissions`, not `event_attendees`, and only ever get a
  Submissions chip on the Events page (raw `SubmissionsTable`, same as the
  Forms hub). An `importStudentSpeakerAttendees` existed for one session
  (2026-09-06) and was removed the same day once it became clear it just
  duplicated the Submissions chip; don't reintroduce an Attendees import for
  a form that already has its own table.
  - **This is also where a past registration table's audience now lives for
    emailing, on purpose.** Quick Compose's saved audience chips
    (`app/admin/emails/audiences.ts`) used to include Talk Night, Youth
    Futures and Student Speaker; all three were removed 2026-09-06 because
    emailing a closed event's people belongs scoped to that event, not as a
    generic sitewide list. Import the table here, then use "Email everyone"
    on this same page — same underlying addresses, now attached to the
    event (so, e.g., a Student Speaker follow-up with a link to photos goes
    out from here, not Quick Compose). Don't re-add a registration table as
    a Quick Compose audience; add its importer here instead.
  - **`AttendeesTable.tsx`'s Details column and CSV export only show the
    `details` keys they know the name of** (`detailSummary()`: `school_name`,
    `student_count`, `attendance_type`, `idea`/`reason` today). A new import
    source's own fields land in `details` fine but render as nothing until
    someone adds them here too — this is exactly the bug that shipped once
    already (Youth Futures Lab's `school_name` was imported correctly from
    day one but invisible on the page until `detailSummary`/the CSV header
    were taught about it, 2026-08-25). Add any new import's headline fields
    to both places in the same change, not just the import function.
- Feedback glance overview: the feedback page opens with one metric card per
  question, not just avg rating. Aggregation is `lib/feedback-summary.ts`
  (pure, no server-only deps, runs client + server); cards render in
  `FeedbackOverview.tsx`. Native responses are mapped onto the same
  `ImportedQuestion` / `ImportedResponse` shape so one summariser drives both.
- Imported historical feedback (events run before this flow existed) is a
  committed static archive in `lib/imported-feedback.ts`, keyed by
  `cms_events.slug`, NOT in Supabase: the per-event question sets differ from
  the native schema, and a committed module dodges the SQL-paste corruption on
  long free-text. Generated from source CSVs by a parser (edit the CSV +
  re-run, do not hand-edit rows). Rendered read-only by `ImportedFeedback.tsx`
  under "Archived feedback". Each dataset has a `tedScore` slot (null shows an
  "Awaiting" placeholder); fill it by hand when TED provides the score. Current
  datasets: `newcastle-2050-salon`, `reframe-2025`, `youth-futures-lab`
  (added 2026-09-06 from a Google Form export, teacher/contact feedback
  rather than students, only 2 responses, hand-added rather than via a
  parser script since none existed to extend; source CSV kept at
  `../Source-Data/youth futures lab feedback.csv`).
- Public form: `/feedback/[slug]?t=TOKEN`, one token per attendee, reuses
  `SubmitLockForm` + anti-spam, posts to `/api/event-feedback`. Nav hidden,
  noindex. Dev preview: `?t=preview` (form) / `?t=preview&done=1` (thank-you).
- Emails in `lib/email-templates.ts`: `feedbackRequestEmail` (rich follow-up:
  gated recap teaser, partner thank-yous via `TALK_NIGHT_FEEDBACK_EXTRAS`,
  directors' sign-off) and `feedbackReminderEmail`. Partner logos are
  transparent PNGs for mail-client support (`public/images/partners/*.png`);
  webp is site-only. Preview all at `/dev/emails`.
- Reminder: `processFeedbackReminders()` runs inside the existing
  `/api/cron/newsletter` cron, one nudge to non-responders after 3 days,
  claim-first so runs can't double-send.
- Migrations (hand-applied): `20260718_talk_night_feedback.sql` then
  `20260718b_event_feedback_yesno.sql`.

## Modal-first admin CRUD, and the Events page's per-event chips (2026-09-06)

Five admin list pages (Events, Talks, Speakers, Team, Sponsors) were
rebuilt from "list page + separate `/new` and `/[id]` edit pages" into
"list page, everything opens as a modal." Two changes, applied identically
across all five:

- **Icon-only row actions: a dedicated Edit `IconButton` plus a Delete
  `IconButton`, not a clickable row.** The first cut (2026-09-06) made a
  row's name/thumbnail itself the Edit trigger with no separate icon, on the
  theory that a second affordance next to a clickable row is redundant —
  reverted the next day (2026-09-07) after it shipped genuinely broken and
  unclicked-tested: on Talks/Speakers/Team/Sponsors the row content sat
  inside `Modal.tsx`'s trigger-wrapping `<span onClick>`, so a `col-span-2`
  class meant for the outer `<li>` grid was applied to a `<div>` nested
  *inside* that span instead of to a real grid item — the span itself,
  auto-placed into the grid's first (narrow, e.g. `56px`) track, was the
  actual child, so the whole row (thumbnail + name + meta) rendered
  squeezed into that one track with text overflowing across the other
  columns. `Modal.tsx`'s wrapper span now carries `style={{ display:
  "contents" }}` so it can never be a grid item in its own right regardless
  of what it wraps (still a defensive fix worth keeping), but the real
  correction was giving every row a real, visible **Edit** button
  (`Pencil` icon) beside Delete rather than relying on an invisible
  click-the-row affordance — matches what "click things, don't click text"
  actually looks like, and is what `IconButton`'s own doc comment already
  described before the row-trigger version shipped over it. Delete is
  `IconButton` (in `app/admin/ui.tsx`: a plain `onClick` round icon button,
  `tone="neutral"|"danger"`), the icon-only equivalent of `PendingIconButton`
  (`app/admin/PendingButtons.tsx`) for the `useOptimistic` + `confirm()`
  delete flow these five lists all use, which isn't a `<form action>` so
  `PendingIconButton`'s `useFormStatus` dependency doesn't fit. Edit is the
  same `IconButton` (`tone="neutral"`, `Pencil` icon) as a `Modal` trigger,
  wrapping the same Form the row used to open. The Events page's per-chip
  triggers (Submissions/Attendees/Feedback/Impact report/Demographics, see
  below) got the same `cursor-pointer` fix on their own render: they were
  plain `<span>`s with no button semantics, which is why hovering one
  showed a text-select cursor rather than a pointer — now a real `<button>`.
  That confirm-then-optimistically-remove-then-call-the-action delete flow
  is `useOptimisticDelete` (`app/admin/useOptimisticDelete.ts`), a shared
  hook rather than five copies of the same ~15 lines: pass `items`,
  `getKey`, `fieldName` ("id" for Events/Talks/Sponsors, "slug" for
  Speakers/Team, matching what the delete action's `FormData` expects), the
  confirm copy, and the action itself. Add's own duplication got the same
  treatment: `AddRecordButton` (`app/admin/AddRecordButton.tsx`) is the one
  "Add X" Modal+PrimaryButton wrapper, taking a `label` and the
  already-configured Form as `children`, replacing four near-identical
  `AddSpeakerButton`/`AddSponsorButton`/`AddTalkButton`/`AddTeamMemberButton`
  files that differed only in which Form/props they rendered.
- **Edit and Add both open `app/admin/Modal.tsx` (`size="xl"`, 960px)**
  wrapping the existing Form component unchanged apart from its chrome: drop
  the `md:sticky md:top-8` preview aside (redundant once you notice
  `ImageUploadField` already shows its own thumbnail preview inline, only
  Talks, which has no image field, keeps an inline video-thumbnail preview,
  now folded into the Video card instead of a side column) and swap the
  `fixed inset-x-0 bottom-0 ... md:left-[260px]` save bar (assumes it's the
  only thing on the page; inside a portalled modal it would float over the
  wrong thing) for `sticky bottom-0 -mx-5 -mb-5 ... px-5 pb-5 pt-4`, which
  bleeds past `Modal.tsx`'s own `p-5` body padding so the bar still reaches
  the modal's true edges while staying pinned within the modal's own
  scrolling container: same idea as `NewsletterEditor.tsx`'s sticky action
  bar, adapted for a padded scroll parent instead of a plain page. A
  redirect inside the server action (unchanged) is what "closes" the modal:
  the page navigation this triggers remounts the row, so the modal's own
  `open` state resets to closed with no extra client code needed.
  - **"Save & add another" was dropped everywhere**, not preserved. It
    existed to avoid a page reload when adding several records in a row;
    a modal already makes "add another" one click (close, hit Add again),
    so keeping the feature would have meant redirecting a create action back
    to a `/new` page that no longer exists as a real form.
  - **Team and Sponsors needed no new data-fetching** (their list query
    already `select("*")`s everything the form uses). **Speakers** needs
    `talks` + `events` dropdown options, previously fetched only on the
    `/new` and `/[slug]` pages; now fetched once in `app/admin/speakers/
    page.tsx` and threaded through to every row's modal and the Add-speaker
    button.
  - **Events has no "Add" step at all** (see below): this is the one place
    the pattern differs. `createEvent` (and the now-unreachable `slugify`
    helper it alone used) was deleted from `app/admin/events/actions.ts`,
    and `EventForm.tsx` dropped its `mode` prop entirely (it's edit-only
    now: hardcoded "Save changes", `initial.id` always present).
  - **Every retired `/new` and `/[id]`/`/[slug]` route is now a one-line
    redirect** to its list page (`app/admin/talks/new/page.tsx`,
    `.../[id]/page.tsx`, and the equivalent pairs under `speakers/`,
    `team/`, `sponsors/`, `events/`), same precedent as the
    `/admin/student-speaker-competition` → Forms-hub redirect. Nothing
    links to them any more, but a stale bookmark or an old email link lands
    safely on the list instead of 404ing or showing dead chrome.

**The Events page went further: chips are per-event, not a fixed set
applied to every row.** The old logic showed Attendees/Feedback/Impact
report to any `status === "past"` event and a Tickets link to any title
matching `/signal|2050/i`, which is exactly the "same thing every time"
problem that prompted this rebuild (Student Speaker had both an Attendees
AND a Submissions button pointing at overlapping data; several past events
got an Impact report button with nothing to report). The replacement, in
`app/admin/events/page.tsx`, is mostly **data-driven** rather than a
hardcoded per-slug list, so a chip only ever appears when it's backed by
something real:

- **Submissions:** opt-in map (`SUBMISSIONS_FORM_BY_EVENT_SLUG`, today just
  `{ "student-speaker-competition": "student-speaker" }`, a `cms_events`
  slug → `FORM_REGISTRY` slug). Renders the exact same `SubmissionsTable`
  props `app/admin/forms/[form]/page.tsx` passes, fetched server-side and
  handed to the modal as pre-rendered content, no navigation to the Forms
  hub needed to see or act on an entry. This is what Student Speaker gets
  INSTEAD of an Attendees chip, not in addition to one (see the note in the
  Event attendees + feedback section above).
- **Attendees:** opt-in set (`ATTENDEES_IMPORT_EVENT_SLUGS`, today Talk
  Night + Youth Futures Lab: the two events with a real registration table
  to import from). Renders `AttendeesContent` (shared with the standalone
  page, see above).
- **Feedback:** fully data-driven, zero hardcoding, shown when
  `getEventIdsWithFeedback()` (new, `lib/event-feedback.ts`, one query
  across every event's `event_feedback_responses`) contains the event, OR
  `importedFeedbackForSlug()` has an archive for its slug. This one rule
  reproduces every constraint asked for with no per-event exceptions: Talk
  Night and Youth Futures Lab get it from native/imported data, Newcastle
  2050 and Reframe already have imported archives, Beyond Boundaries and
  Student Speaker have neither so they get nothing, Signal hasn't happened
  yet. Renders `FeedbackContent` (shared with the standalone page).
- **Impact report:** opt-in set (`IMPACT_REPORT_EVENT_SLUGS`, today just
  `youth-futures-lab`), the one chip that genuinely can't be inferred from
  existing data: its whole job includes *starting* a report from nothing.
  Renders `ReportsListContent` (list + "start a new report" form, extracted
  from `reports/page.tsx` the same way); each report's own **link still
  goes to the full-page editor**
  (`reports/[reportId]/ReportEditor.tsx`, 759 lines with a live iframe
  preview and PDF generation), confirmed during planning that this one is
  genuinely not modal material, unlike the list around it.
- **Demographics:** fully data-driven, replacing the old `/signal|2050/i`
  regex and the "Tickets" link-out to `/admin/tickets` entirely (both
  Newcastle 2050 and Signal now get this instead). `listHumanitixEvents()`
  is called ONCE for the whole page, matched against each `cms_events` title
  by the same loose two-way substring check `/admin/tickets`'s own `?q=`
  match and `lib/ticket-summary.ts` already use (`namesMatch()` in
  `page.tsx`), so a future ticketed event gets this chip automatically,
  no title to add anywhere. `getHumanitixEventStats` is then called only for
  matched events (not every event on the page), gated on `sold > 0` same as
  `/admin/tickets`. Renders the extracted `DemographicsContent`, see below.
- **Edit:** every row's name/thumbnail, per the modal-first section above.
- **No "Add event" button.** Removed from `app/admin/events/page.tsx`
  entirely: new events are added by hand via SQL/Supabase now, not through
  this form. `/admin/events/new` redirects to `/admin/events`.

All five chips' content is fetched and rendered **server-side in
`page.tsx`**, then passed down as pre-built `ReactNode` props into
`EventsTable` (a `"use client"` component, needed for its `useOptimistic`
delete). A server component can be passed as a child/prop into a client
component with no special handling, so there's no client-side
fetch-on-modal-open anywhere in this feature. The trade-off, same one
`/admin/tickets` already accepts for its own per-event stats: the page does
a bounded burst of extra queries up front (one per event that actually
qualifies for a chip, not one per event unconditionally) rather than
fetching on demand. Per event, that burst runs as one `Promise.all` (the
Submissions query, Attendees fetch, Feedback fetch, and Impact-report's
`getReportEvent` step are independent of each other), not a chain of
sequential awaits; only `listReports`/`getEventImpactData` stay sequential
after that, since both genuinely depend on `getReportEvent`'s result.
Demographics needed its own fix on top: matching against **live**
Humanitix data on every page load was slow and uncached, so
`getHumanitixEventsWithSalesCached` (`app/admin/tickets/demographics.tsx`,
`unstable_cache`, 5 min, same rationale as `getTicketPurchaserEmailsCached`
in `lib/segment-audiences.ts`) fetches every Humanitix event with a sale
ONE time regardless of how many `cms_events` rows exist, and `namesMatch()`
in `page.tsx` does the (cheap, local) title comparison against that cached
list rather than re-querying Humanitix per event.

**A chip whose content is ALSO reachable as its own page needs a `returnTo`
field, not a hardcoded redirect.** `AttendeesContent`, `FeedbackContent` and
`ReportsListContent` are each rendered from two different places (their own
standalone page, and the modal here), but the server actions their forms
post to (`import*Action`/`sendFeedbackRequestsAction` in
`[id]/attendees/actions.ts`, `create`/`deleteReportAction` in
`[id]/reports/actions.ts`) call `redirect()` on completion, and a
`redirect()` has to name ONE destination. Both components take a `returnTo`
prop, threaded into a hidden `<input type="hidden" name="returnTo">` on
every form; the action reads `formData.get("returnTo")`, falling back to
its own standalone-page path if a caller ever omits it. The standalone pages
pass their own path (unchanged behaviour); `page.tsx` passes
`"/admin/events"`. The Submissions chip's `SubmissionsTable`, which is
generic across many forms (not just Student Speaker), got the same problem
solved differently: rather than adding a `returnTo` field to a component
used by seven other forms that don't need it, `deleteStudentSpeakerFromEvents`
/ `bulkDeleteStudentSpeakerFromEvents` (`app/admin/submissions-actions.ts`)
are separate action variants, swapped in only for the Events-page rendering
via `SUBMISSIONS_DELETE_OVERRIDE_BY_FORM_SLUG` in `page.tsx`. **Get this
wrong and it doesn't error, it just silently navigates away**: clicking
"Import Talk Night registrations" (or any of these forms) from the Events
page would work, then dump the admin onto the standalone sub-page instead
of back on `/admin/events`, caught by review before this shipped, not
found by any type-check.

**Demographics was extracted, not duplicated.** `Audience` (type),
`buildAudience()`, `DemographicsContent`, and `Breakdown` moved out of
`app/admin/tickets/page.tsx` into `app/admin/tickets/demographics.tsx`, so
both `/admin/tickets`'s own Demographics button (unchanged, already used
`Modal` this exact way) and the new Events-page chip import the same code.
`AudienceMap.tsx` stayed where it was (already a portable, prop-driven
client component, imported from its existing path by the new module).
`StatChip` did NOT move: it's only used by the ticket-sales card grid,
never by `DemographicsContent`. Added `import "server-only"` to
`lib/humanitix.ts` while touching this (it was Server-only in a doc comment
only, no enforced boundary) now that a second admin surface depends on it.

**The map's tile provider changed the same day, for an unrelated reason.**
`AudienceMap.tsx`'s Leaflet tile layer pointed at CartoDB's Positron tiles
(`basemaps.cartocdn.com`), a genuinely free, keyless CDN, until CARTO
started requiring an account/API key for it (September 2026), which showed
up as the map returning "API required" with no code change on our side to
blame. Replaced with Mapbox's raster tile endpoint
(`api.mapbox.com/styles/v1/mapbox/light-v11/tiles/...`, `tileSize: 512,
zoomOffset: -1`, the standard Leaflet+Mapbox 512px-tile recipe) using a
public (`pk.`) token in `NEXT_PUBLIC_MAPBOX_TOKEN`, safe client-side by
Mapbox's own design (see `.env.local.example`). **Needs adding in Vercel's
project env vars before the map works in production.** It's in local
`.env.local` for dev, but nobody has confirmed it's set on Vercel yet.

## Signature events, Signal, and sponsors (2026-08)

Past-events browsing was rebuilt around three flagship-shaped destinations
instead of Talks/Salons/Speakers. The header's Past Events cards are now
**Signature / Salons / All Talks** (`lib/nav-fallback.ts`); Speakers dropped
off that menu (still reachable at `/speakers`, just not surfaced there).

- **`/signature`** is modelled on `/salons`: an upcoming card (Signal) up
  top, then past flagships (Reframe 2025, Beyond Boundaries 2024) below,
  each linking to its own event page. Built from `getEvents({ kind:
  "flagship" })`, no hardcoded event list.
- **Signal is the 2026 flagship**, not a separate thing: the CMS row titles
  itself "Signal" with `link_url = '/signal'` and a real `ticket_url`, slug
  `signal-2026` (renamed 2026-08-16 from the original placeholder
  `flagship-2026` to match the `<name>-<year>` convention of the other
  flagship slugs, `reframe-2025` and `beyond-boundaries-2024`, after a
  stray duplicate draft row titled "Signal" with slug `signal` was found
  and deleted), so `/events/signal-2026` redirects straight to the bespoke
  page, same pattern as `newcastle-2050-salon` and `60-second-talk-night`.
  The homepage's flagship tile and the nav's Upcoming item both link to
  `/signal` directly (hardcoded, not derived from the CMS row's link, so
  they work even before/without that row existing).
- **`/signal`** is a bespoke, fully dark-themed ticket-sale page (the one
  deliberate exception alongside `/` to `heroIsDark`, see above), with an
  ambient `NodeNetwork` background (`variant="light"`, low opacity, fixed).
  Content is standardised on one container everywhere:
  `mx-auto max-w-[1100px] px-5 md:px-6` — before standardising this, three
  different max-widths were in play and it read as misaligned; don't
  reintroduce a one-off width without a reason. Sections, top to bottom:
  full-bleed photo hero (date + Get tickets overlaid on the image, no
  separate light hero block above it), about, a **real data-driven "past
  editions" timeline** (`getEvents({ kind: "flagship" })`, already
  newest-first from `sortEvents`, so Signal leads; on mobile it's a
  horizontal scroll-snap carousel, `sm:` and up it's the static 3-up grid),
  a **speaker teaser** pulling Signal's own lineup via
  `getSpeakersForEvent(signalEvent.id)` — the whole section is hidden while
  that comes back empty (0 today; add via `/admin/speakers` with Event =
  Signal), and once there's at least one speaker it renders with an
  always-present dashed "Revealed soon ?" card appended after them (cap
  intentionally left uncapped, the mystery card is just always last),
  agenda, venue (verified real address, Corner Laman Street and Auckland
  Street, Newcastle NSW 2300, plus a Google Maps iframe embed with a CSS
  `invert()`/`hue-rotate()` filter so it doesn't look like a bright white
  hole in a dark page), a "make a weekend of it" panel (`WEEKEND_NOTES`:
  light rail from the Interchange, the dining deal, staying over, Darby
  Street, the after party — **no venue is named**, because those partners
  aren't signed; everything else there is plain Newcastle geography or
  already true of the ticket), sponsors, a
  single-open FAQ accordion (`components/FaqAccordion.tsx` — opening one
  question closes whichever was open before it; plain `<details>` tags
  can't do this since each tracks its own state; its `a` field takes a
  ReactNode, so an answer can carry a link. **The answer is always in the
  DOM and opens by growing `0fr` to `1fr`**: it can't be `{open && ...}`,
  since an element that doesn't exist yet has nothing to transition from,
  and the grid-row trick animates to the content's own height without
  measuring anything in JS. `inert` keeps the closed answer, and any link
  inside it, out of the tab order and the accessibility tree), a "see more
  events" band,
  then a **red** (`#e62b1e`) final CTA — deliberately not the same
  near-black as the footer directly below it, or the two blend into one
  another — and finally a **deep-maroon (`#2a0604`) mailing list section**,
  which exists in that colour so the page steps red to maroon to near-black
  footer instead of the band disappearing into the footer. That form is a
  plain POST to `/api/subscribe` like every other one, so it inherits the
  bot filter, the welcome flow and the `/thanks` redirect that fires the ads
  `Lead` event; nothing about it is bespoke.
  An **event partners ribbon** (the same `signalSponsors` list as the
  sponsors section, so a new partner appears in both with no code change)
  sits between the about section and the past-editions timeline. It has a
  top border only: the section under it opens with `border-t`, and two
  adjacent borders read as one doubled line.
  Several sections deliberately have **no eyebrow kicker** (2026-08-20: "The
  flagship story", "The day", "Tickets", "Good to know" were all removed).
  Their headings also lost the `mt-4` that spaced them from the kicker, so
  they sit flush against the section padding; re-adding a kicker means
  putting that margin back.
- **Get tickets everywhere opens the Humanitix pop-up widget**, not a new
  tab: `next/script` loads
  `https://events.humanitix.com/scripts/widgets/popup.js` (`strategy=
  "afterInteractive"`), and every ticket link's `href` is
  `https://events.humanitix.com/tedxnewy-signal/tickets?widget=popup`
  (`TICKET_POPUP_URL` in `app/signal/page.tsx`). The widget's own JS
  intercepts the click; the href is a real, working fallback URL if it
  doesn't load.
  - **The Humanitix slug has already changed once under us, silently.** It
    was `tedxnewy-signature-event` until 2026-08-19, when the listing moved
    to `tedxnewy-signal` and the old URL started returning a plain 404. The
    site kept rendering perfectly and every Get tickets button led to a dead
    end, because nothing here checks that the URL still resolves. If tickets
    ever "stop working" with no deploy behind it, curl the URL before
    reading any code: a 404 from events.humanitix.com is the whole answer.
    **The slug is now in ONE place in code**, `lib/tickets.ts`
    (`TICKET_URL` + `TICKET_POPUP_URL`), imported by `app/signal/page.tsx`,
    `FALLBACK_EVENTS` in `lib/cms-content.ts` and `components/Nav.tsx`. It was
    written out in three files until 2026-08-21; keep new consumers importing
    it rather than pasting the URL again. The live `cms_events` row still
    carries its own copy and has to be changed in the admin.
  - **The widget swallows the click event on those links.** Anything that
    needs to observe a ticket click (the ads pixel does) has to listen on
    `pointerdown`; a React `onClick` never runs. See the Meta Pixel section.
- **Partner logos are capped on BOTH axes, and some carry a per-name
  multiplier** (`LOGO_SCALE` in `app/signal/page.tsx`: University of
  Newcastle at 1.15x, Henderson at 0.75x since 2026-09-14, see below). Two
  separate things make one shared cap wrong:
  - Logos range from a near-square crest to a 10:1 wordmark, so a
    height-only cap lets the widest run three times the width of the others.
  - **How much of a logo file is actually ink varies wildly**, and
    `object-contain` scales the whole canvas, padding included. Henderson's
    original upload was 84% transparent padding (artwork 844x82 inside a
    1080x398 canvas) and University of Newcastle's 29%, so at the same cap
    their visible marks rendered far smaller than SRN's, which has none.
  - **So the multipliers are tuned to the files CURRENTLY uploaded**, and the
    upload and the number have to change together: a newly cropped file at an
    old multiplier renders roughly twice its intended size, an old padded file
    at a new multiplier about half.
    - **Both were re-cropped and swapped on 2026-08-21**, which is why
      Henderson has left the map (2 to 1) and UoN came down (1.5 to 1.15).
      Verified on production rather than assumed: the served files are
      SHA256-identical to the cropped masters, and the three logos measure
      150.0x14.6, 117.7x41.4 and 143.3x36.0 in the ribbon at 1280px.
    - Masters, the ink-vs-canvas measurements and the swap procedure live
      OUTSIDE the repo in `../Source-Images/partners/` (see its README).
      Measure a new file rather than guessing a number: compare the canvas
      against the bounding box of pixels with alpha above ~16.
    - Once every partner's file is cropped to its true content every
      multiplier reaches 1 and `LOGO_SCALE` can go away entirely.
  - **`/sponsors` was NOT unaffected by this, despite what an earlier note
    here claimed** (see the 2026-09-14 entry below): it had its own,
    separate bug.
  - **2026-09-14: Henderson had regressed, Frekl had never actually been
    fixed, and `/sponsors` had a real bug of its own.** Will flagged both
    logos "ridiculously small" again.
    - **Henderson regressed because someone re-uploaded a fresh file after
      the 2026-08-21 fix**, on an even taller blank canvas (1080x1920 vs the
      original 1080x398) with a different ink colour but the same mark
      (alpha-identical to the old cropped master). Re-cropped from the new
      file; multiplier stays absent (1) since a bbox-trimmed file needs none.
      Will separately asked for it to render smaller on `/signal` regardless
      of padding, hence the new deliberate `0.75` entry above, on top of
      whatever the uploaded file measures at.
    - **Frekl was never cropped in the 2026-08-21 pass at all**, despite the
      "Fixed by re-cropping those three logo files" line further down in
      this file (that line is now wrong for Frekl; left as-is below as a
      record of what was believed at the time). Its live file was also just
      128x40px, too small to look sharp at display size even once trimmed,
      so cropping alone wasn't enough here. Fix was a better source, not a
      filter: found Frekl's own official 1201x369 export
      (`Frekl-Primary-Lockup-Feather-Rgb-1200px-w-300ppi_1.png`, off their
      own Shopify CDN, already 0% padding), vectorised it to
      `frekl-cropped.svg` (`vtracer`, admin's `ImageUploadField` accepts
      `image/svg+xml`, UoN already ships as SVG in prod, so this is a proven
      path), and recoloured the near-white "Feather" source colourway to
      `#133A83` (Frekl's own most-used navy) since it would've been invisible
      on `/sponsors`' cream background and the tan that was live before
      looked like a compression artifact, not an intentional brand colour.
      **That recolour was a judgement call, flagged to Will, not a
      measurement** — easy to redo, it's a flat single fill. `/signal`
      renders every partner logo through `brightness-0 invert` regardless of
      source colour, so this only actually matters on `/sponsors`.
    - **`/sponsors` had a real, separate bug: its logo box fixed BOTH height
      AND width** (`h-16 w-40 sm:h-20 sm:w-48` with `object-contain`). With
      both axes pinned, a wide thin logo and a squarer one don't render at
      the same height even once their source files are perfectly cropped,
      because whichever axis is tighter for that logo's aspect ratio wins.
      Fixed in `app/sponsors/page.tsx` to the same pattern `/signal` already
      used: fixed height, width auto, a generous max-width cap
      (`max-w-[200px] sm:max-w-[240px]`) rather than a fixed width. Height
      has to be the one governing dimension for every logo in a row to read
      as the same size.
    - Full measurements, the Frekl colour discussion and file inventory are
      in `../Source-Images/partners/README.md`, same as the August pass.
      **No MCP or CLI Supabase write access was available in-session for
      this project** (the Supabase MCP connection only had Carelyt/ClearMaths
      mapped) — same limitation as August, so the crop/vectorise/recolour
      work and the `/sponsors` code fix happened first, then Will re-uploaded
      `henderson-cropped.png` and `frekl-cropped.svg` by hand via
      `/admin/sponsors`, confirmed live 2026-09-14.
- **`/signal` is excluded from the season announce pop-up**
  (`EXCLUDED_PREFIXES` in `components/SeasonAnnouncePopup.tsx`): the page is
  itself the announcement and already carries a promo banner, a sticky
  ticket button and a mailing list section. The `isExcluded` guard returns
  null for the whole component before the minimised branch, so this takes
  the "Join the club" edge tab with it, not just the card.
- **Doors are 1:30pm, not 2pm.** The venue panel and the Event JSON-LD both
  said 2pm until 2026-08-20, which is when the *talks* start; the agenda's
  own arrival slot (1:30pm to 2:00pm, "doors open") and the Humanitix
  listing both say 1:30. Three places state a time on this page — the venue
  panel, `AGENDA`, and `startDate` in the Event JSON-LD — so change them
  together.
- **The three ticket tiers on `/signal` are a COPY of the Humanitix
  listing, and nothing keeps them in sync.** `TICKET_TIERS` at the top of
  `app/signal/page.tsx` holds Concession ($59.99), Standard ($99.99) and
  Angel ($159.99), with wording taken from the listing rather than
  rewritten. Checkout charges whatever Humanitix says, so **a price changed
  there and not here is a page that lies about money**. Re-check the listing
  whenever tickets are touched. Details that are all deliberate:
  - **The fee is a bare "+ booking fee", never a figure.** It differs per
    tier and Humanitix can change it without telling us, so printing an
    amount is the fastest way to misstate a price. Don't "improve" this by
    adding the numbers back.
  - **Concession and Standard share one `STANDARD_INCLUDES` array.** They
    are the same offer at two prices; only eligibility differs. Keep both
    pointing at the one array so they cannot drift apart.
  - Concession names who the tier suits and does NOT demand a valid
    concession card, which is a deliberate softening of the listing's
    wording.
  - **Angel's list is Will's own copy**, including "Exclusive early access
    to the event as a thank-you", which is the one line NOT on the Humanitix
    listing. If the listing is ever rewritten, reconcile the two.
  - **First Release, and the free shirt with it, ended 2026-08-22**; the
    main release is what is on sale now. The offer lived in a banner above
    the cards, and that block was deleted with the release rather than left
    promising something checkout would not deliver. Anything tied to a
    single release belongs in that same throwaway shape, and the page's own
    promo bar copy (`SignalPromoBanner` at the top of `page.tsx`) has to
    move with it.
  - Cards do not deep-link a tier (the pop-up widget has no per-tier entry
    point), Standard carries the "Selling fast" badge via a `featured` flag,
    and the buttons sit in an `mt-auto` wrapper so they line up across the
    row however many lines each tier's list runs to.
  - Section order on the page is sponsors, then tickets, then testimonials,
    then FAQ, then recent events, then the red final CTA, then the mailing
    list band.
- **(Superseded 2026-10-13: `/sponsors` and `/signal` no longer read the sponsors CMS, see "Partners and event week, 2026-10-13" at the end of this file.)** **Sponsors are a CMS entity now**, not the old hardcoded `lib/data.ts`
  array: `cms_sponsors` (migration `20260813_sponsors.sql`, seeded from the
  old static list so nothing changed on first run), reader `getSponsors()`
  in `lib/cms-content.ts` (Supabase, falls back to the static array). Admin
  CRUD at `/admin/sponsors` under Content in the sidebar, mirrors the
  Speakers admin pattern exactly (`SponsorForm.tsx`/`SponsorsList.tsx`/
  `actions.ts`), with a logo upload field (`ImageUploadField`, folder
  `sponsors`). `/sponsors` and `/signal`'s sponsor strip both read
  `getSponsors()`; a sponsor with no `logo_url` still renders as a text
  wordmark on both, so adding a sponsor without a logo file never breaks
  the page. `/signal`'s strip additionally excludes a short hardcoded
  name list (`SIGNAL_SPONSOR_EXCLUDE` — currently Elqo, Newy Digital,
  Frekl) that Will wants on `/sponsors` but not on the ticket page; that
  list is a deliberate editorial choice, not a tier rule, so don't try to
  derive it from `tier` instead.
- Two backfill migrations were needed because `cms_talks`/`cms_speakers`
  predate the events CMS table and had never been linked to their event:
  `20260812_link_flagship_lineups.sql` (event_id backfill by matching the
  old `event`/`year` columns) and `20260812b_flagship_story_blurbs.sql`
  (replaced Beyond Boundaries' and Reframe's one-line blurbs with an actual
  short story, rendered as real paragraphs by `/events/[slug]` now that it
  splits `blurb` on `\n\n`). All four migrations from this work
  (`20260811_signal_event.sql`, the two above, and `20260813_sponsors.sql`)
  are applied to production as of 2026-08-13.
- This whole rebuild shipped on branch `signature-events-rebuild` and was
  merged to `main` on 2026-08-11 (Signature/Salons/All Talks, sponsors CMS,
  event page enrichments are all live in Production). Preview deploys had
  needed `SUPABASE_URL`/`SUPABASE_PUBLISHABLE_KEY` added to Vercel's Preview
  environment (see the Vercel access gotcha above); they weren't there
  before this branch, because every prior deploy went straight to
  Production.
- **The homepage `<title>` is derived from `SIGNAL_LIVE` too**, so it is not
  a separate thing to remember when tickets open: `HOME_TITLE` in
  `app/page.tsx` reads "TEDxNewy · Tickets coming soon!" while the flag is
  off and "TEDxNewy · Tickets on sale NOW!" once it is on. That string is the
  headline Google shows for a "TEDxNewy" search. Don't hardcode it back to
  one value, and don't add a second manual step: flipping the flag is meant
  to move the CTA, the redirects, the nav item AND this in one push. Google
  re-crawls on its own schedule, so the new headline takes days to show.
- **Signal itself is gated behind `SIGNAL_LIVE` in `lib/feature-flags.ts`**,
  which is **`true` and live in production as of 2026-08-21**: tickets are on
  sale. The flip was the scheduled merge of `claude/tickets-on-sale` into
  `main` that morning, so the merge itself was the go-live. Everything below
  describes what the flag does in each position and stays accurate whichever
  way it is set; the flag goes back to `false` when sales close and the site
  reverts on its own. While the flag is off,
  `/signal` and `/events/signal-2026` redirect to `/signature`, and the
  header's "Upcoming" menu shows a "Signal · Coming soon" row with no href
  instead of hiding it outright (`lib/nav-fallback.ts`'s static item, and
  `fetchNavConfig` in `lib/cms-content.ts` which strips `link_url` off the
  live DB-driven Signal row the same way — `eventsToNavItems` already
  badges any href-less event "Coming soon"). `/signature`, `/events` and
  the homepage's "Our recent events" section (which only shows past
  flagship/salon events now, see below) don't reference Signal at all while
  it's gated, and the header CTA reverts to its pre-Signal "Subscribe" →
  `/subscribe`. The rest of Signal (content, admin CRUD, the bespoke page
  itself) is fully built and live in the database, so **the flag is the only
  step in either direction**: setting it and pushing to `main` opens or closes
  the whole thing, and the redirects and nav gating above revert on their own.
  - **The flag drives the whole ticket-sales dressing, not just the page**
    (built 2026-08-20). Flipping it also swaps the homepage hero
    (`components/SignalHomeHero.tsx` replaces `CursorSpotlightHero`, i.e.
    "Ideas that refuse to sit still" is PAUSED, not deleted, and returns by
    itself when the flag goes back to false after sales close), mounts the
    site-wide announcement bar (`components/SiteBanner.tsx`), swaps the
    season pop-up to its tickets-on-sale variant, and moves the header CTA
    and `HOME_TITLE`. **Add anything new for the sales window to the flag,
    never to a second switch**: the whole point is that opening and closing
    sales is one line.
  - **Two CTAs, two destinations, on purpose.** The site banner and the
    homepage hero link to `/signal` (the event page sells the day, the
    tiers and the venue). The pop-up links straight to Humanitix checkout.
    Don't "tidy" them into one destination.
  - **The banner is site-wide but each variant has its own copy.**
    `SignalPromoBanner.tsx` is now parametrised (`message`, `shortMessage`,
    `ctaLabel`, `external`, `icon`, `storageKey`); `/signal` mounts it itself
    with whichever release is on sale (the main release since 2026-08-22,
    the First Release tee offer before that) and the Humanitix pop-up URL,
    `SiteBanner`
    mounts it everywhere else with the on-sale line and an internal link,
    skipping `/signal` (which has its own) and the routes where Nav hides.
    Only the site-wide one passes `storageKey`, so a dismissal sticks across
    navigations rather than returning on every click.
  - **On a phone the bar is ONE nowrap row and cannot be dismissed**
    (2026-08-21). Both halves of that are the same fix. It used to wrap: the
    copy ran two or three lines and the CTA dropped below it, and because
    `body` padding tracks the banner's height, a tall bar pushes every page
    down by that much. `/signal` was the worst at **114px**, the site-wide bar
    75px; both are now 42px. So the close button is `sm:` and up only, and the
    horizontal space it was reserving (`px-10`) holds the CTA inline beside
    the text instead. Below `sm` the row is `flex-nowrap`, so it physically
    cannot become a block again.
    - **That makes `shortMessage` load-bearing, not a nicety.** A caller
      passing only a long `message` gets it squeezed against the CTA on a
      narrow phone. Give every call site a short form that fits one line at
      375px and check it there.
    - **Losing dismissal on mobile is the trade, and it was asked for.** Don't
      "restore" the X below `sm` without also solving the height.
    - **Watch the JSX whitespace in that short copy.** `</strong> tickets`
      split across two lines renders as "Signaltickets": JSX strips the space
      between a tag and text that wraps. Use an explicit `{" "}`, which is
      what the original copy did and what a rewrite dropped for a moment.
  - **`body` now carries `padding-top: var(--banner-offset)`**
    (`app/globals.css`). The banner is `fixed` and publishes its height for
    the nav's `top`; with the bar on every page, the pushed-down nav would
    otherwise cover the top of every hero that knows nothing about it.
    `/signal`'s hero had that offset baked into its own `pt-[calc(...)]` and
    it was REMOVED in the same change: leaving it would double-count. A new
    page needs no offset handling at all. Add speakers via
  `/admin/speakers`, Event = Signal (the "Revealed soon" card keeps doing
  its job until then); sponsor logos upload via `/admin/sponsors`.
  **`/signal?preview=<SIGNAL_PREVIEW_TOKEN>`** (the token lives in
  `lib/feature-flags.ts`) bypasses the redirect for a private link while
  gated — obscurity, not real access control, and the page stays
  `robots: noindex` either way. Signal also has a real testimonials section
  now (`components/TestimonialCarousel.tsx`: one quote spotlighted at a
  time, auto-advancing every 5s with a cross-fade — always-on, no
  hover-pause, that was tried and explicitly removed — plus manual
  prev/next arrows that reset the timer, and dot indicators) sitting
  between sponsors and FAQ, seeded with real attendee quotes from past
  events (not placeholders — don't overwrite with lorem ipsum if
  refactoring nearby). Two more Signal-only pieces:
  `components/SignalPromoBanner.tsx` (dismissible top banner, early-bird
  offer copy) and `components/StickyTicketButton.tsx` (floating "Get
  tickets" pill, shown once scrolled past the hero and hidden again near
  the final CTA, brief bounce animation every 4s via `.cta-jump` in
  `globals.css`). Three things in that pill are load-bearing:
  - **It measures the hero element by `afterId`, not a fraction of the
    viewport.** The old `scrollY > innerHeight * 0.9` heuristic ran visibly
    late on phones: a `92vh` hero is measured against the LARGE viewport
    while `innerHeight` reports the small one with browser chrome showing,
    and the promo banner pushes everything down again. `/signal` passes
    `afterId="signal-hero"`; don't rename that id without updating the prop.
  - **The horizontal centring lives on the WRAPPER, never the anchor.**
    `.cta-jump` animates `transform` on the anchor and a CSS animation
    outranks a utility class, so `-translate-x-1/2` there is dropped the
    moment the bounce runs and the button sits half a width off centre.
    Same trap as the Scribble tilt. For the same reason the anchor
    transitions named properties, not `all`.
  - From `md:` up it sits **centred on the bottom edge** and grows past
    `DEEP_POINT` (45% of scrollable height): bigger type, stronger glow,
    and the `note` prop appears beside the label. Mobile keeps the corner,
    where a centred pill would cover what is being read.
  The banner is the one that reads/writes
  `--banner-offset` on `<html>` (see the header nav section above) —
  measured from its own rendered height via a ref, not hardcoded, so it
  stays correct if the copy ever wraps to two lines at some breakpoint.
- **The homepage's two event sections are both derived, and must stay that
  way** (`app/page.tsx`). `const [featured, ...olderEvents] = pastEvents`
  (already newest-first): the newest past event gets the "Just wrapped"
  feature, the next three fill the grid under "And that's just the latest."
  **Do not hardcode either.** The feature used to be pinned to the
  60-Second Talk Night, and when Youth Futures Lab happened it not only
  went stale, it hid the newer event completely: the grid filtered to
  `flagship || salon`, so a `special` fell through both sections and the
  most recent event appeared nowhere. The grid now takes every kind and
  excludes only the featured one.
  - Feature copy comes from the CMS row: `tagline`, falling back to the
    first paragraph of `blurb`, never both (matching how `/events` picks a
    description). Nothing on it is written in code.
  - **It degrades on purpose.** With no `hero_image_url` and no catalogued
    photos it drops to a single column rather than rendering an empty
    panel, and the three-frame gallery strip only appears once
    `event_photos` has rows. Both fill back in on their own; neither needs
    a code change.
  - **The image column is `w-full`, and it must not go back to
    `md:justify-self-end`.** Justifying to the end sizes a grid item to its
    content, and the content here is an aspect-ratio box whose only child is
    an absolutely positioned image, so there is nothing to measure and the
    entire panel collapses to a thumbnail on desktop. This shipped
    unnoticed because the branch had never rendered: `featuredImage` falls
    back through `hero_image_url` then the first gallery photo, and both
    were null until the Youth Futures Lab photos landed 2026-08-17.
  - **The hero frame and the photo strip are ONE link, to the event page**,
    not two links with the strip going to the gallery under a "See all N
    photos" caption. The caption read as a weak afterthought next to the
    big image and split the feature's attention; the event page carries its
    own gallery link, so the feature only has to get people there.
  - **"Check out our gallery" is a horizontal scroller at EVERY
    breakpoint**, a deliberate exception to the house
    carousel-on-mobile-grid-on-desktop rule. Three galleries show at a time
    on desktop (cards at `lg:w-[31%]`, so the next peeks in) and the rest
    are reached by scrolling, which keeps the section one band tall however
    many events accumulate. As a wrapping grid it grew a second row the
    moment a fourth gallery was published.
- **An event with no `hero_image_url` gets a red "Photos coming soon" card,
  not a blank one** (`components/PhotoPending.tsx`). It paints its OWN brand
  gradient over the panel, deliberately overriding the event's `kind` colour,
  so a photo-less Salon or special doesn't show up navy or teal: an
  awaiting-photos card should read as one state, and those kind colours are
  tuned to sit behind photography, not text. One `PENDING_GRADIENT` constant
  in that file controls it everywhere. Automatic and self-clearing: nothing is
  added per event, and setting the hero image in `/admin/events` swaps in the
  real photo with no deploy. It reaches `/events`, `/salons`, `/signature`,
  the homepage grid and the recent-events band because those all render
  through `EventRow` or `PastEventCard`. **Give any new event card component
  the same `image ? <PhotoFill/> : <PhotoPending/>` fallback.** The one
  exception is the homepage "Just wrapped" feature, which drops to a single
  column instead (a placeholder at that size reads weaker than clean
  full-width text; in a grid a missing panel breaks the rhythm).
- **A row of cards is a swipe carousel on mobile and a grid on desktop.**
  This is the house pattern; use it for any new multi-card row rather than
  letting three or four tall cards stack into a very long phone scroll. Live
  on both homepage card rows, the homepage Participate row, `SpeakerCarousel`
  and the Signal past-editions timeline. The recipe, and every part of it is
  load-bearing:
  ```
  ul:  carousel-scrollbar -mx-5 flex snap-x snap-mandatory scroll-pl-5
       gap-5 overflow-x-auto px-5 pb-4
       md:mx-0 md:scroll-pl-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0
  li:  w-[78vw] shrink-0 snap-start sm:w-[46vw] md:w-auto
  ```
  - `-mx-5` + `px-5` is a **bleed**: the row runs to the screen edge so the
    next card peeks in and reads as swipeable, while the first card still
    lines up with the body text.
  - **`scroll-pl-5` is not optional.** `snap-start` aligns to the scrollport
    edge, which the negative margin has moved to the screen edge, so without
    matching scroll-padding every card *after a swipe* lands flush against
    the edge while only the first respects the margin. Keep the value equal
    to the horizontal padding (`px-5` → `scroll-pl-5`; `md:px-6` →
    `md:scroll-pl-6`).
  - Card width in `vw` with `shrink-0`, so the peek is proportional.
  - `.carousel-scrollbar` (globals.css) hides the bar on touch and shows a
    slim one from `md` up, where there's no swipe gesture.
  When a row is a dense grid rather than cards (the admin calendar), the
  mobile fallback is an **agenda list** instead: seven columns never fits.
- **Brand consistency rules for anything new.** Take colour from the system,
  don't invent it: `app/admin/section-theme.ts` for admin surfaces, and on
  the public site the brand red `#e62b1e` (hover `#b91404`), deep maroon
  `#3d0a05`/`#2a0604` for dark sections, cream `#f4efe6`, ink `#000000`.
  **These were unified on 2026-09-27, site-wide and in the brand guide:** the
  on-screen "web red" `#e02214` became official TED red `#e62b1e`, ink
  `#141210` became pure black, and "cream light" `#f9f5ec` was folded into
  the one cream (the `cream-light` token is gone; sections that alternated
  cream and cream light now read as one surface). Their `rgba()` forms
  moved with them (`rgba(0,0,0,a)` for ink tints). Don't reintroduce a
  near-miss shade: use the token or the exact hex. The red social icons in
  `public/brand/social/*-red.png` were recoloured to match.
  A **holding or empty state is red**, never a section's own accent colour
  (see `PhotoPending` above), so "waiting on content" reads the same
  everywhere. The tab and iOS icons (`app/icon.tsx`, `app/apple-icon.tsx`)
  are a bold white "x" in the brand red, matching the circular socials
  avatar; the tab one is a transparent-cornered circle, the iOS one is
  full-bleed and opaque because iOS fills transparency with black and applies
  its own mask. Change one, change both. A four-letter "TEDx" wordmark was
  tried in the tab icon and dropped: at 16 to 32px a wordmark turns to mush,
  a single mark stays legible. The X is **drawn as two rotated bars, not a
  typed character**: a glyph sits on its baseline and rendered ~3px low and
  slightly right (its centring uses the advance width, which includes
  trailing letter-spacing). Don't simplify it back to text. Constraints are
  in the files: keep the bars' half-diagonal inside the circle radius, and
  keep the bar height EVEN or the mark lands on a half pixel and drifts low.
- **Flagship (Signature) event detail pages get the Signal treatment.**
  `app/events/[slug]/page.tsx` branches on `event.kind === "flagship"`: a
  full-bleed photo hero with title/meta overlaid (same visual language as
  `/signal`), a full-width story (no `max-w` clamp on the blurb paragraphs),
  and a speaker lineup that's a swipeable horizontal carousel
  (`components/SpeakerCarousel.tsx`: touch/trackpad swipe on every
  breakpoint via `snap-x snap-mandatory overflow-x-auto`, plus prev/next
  arrow buttons and a visible slim scrollbar — `.carousel-scrollbar` in
  `globals.css` — from `md:` up, since a mouse has no swipe gesture of its
  own) instead of a grid. Salon/special events keep the original text-hero
  + grid layout. Because Nav.tsx's `heroIsDark` check is a hardcoded
  pathname allowlist (it has no access to the event's `kind`), the two
  current flagship slugs (`/events/reframe-2025`,
  `/events/beyond-boundaries-2024`) are hardcoded into that check alongside
  `/signal` — add any future past-flagship slug there too, or its header
  will render ink-on-dark.
- **Nav "Past Events" card images and sponsor logos both had the same root
  cause: unoptimised source files, not a code bug.** The original Salons/
  All Talks nav card images and the University of Newcastle/Henderson/Frekl
  sponsor logos all rendered smaller or slower than their neighbours purely
  because of the source asset, not the box/CSS around them — worth checking
  first if a "why is this one image slow/small" question comes up again.
  The nav card images (`lib/nav-fallback.ts`) are now `/images/nav-
  signature.webp`, `/images/salon-2050/community-event.webp`, and
  `/images/nav-all-talks.webp`: properly sized/compressed WebP (~100-120KB)
  reusing real event photos, replacing a `salon-whatif.jpg` that was never
  loaded anywhere else on the site (always a cold cache fetch) and a
  `stage-benjie.jpg` that, while reused elsewhere, was a ~450KB unoptimised
  JPG. Sponsor logos on `/sponsors` (`app/sponsors/page.tsx`) render inside
  a fixed `h-16 w-40` (`sm:h-20 sm:w-48`) box with `object-contain`, but
  that alone doesn't fix a logo whose *source file* has large transparent
  padding baked in (object-contain scales the whole canvas, padding
  included) — the University of Newcastle/Henderson/Frekl files had 68-81%
  transparent vertical padding, invisible until you diff the canvas size
  against the actual opaque-pixel bounding box. Fixed by re-cropping those
  three logo files to their true content and handing them to Will to
  re-upload via `/admin/sponsors`; no code change fixes a padded source
  file. **Frekl was actually NOT part of that fix, and Henderson later
  regressed** — see the 2026-09-14 entry in the `LOGO_SCALE` bullet above
  for what really happened to each, plus a real `/sponsors` layout bug this
  note doesn't mention.
- **Body paragraphs go full-width, not headings.** Site-wide, `<p>` (and a
  couple of `<blockquote>`/`<div>`) elements that sit alone in a genuine
  single-column section (no adjacent 2-column element, not a centred
  empty-state message, not a photo caption overlay) had their
  `max-w-[Nch]` reading-width clamp removed so they fill the section like
  the heading above them does. Headings keep their clamps (they're there
  for balanced wrapping, not reading width) as do paragraphs that are
  legitimately narrow by context: 2-column/CTA-row layouts, centred hero
  taglines, centred empty-state or confirmation messages, modal dialogs,
  and photo captions overlaid on an image.
- **Youth Futures Lab is a past Salon with a full recap page.** It ran
  7 August 2026; its `cms_events` row is `status = past` (flipped by hand
  2026-08-13) and its kind is `special`, so the salon query doesn't catch
  it. It's surfaced on `/salons` under "Past salons" as a hardcoded row
  *above* 60-Second Talk Night, since it's the more recent of the two
  (7 August vs. 16 July 2026); those two rows are manually ordered, not
  sorted. `app/youth-futures-lab/page.tsx` was rebuilt from a "recap coming
  soon" placeholder into the real recap (2026-08-13): autoplay hero clip,
  an arrival strip, a "Smart. Kind. Real." section, the ten questions as a
  scroll wheel (`components/FocusWheel.tsx`, below), a three-moment photo
  band, the full recap video, and a
  gallery section that renders a real 6-photo teaser once `event_photos`
  has rows for it and a "gallery coming soon" card until then (so no code
  change is needed when the photos land). **The photos landed 2026-08-17**
  (76 of them, on Blob), so the teaser is live and the coming-soon branch
  is now just the fallback. The same batch supplied the page's seven
  committed feature photos in `public/images/youth-futures/yfl-*.webp`:
  `yfl-card` is the event's `hero_image_url` (so it is also the card on
  `/salons`, `/events`, the homepage feature and the recent-events band),
  three scene shots carry the arrival strip in the details section, and
  three carry the "From a blank table to a room full of ideas" band
  between the wheel and the recap video. Both of those rows follow the
  house swipe-carousel-to-grid recipe. Their captions are grounded in the
  day's run card (`../Source-Data/youth-futures-lab-resources/`), not
  invented: the solo thinking sprint, the roaming questions, the wheel
  that drew the running order. The whole page sits on one
  `var(--color-cream)` background with `Scribble` doodles scattered
  across every section, so they read as one continuous layer.
  Copy is drawn from the day's actual run sheet and workshop materials, in
  `../Source-Data/youth-futures-lab-resources/`. **Two standing copy rules
  for this page:** no "pitching"/"arguing" framing (teams "work an idea
  through" and "share" it), and Newcastle is a "region", not a "city".
- **`components/FocusWheel.tsx`** is the scroll-driven dial on
  `/youth-futures-lab`: a ring of icons that rotates as you scroll a tall
  track, bringing one question to the top at a time, with the heading,
  description, active question and progress dots all inside one sticky
  `100svh` frame. Four things in it are load-bearing and were each arrived
  at by fixing a real bug, so don't undo them casually:
  - The **index comes off raw `scrollYProgress`, never the spring.** A
    spring rings as it settles, so rounding its value flips the index back
    and forth across a boundary while the scroll sits still. That was the
    flicker. The spring drives the ring's rotation only.
  - **Hysteresis** (`STEP_THRESHOLD`, 0.62) means the copy changes only
    once the scroll has travelled most of the way to the next question,
    then holds, so it can't dither where a reader stops, and a fast flick
    jumps to the landing question instead of strobing through every step.
  - The copy **swaps in place: no `key` remount, no opacity animation.**
    Any fade-in paints the new text below full opacity for a beat, and
    that dip is itself the flash (from 0 it's a fully blank frame). Two
    earlier attempts to mask changes instead of removing their cause (a
    debounce, which deadlocked because every scroll event restarted the
    timer; then a velocity-driven blur, which just made the copy hard to
    read) are documented in the file so they don't get retried.
  - The text is **absolutely positioned in a fixed-height box**, or
    questions of differing lengths reflow the section on every step.
- **`components/Scribble.tsx`** is a small reusable decorative doodle:
  thirteen hand-drawn-style SVG presets (lightbulb, spark, squiggle,
  spiral, arrow, star, circle, burst, check, and four *different*
  underlines: vary them, one identical rule under every heading reads as
  a UI border rather than something drawn), plus optional `rotate` and
  `driftSeconds`. `pathLength=1` on every `<path>` so `stroke-dasharray`/
  `dashoffset` work regardless of actual path geometry, and an
  IntersectionObserver adds `.scribble-visible` (see `app/globals.css`)
  the first time each scrolls into view, "drawing" it in, after which a
  slow idle drift keeps it alive rather than freezing. Two gotchas:
  `overflow="visible"` is set on the svg because SVG clips to its viewBox
  and these paths are drawn to the edges, so without it every stroke is
  sliced in half; and the tilt rides on a `--sc-rot` custom property
  rather than `transform`, because the drift keyframes own `transform` and
  a CSS animation outranks an inline style (setting transform directly
  snaps every doodle back to 0deg the moment the drift starts).
  **These doodles carry a deliberate, narrow exemption from the global
  `prefers-reduced-motion` block** (requested by Will so the hand-drawn
  feel survives on phones with motion reduction on): the draw-in and a
  half-amplitude, half-speed drift still run. It's justified because
  nothing travels, scales, parallaxes or flashes. See the reduced-motion
  section below for the second, separate exemption list and the rule that
  decides what may join it.

- **A short list of UI reveals also survives `prefers-reduced-motion`**
  (2026-08-22, `app/globals.css`, added on request). The blanket block
  (`* { transition-duration: 0.01ms !important }`) was flattening the site's
  own feedback on any phone with motion reduction on: opening an FAQ row,
  changing testimonial quote and the Humanitix drawer all snapped, which
  reads as the page glitching rather than as calm. Exempt today:
  `.faq-panel`, `.faq-chevron`, `.quote-fade`, `.dot-morph` and `#hx-popup`.
  - **The rule for joining the list: nothing travels, scales, parallaxes or
    flashes.** These are opacity fades and a box growing to its own content
    height, in place. That is why the nav's retreat, `StickyTicketButton`'s
    bounce, `NodeNetwork`'s drift and the hero entrances are all deliberately
    still suppressed, and they were checked: with reduced motion emulated the
    nav still measures `1e-05s`.
  - **It is a list of selectors, not a `.keep-motion` utility, on purpose.**
    A utility is an escape hatch that gets sprinkled around until the
    preference means nothing. A list has to be edited, which is the moment to
    ask whether the new thing really belongs.
  - **`#hx-popup` restores Humanitix's OWN animation rather than adding one.**
    Their widget injects `<dialog id="hx-popup">` carrying
    `transition: transform 0.3s ease-in-out`, and our blanket rule was
    flattening it, so the side-car teleported into place. Verified sliding
    from x=390 to x=0 over ~280ms with reduced motion on. That id is a third
    party's, so if they rename it this quietly goes back to snapping, which
    is a safe way to fail.
  - Elements on this list must NOT also carry a Tailwind `duration-*` class:
    the two set the same property and which wins depends on stylesheet order.
    Durations live in the component via `--motion-ms` where they vary.
  - **Verify this with emulation, never by eye.** Puppeteer's
    `page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value:
    "reduce" }])` plus reading `getComputedStyle(el).transitionDuration` is
    how the above was confirmed; a suppressed transition and a working one
    look identical in a still.
  - **A stale dev server will hide CSS changes entirely.** These rules read
    as absent (`transition-duration: 0s`) against `next dev` while the built
    bundle had them. If a new rule in `globals.css` seems to do nothing,
    check the compiled chunk under `.next/` before debugging the CSS, or test
    against `npm run build` + `next start` on another port.

## Writing style

User preference: **no em or en dashes** in copy or docs. Use commas, colons,
or full stops. Applies to email copy, UI text, content, and these files.

## Retiring a form (standing rule, 2026-11-04)

Taking a form offline touches more than its page. Do all of these in the same change so the admin does not fill up with dead forms:

1. Remove its entry from `FORM_SOURCES` in `app/admin/notifications/sources.ts` (the Notifications page and Add recipient dialog read only that list).
2. Leftover `notification_recipients` rows for the form can stay (Will, 2026-11-04: harmless; the page ignores sources not in the list). Only delete them if Will asks.
3. Remove or hide its tab in the Forms hub (`app/admin/forms/registry.ts`) if the data is no longer needed day to day; keep the table and API route if the form may return (say so in the page's retirement comment).
4. Make the public page a closed notice or redirect, and check nav, sitemap and footer links.
5. Re-add the Notifications entry (and recipients) when the form comes back.

The Notifications page lists live forms only: Volunteers (`apply`), Speakers (`nominate`), Partners, Contact, Newsletter. Youth Futures Lab, Student Speaker Competition and 60-Second Talk Night were removed on 2026-11-04. "Applications" in the old list meant volunteer applications.

## Newsletter drafts as code (2026-10-13)

Draft campaigns can be generated rather than hand-built: write
`scripts/newsletter-drafts/drafts/<slug>.mts` with the helpers in
`scripts/newsletter-drafts/dsl.mts`, run
`npx tsx scripts/newsletter-drafts/build.mts <slug>`, then (since 2026-10-28)
apply the SQL it writes to `supabase/migrations/` yourself with the
`supabase-tedx` MCP `execute_sql`, verify with a read-back, and push the
images and scripts to `main` WITHOUT asking Will (his standing OK for draft
content; commit only the files for that task). Drafts land as
`draft` / `early`, never scheduled; a title that already exists is skipped.
Hosted images live in `public/images/newsletter/` and 404 until pushed.
2026-10-28: four Signal drafts built this way (thank-you plus three live
illustration emails by Alex Wegner of Sketch it Live, art from
`2026/Graphic Recording/`); their "view illustrations" buttons are a TODO. Full how-to, block cheat
sheet and house rules: `.claude/skills/tedxnewy-newsletter-drafts/SKILL.md`.
Image blocks also have a crop shape (`/api/newsletter-image`, Supabase-hosted
images only); full-width images and block spacing were reworked 2026-10-13
(no negative margins, one 18px rhythm).

## Partners and event week, 2026-10-13

- **One partner list, three places.** `/sponsors`, `/signal` (the "Event
  partners" ribbon and "Made possible by") and the `/signal/links` Partners
  modal all render `SIGNAL_LINKS_PARTNERS` (`lib/signal-links-partners.ts`).
  `components/PartnerTiers.tsx` is the shared lockup (primary pair, divider,
  supporting 2x2) with every dimension the modal's own number times a
  `scale` (1.5 on `/signal`, 2 on `/sponsors`). `variant="light"` is for the
  cream `/sponsors` page: logos flatten to black via `brightness-0`, and
  Sketch It Live swaps to `sketch-it-live-light.png` with `mix-blend-multiply`.
  Henderson has `heightScale: 0.8` (Will, 2026-10-13: about 20% smaller). It
  is width-limited in its column, so `PartnerTiers` applies a primary tier's
  `heightScale` as a max-width percentage, not a height. The `/signal/links`
  modal ignores `heightScale` for the primary tier on purpose.
- **The CMS sponsors table is now decoupled** from those pages (`getSponsors()`
  still exists, unused by them). `cms_sponsors` was refreshed to the same six
  by `supabase/migrations/20261013_sponsors_refresh.sql` (Will ran it). Admin
  edits to sponsors therefore no longer change the public pages; to restore
  that, make `PartnerTiers` read `getSponsors()` and map names onto the static
  list's scale and tier. `SIGNAL_SPONSOR_EXCLUDE`/`SIGNAL_LOGO_SCALE` in
  `signal-content.ts` are now unused by `/signal`.
- **Event week card on `/signal`** (was "Make a weekend of it"): heading
  "Make the most of event week.", no Compass icon, no transport line; the
  notes cover venue offers across 19 to 25 October, hotel rates 22 to 25
  October, Darby Street, King Street and Honeysuckle, and "the talks wrap up
  at 6:30pm and the drinks hour starts straight after" (deliberately does
  not say drinks are included). The button downloads
  `public/downloads/make-the-most-of-event-week-guide.pdf` (13.8MB copy of
  the Web Guide PDF; re-copy it if the guide is rebuilt). Share link for
  emails: `https://tedxnewy.com.au/downloads/make-the-most-of-event-week-guide.pdf`.
- **No canapes anywhere.** Will asked for all website mentions removed
  (2026-10-13); the `/signal` FAQ "Is food provided?" now just says the drinks
  hour follows the talks. Don't reintroduce it.
- **Event end time is 6:30pm**, not 6pm (agenda: drinks hour 5:30pm to 6:30pm).
- **(Superseded 2026-10-26, see "Supabase access from sessions" below.)** No
  Supabase write access from sessions here at the time: a production env pull
  was blocked by the permission classifier, so DB changes went out as SQL Will
  pasted into the Supabase editor.

## Round 3 notes (2026-10-18)

- Lockups in `public/brand/lockups/` (PNG and SVG) are cropped to the artwork with zero padding; anything sized from them uses the cropped ratio (`lib/template-docs.ts`, `lib/og-card.tsx`). Re-crop new lockups the same way.
- Resources overview is graphic tiles (`app/admin/ResourcesTiles.tsx`). Graphic editor groups are a single-open accordion and options are sliding toggles (`.adm-tog`).
- Email signature: see the "Email signature (2027 design)" section at the end of this file (the old `public/brand/sig/logo.png` signature was replaced 2026-11-20; the file is kept). Login takes an optional name (`jake`) for personal accounts; blank name keeps the shared-password scan. Personal accounts are made by a hand-run SQL kept outside the repo (it holds passwords).
- **Access is two switches (2026-10-19).** Everyone signed in sees every page except Settings. `can_edit` allows writes, `is_admin` also opens Settings and can always edit. Enforced centrally in `requireAdmin()` (`lib/cms-auth.ts`): a server action or non-GET request from a view-only sign-in is refused, Settings paths need admin, `/admin/account` is always allowed, and read-only actions pass `{ readOnly: true }`. The UI hides write controls with `.adm-write` (tagged on `PrimaryButton`, `DangerButton`, `IconButton`, `SecondaryButton write`) and `ReadOnlyGuard` (`EditContext.tsx`) locks server-action forms. Migration `20261019_access_permissions.sql` (hand-applied) adds the columns, `admin_login_email()` (password-only sign-in, throttled), the access RPCs, `cms_events.report_url`/`report_title`, and closes the Student Speaker event. Accesses link to team members via `cms_admins.team_slug`; `/admin/account` lets anyone change their password and edit their own team profile.

## Round 5 notes (2026-10-20)

- **Access is read or write per module, plus Admin.** Modules are the workspace keys `events`, `comms`, `partners`, `inbox`, `library` (Resources); Settings is admin only. `cms_admins.module_access` (jsonb, true = write) is set by the `set_admin_modules()` RPC; `can_edit` is kept as "writes anywhere" so the older RLS still lets writes through. `app/admin/access.ts` has `canWriteAt(path, access)`, used by `requireAdmin()` (server refusal), `EditProvider`/`useCanEdit()` (client, keyed on the current path) and the shell's `data-ro`. A path in no module (Home, API routes) falls back to "writes anywhere". The page is `/admin/access` (`/admin/admins` redirects). Migration `20261020_module_access.sql` (hand-applied, after `20261019`).
- **Team members carry their own sign-in and socials.** Adding a team member always makes a sign-in (password shown once). `cms_team_members.socials` is a jsonb list of `{key, url}` from the catalogue in `lib/social-catalogue.ts` (generated from Simple Icons; red PNGs in `public/brand/social/<key>-red.png`); `phone` is for signatures only. `linkedin_url`/`instagram_url` are kept in step. My account edits headshot, bio, email, phone and socials, never the role. `/team` and the email signature render from the same list (`components/SocialIcon.tsx`, `lib/signature.ts`).
- Templates: the signature fills from the signed-in person's team profile (no team-member dropdown).
- Event "Report" is attach-only (upload, library document or link). The Youth Futures Lab impact report editor is no longer linked from Events (the old routes still exist on disk).
- No "View only" banner: view-only is shown by the missing controls.

## Final polish and go-live (2026-10-20)

The `design-system-rollover` branch was merged to `main` on Will's go-ahead (fast-forward, 26 commits); production deployed and checked. Notes from the last rounds:

- **Shared stat band.** `components/StatBand.tsx` is the full-width red stat band (home, `/mission`, `/team`, `/talks`). A word suffix like "Million" renders small beside the number; "%" and "+" stay large. Three items stay on one row on a phone, four wrap to two.
- **Live view counts.** `lib/talk-views.ts` sums YouTube views for every talk (YouTube Data API, cached an hour via `unstable_cache`, falls back to `cms_talk_stats`). Needs `YOUTUBE_API_KEY` in Vercel. The home stat and `/talks` both add `TED_COM_VIEWS` (1.6M, Maggie's talk on TED.com) and show it as "1.3 Million" with no footnote. Home falls back to "2 Million+" if the API gives nothing. Change `TED_COM_VIEWS` if that figure grows.
- **Signal card.** `public/images/signal-card.webp` (Authenticity artwork with "Signal" set over it, 1600x1200) overrides the hero image for the Signal event in `rowToEvent` (`isSignal()` in `lib/cms-content.ts`) and sits in `EDITION_PHOTO` on `/signal`.
- **Mission, home and other page sections** alternate white, cream (`#f4efe6`) and deep maroon to break the page up. The acknowledgement no longer ends "Sovereignty was never ceded." (removed from `ORG.acknowledgment`; the brand hub, reports and prospectus keep their own copies).
- **Subscribe and the pop-up** are a split photo and content layout (pop-up 1:2, photo left; `/subscribe` photo right) using the 2400px blob photo `event-photos/60-second-talk-night/60-second-talk-night_004.webp` through `PhotoFill` (which now takes `objectPosition`). The pop-up is always the white card; dark and light detection was removed.
- **Participate pages** (`/speak`, `/volunteer`, `/partner`) share `ParticipateHero`: 3:1 landscape strip on mobile, 4:3 landscape beside the words on desktop, `position` prop sets the crop. `/partner` invites a conversation about the 2027 series (no partner pack); `/thanks?source=partner` and the `/sponsors` button match.
- **Legal pages.** `/privacy` (Privacy Policy) and `/terms` (Terms and Conditions) carry a fixed "Last updated" constant at the top (`LAST_UPDATED`; change it when the text changes). The privacy cookies section describes the Meta Pixel (ID in `components/MetaPixel.tsx`) and Vercel Web Analytics. Terms has the "events are dynamic" attendance wording.
- **Admin.** Comms tab order is Overview, Calendar, Socials, Quick email, Newsletter, Welcome flow, Subscribers, Media list (`nav-config.ts`). Welcome flow page is titled "New subscriber welcome flow" with a 30-day joined count. Email editor side pane hints are trimmed; the editor's button preview is a pill like the real email. `useUnsavedGuard` says "Do you want to leave anyway, or go back and save?"; confirm dialogs use the same `tx-btn` classes for both buttons. The Inbox form switcher uses `.adm-subtabs` + `.adm-tab`. `.adm-tabs` sits at z-index 40 and the Leaflet map is `isolate z-0` so nothing covers the page tabs on mobile. Grids that hold the tickets map and charts use `minmax(0, 1fr)` columns so they never push past the margins.
- Editing tip: on this machine some files have CRLF; patch scripts should strip `\r` before string replaces (`split(String.fromCharCode(13)).join("")`), and Bash heredocs with apostrophes break, so write scripts with the Write tool.

## People and Website, 2026-10-19

- **People (`/admin/people`, Comms) is derived, never stored** (`lib/people.ts`, service
  client, `cache()` per request). Every table holding an email feeds it; add a new form table
  to `getPeople()` or it will not appear. A wrong column name makes `all()` return empty for that
  table silently, so check columns against the database when adding one. Per-person newsletter
  opens and clicks are read live from Mailchimp on the profile (`getMemberActivity`).
- **Website (`/admin/analytics`, Comms) reads Vercel Web Analytics** (`lib/web-analytics.ts`).
  Needs `VERCEL_ANALYTICS_TOKEN` and Web Analytics switched on for the project; as of
  2026-10-19 it was NOT on (the API answers 404 "Web Analytics not found") and the page shows a
  set-up notice. Every query soft-fails like `lib/humanitix.ts`.
- **`trackGetTickets(placement)` and `trackSubscribeLead(from)`** (`lib/pixel-events.ts`) also
  send Vercel custom events `Ticket click` and `Newsletter signup`. Give a new ticket button a
  `placement` (`TicketLink` takes it as a prop). A bare `onPointerDown={trackGetTickets}` still
  works (the event object is ignored) but files the click under "Other". Sign-ups fire on
  `/thanks`, so the page that drove them is `document.referrer`; `/thanks` itself is dropped
  from the pages table.
- `/dev/admin-preview/people` renders the People list with sample rows.

## Door check-in (`/door/<token>`, built 2026-10-21)

Hidden event-day sign-in for volunteers, reached by QR code. The token is env
`DOOR_TOKEN` (Preview and Production); a wrong token is a plain 404, and
`/door/demo` runs the same screen on made-up guests. Roster is live from
Humanitix (`lib/door.ts`: tickets joined to orders, grouped by booking; cached 45s per
instance), sign-ins are rows in `door_checkins` (migration
`20261021_door_checkins.sql`, applied by hand) polled every 4s so every phone
agrees. Ticket QR scanning uses jsQR and matches the decoded text against
`qrCodeData` leaves and the ticket id (ids shared across tickets are dropped).
Hidden from Nav, Footer, banners, robots and the Meta pixel (the token is in the
URL, so the pixel must not see it). "Data check" at the foot of the page shows field names only.
Supporter = Angel tickets plus every ticket on a Humanitix order code in `SUPPORTER_ORDERS` (`lib/door.ts`, matched on `orderName`; Complementary alone no longer counts). Guest renames are `name:<ticketId>` rows in `door_checkins` (name in `checked_in_by`, kept out of the public repo); shirt comes from the checkout answers, shown unisex. The on-page admin tool was removed 2026-10-23 (the `/admin` API route and any existing `nosupp:<ticketId>` rows still work). Booking rows select on a whole-row tap; sign-in clears the search; undo asks for confirmation.

Door search (2026-10-23): a result row leads with the guest whose ticket name matches the search (so "Nathan" shows Nathan Towney, "booked by" the booker); a booking's ticket rows tick on a whole-row tap; sign-in clears the search; every undo asks "Are you sure" first.

`/signal/links` Partners modal also lists the **activating partners** (`ACTIVATING_PARTNERS` in `LinksExperience.tsx`, Will's order, each linking to the business's own site) with a line and button that opens the Event Week Guide modal.

## Supabase: grants on new tables (from 2026-10-30)

Supabase no longer auto-grants Data API access on new `public` tables for existing projects. Every migration that creates a table (or view/sequence) in `public` must grant access explicitly, in the same migration, or the API returns "permission denied".

- Server-only tables (service-role key, RLS on, no policies): `grant select, insert, update, delete on public.<table> to service_role;`
- Tables the browser reads or writes (anon or publishable key): also grant to `anon` and/or `authenticated`, minimum privileges only, matched to the RLS policies. Do not blanket-grant `anon`.
- Identity or serial columns also need `grant usage, select on sequence ... to service_role;`.
- Applies to new projects, preview branches and `supabase db reset` too. After applying, verify with a read-back through the API, not just a clean migration.
- Existing tables are unaffected and keep their grants.

## Event-day tools (dormant since 2026-10-25)

The digital program (`/signal/links`), the volunteer sign-in (`/door/<token>`, `lib/door.ts`) and the Side Quest game (`/signal/links/side-quest`, `/api/side-quest/*`, `lib/side-quest.ts`) are switched off by `EVENT_TOOLS_LIVE = false` in `lib/feature-flags.ts`. `middleware.ts` redirects `/signal/links*` to `/signal` and 404s the door and Side Quest routes (all noindex). To reuse them: set the flag to true, update the content for the new event, push to main. The Side Quest admin page was deleted (recover from git history before 2026-10-25) and its data cleared by `20261025f_clear_side_quest.sql`. Signal and 2050 tickets were copied raw into `event_ticket_records` (one-off; the button and code were removed afterwards).

## Grant pipeline (`/admin/grants`, Partners, 2026-10-26)

- One table, `grant_applications` (migration `20261026_grant_pipeline.sql`, seeded with
  the rounds found in October 2026). The page shows a "not set up" notice until it is applied.
- Stage is the whole lifecycle: Next round (`watching`), Checking fit, Writing, Submitted,
  Successful, Unsuccessful, Not applying. The board groups those into four columns
  (`COLUMNS` in `app/admin/grants/shared.ts`).
- `closes_on` is a plain `date` (a deadline is a day, so no time zone) and `closes_note`
  carries the time ("4pm") or a timing note for a round with no date yet ("Usually opens in
  May"). Days left are counted from Sydney's today; an open card within 7 days turns red.
- `shared.ts` has no directive on purpose (the server page and the client form both import
  it). The board itself is `GrantsView.tsx`, also rendered at `/dev/admin-preview/grants`
  with sample rows.
- **Each grant has a bench** at `/admin/grants/<id>` (open it from the card or its name):
  application questions with word counters (red when over the limit) and a Ready tick,
  a checklist with owners and due dates (plus a one-click standard checklist), a budget
  totalled against the amount asked for, files and links, and notes. Everything lives in
  one table, `grant_items`, keyed by `kind` (question, task, budget, link); migration
  `20261026b_grant_bench.sql`, applied after the pipeline one. The bench calls its server
  actions directly and toasts the result rather than redirecting; unsaved answers and
  notes are covered by `useUnsavedGuard`. Sample at `/dev/admin-preview/grant`.
- The spacing tokens skip 5: there is `--space-4` and `--space-6`, no `--space-5`. A
  missing token fails silently (no padding, no gap), so check `app/tokens.css`.

- **Letters and files live in a shared library** (`/admin/grants/library`, Partners,
  2026-10-30; migration `20261030_grant_letters_files.sql`, applied via MCP, drop-free).
  Four tables: `grant_letters` (referee, status to_ask / asked / drafting / received,
  due and received dates), `grant_files` (certificate, constitution, bank statement and so on,
  with `expires_on`), and the link tables `grant_letter_links` / `grant_file_links`. One letter
  or file serves many grants; the bench card `[id]/LettersAndFiles.tsx` only attaches and
  detaches. Uploads go browser to the public `documents` bucket under `grants/letters/` and
  `grants/files/`.
  - **Expiry rules are in `library/shared.ts`** (`expiryOf`, `EXPIRY_WARN_DAYS` = 60,
    `fileAlerts`). The board warns only about files attached to an OPEN grant
    (researching or drafting), and shows "Letters X of Y in" on each card.
  - `shared.ts`, `LibraryView.tsx` and `GrantPicker.tsx` carry no directive (server page, client
    forms and `/dev/admin-preview/grant-library` all import them). Sample pages:
    `/dev/admin-preview/grants`, `/grant-library`, `/grant`.

## Supabase access from sessions (2026-10-26)

- The Supabase MCP connection now reaches production: project `tedxnewy`,
  ref `gurlrjlesdbiqxhavwil`, Sydney. Older notes saying sessions cannot see or
  write to it are out of date. Reads (`execute_sql`) and `apply_migration`
  both work once `apply_migration` is set to Always allow on the connector
  at claude.ai/customize/connectors.
- **A migration containing any `drop` statement hangs and times out**, even
  `drop policy if exists` / `drop constraint if exists`. Supabase asks the user
  to confirm destructive statements, and that question never reaches a cloud
  session in the Claude app. Write migrations for sessions without drops:
  put check constraints inside `create table`, and wrap `create policy` in a
  `do $$ ... if not exists (select 1 from pg_policies ...)` block (see
  `20261026_grant_pipeline.sql`). A migration that genuinely needs to drop
  something still goes to Will to paste into the SQL editor.
- Commit the migration file first, then apply exactly that text, so the repo
  stays the record of what ran. Verify with a read-back afterwards.
- The grant pipeline migrations (`20261026_grant_pipeline.sql`,
  `20261026b_grant_bench.sql`) were applied this way on 2026-10-26: 8 seeded
  rounds, RLS on, admin-only policies (anon reads 0 rows).

## Home page refresh (2026-10-27)

- `app/page.tsx` was rebuilt for the gap between seasons: `components/HomeHero.tsx`
  (the sold-out Signal room as a full-bleed photo, "Ideas change everything."), the
  stat band, "That was 2026." (every past event from `SEASON_YEAR`, from `cms_events`),
  a featured talk (Magdalena Hoeller's, found in the CMS by title), a 2027 sign-up
  (`source` = `home-2027`), a gallery mosaic (lead photo of each published gallery),
  Participate, the partner lockup (`PartnerTiers variant="light"`) and What is TEDx.
  `CursorSpotlightHero`/`SignalHomeHero` are no longer used here but still exist.
- Hero and sign-up photos are committed in `public/images/home/` because the Signal
  gallery is not published yet.
- Two stats are hand-kept constants at the top of the page, with their sources:
  `TALK_VIEWS` (3M+, deliberately not the live YouTube sum, which only sees our own
  channel) and `PEOPLE_IN_THE_ROOM` (500+). Update them, don't make them up.
- The Student Speaker Competition is not in the season row: `HIDDEN_EVENT_SLUGS`
  keeps it out of every public event list, so the row and the "events" stat say four.
- Copy rule while Signal's talks are being edited: nothing on the page offers to play
  them. Change the featured-talk paragraph when they are published.


## Volunteer roles (`/volunteer`, `/admin/volunteer-roles`, 2026-10-29)

- `/volunteer` was rebuilt: dark hero (in Nav's `heroIsDark`), an "Open roles" board, a
  maroon three-step section and the application form (still POST `/api/volunteer`).
- Posted roles are rows in `volunteer_roles` (migration `20261029b_volunteer_roles.sql`,
  applied via MCP), edited at `/admin/volunteer-roles` (Inbox workspace). Status is
  open / draft / closed; only open rows are public (RLS). The general "Join the crew" card is
  `GENERAL_ROLE` in `lib/volunteer-roles.ts`, fixed in code and always first, so the page and
  form still work with nothing posted or the database down (`getVolunteerRoles()` never throws).
- **Each posted role has its own page and its own application form** at
  `/volunteer/roles/<slug>` (`app/volunteer/roles/[slug]/page.tsx`, in Nav's `heroIsDark` by
  prefix). Only an open role renders; anything else 404s. The form is name, email and phone,
  then the role's own `questions` (jsonb on `volunteer_roles`, migration
  `20261029d_volunteer_role_questions.sql`), built in the admin with `QuestionsEditor.tsx`:
  short answer, paragraph, link or pick-one, each optionally required, in order. No questions
  means it asks "Why are you a good fit". The shape and its parser are
  `lib/volunteer-questions.ts`, pure data so the client builder and the server share it; always
  read questions through `parseQuestions`. `apply_question` (20261029c) is retired but still on
  the row (sessions can't drop columns).
- The general "Join the crew" card applies through the fixed form at the foot of /volunteer
  (where you are, time, a note); a posted role's "Apply for this role" goes to its page.
  Both forms are `VolunteerForm` in `app/volunteer/shared.tsx` (no directive). The slug is
  set once from the title on create and never changes, because the page URL is the link
  people share. An old `/volunteer?role=<slug>` link redirects to the role page.
- `/api/volunteer` stores the role's TITLE in `applications.role` (migration
  `20261029_application_role.sql`) and a role form's answers in `applications.answers`
  (jsonb list of `{ question, answer }`, the question's wording at the time, so it still
  reads after the role's form is edited). Answers are validated against the role's questions
  (required, pick-one options); a link gets `https://` added. An unknown or closed slug files
  under the general role. The inbox renders, searches and exports `answers` through
  `valueText` in `SubmissionsTable.tsx`; the team email lists each answer under its question.
- `applyHref` lives in `RolesBoard.tsx`, not `lib/volunteer-roles.ts`: the board is a client
  component and must only import types from that module, which pulls in the Supabase client.
- With one role the board shows a single feature card; with two or more, a list plus a
  detail panel (scrolls into view on a phone); a crew filter appears at four or more roles
  across more than one crew. Sample at `/dev/admin-preview/volunteer-roles`.

## Homepage and volunteer markup round, 2026-11-01 (LIVE on main, d432213)

Will marked the homepage up with Vercel toolbar comments on the `homepage-markup` preview branch;
17 comments, all actioned and shipped to `main` the same day.

- **Reading and resolving preview comments:** the Vercel MCP 403s for this team. The global
  `vercel` CLI (v54) has no `comments` command and `npx vercel@61` is logged out by default, so run
  it with the old config dir: `npx --yes vercel@61 -Q "$APPDATA/com.vercel.cli/Data" --scope claused
  comments --branch <branch> --json --limit 100` (then `comments resolve <id>`). Each thread carries
  `context.selection`, `selector` and a React component path to find the source.
- **Branch preview URL gotcha:** `https://tedxnewy-git-<branch>-claused.vercel.app` 404s if the
  branch's commit was already deployed (a branch cut from `main` with no new commit shows a "success"
  status but builds nothing). Push one real commit (an empty commit works).
- **Homepage changes:** hero copy ("From Newcastle, our 2026 season closed with a sold-out signature
  event..."), "Experience 2026.", sign-up block says "more community events" and "Every event in 2026
  sold out", the front-page partners section is gone (`PartnerTiers` is still used by `/sponsors` and
  `/signal`), stat three reads "500+ People / Across our 2026 events", footer text is solid white.
- **Featured video card:** YouTube `hqdefault` is 4:3 with black bars, so the thumbnail is scaled
  `1.13` (`hoverZoom={false}`) to sit flush top and bottom; the card has `isolate ring-1 ring-white/20`
  so its rounded corners read on the black section.
- **Volunteer:** `GhostX` (in `RolesBoard.tsx`) now draws the real brand X path from
  `public/brand/lockups/TEDxNewy-X-*.svg`. `Hl` (red word box in `app/volunteer/shared.tsx`) is an
  inline-block with the red box on a `-z-10` layer, so any heading holding an `Hl` needs `isolate`.
  The steps path draws per step (dot to dot) and stops at the last dot.
- **Newsletter drafts (not sent, in `/admin/newsletter/campaigns`):** the thank-you now thanks
  speakers, volunteers, Alex, partners and the room, lists what is coming (photos, talk replays later
  in the year), and has an "Enjoy Ginger Beer?" Frekl section (collage `frekl-collage.jpg`, code
  TEDX15 for 15% off at frekl.com.au; the "reply with a cafe or restaurant and we'll pass it to
  Hazel" line is our wording, not Frekl's). Illustrations are two emails, no top image, each speaker
  a header above their illustration. Will will schedule these himself. Draft 3 (`80dfb959`,
  "Melissa and Sam") is superseded and still sits in the admin; delete it only with Will's OK. The
  "view illustrations" buttons still open the first illustration full size (no gallery page).

## Volunteer modal and roles round, 2026-11-04 (LIVE on main)

Will's Vercel comments on `main` (18 threads) actioned.

- **Every Apply opens a modal** (`app/volunteer/ApplyModal.tsx`: `ApplyProvider` wraps `/volunteer`,
  `useApply()` / `ApplyButton` open it, `#apply` in the URL opens the Generalist). It holds `VolunteerForm`
  with a read-only, prefilled "Role" field (`roleTitle`) plus the hidden `role` slug. The bottom form
  section is gone. `/volunteer/roles/<slug>` pages still exist with their inline form.
- **The Generalist replaced "Join the crew"** (`GENERAL_ROLE`, slug `generalist`, still in code so the
  page works with the database down). It now uses the question system like every role: where are you
  based (optional), "What will you bring to this role, and why is it of interest to you?", "My strengths
  are...". `DEFAULT_ROLE_QUESTIONS` is the last two. The fixed `availability`/`note`/`location` branch in
  the form and `/api/volunteer` is removed; those columns stay for legacy rows and are no longer written.
- **No schema change was needed.** `applications.role` (title) and `answers` already existed from
  2026-10-29. 40 applications from before then have `role` null and 4 say "Join the crew"; left as is.
- **Emails:** team notification subject is `New volunteer application for <Role>: Name`, the Role row is
  first in the body and in the heading; the applicant confirmation subject includes the role.
- **Roles are rows in `volunteer_roles`**, added 2026-11-04 by SQL: digital-communications,
  digital-experience, event-director, event-experience, event-day-volunteer (loose, open wording, default
  questions), and `partnerships-manager` retitled "Partnerships and funding" (slug unchanged on purpose).
- **Wording and style:** "crew" became "team" on the volunteer page; `Hl` red box is shorter
  (`-inset-y-[0.04em]`); step chips removed; role rows on the left show the title only.
- **/speak and /partner** use the volunteer look: `ParticipateHero` is now black with the ghost X, an
  `<Hl>` word and one rounded photo (`portrait` prop), both in Nav's `heroIsDark`. New photos from Will:
  `volunteer-hero.webp`, `volunteer-steps.webp`, `partners-hero.webp` in `public/images/participate/`.
- Local testing gotcha: with node_modules junctioned into a worktree, Turbopack refuses and `sharp`
  crashes `next dev` on opengraph routes; use `next dev --webpack`, `images.unoptimized` temporarily, and
  block `opengraph-image` requests in Playwright.

### Volunteer round 2, 2026-11-04
- The apply modal now sends with `fetch` (`SubmitLockForm` calls a caller's `onSubmit` after its lock; `VolunteerForm` takes `onSend`), shows a thank-you with the "if we feel there's promise" line and fires a canvas confetti burst (`confetti()` in `ApplyModal.tsx`). Full-width send button. Success is judged by the final redirect URL not containing `status=error`.
- Role filter chips removed from the board. Steps section: full-width heading, square photo left, steps right, two buttons under the photo. Season popup no longer shows on /volunteer, /speak, /partner. /partner photo is a landscape crop; /speak has a new host photo (`speak-hero.webp`).
- Role copy edits were made in `volunteer_roles` (not code): Event director, Digital experience, Digital communications, Event experience, Partnerships and funding.

### Participate photos are one source (2026-11-04)
`lib/participate-photos.ts` holds the photo for /volunteer, /partner and /speak. The page heroes,
the homepage "Make 2027 with us" cards, the header Participate menu (`lib/nav-fallback.ts`) and the social
share previews (`lib/og-content.ts` via each `opengraph-image.tsx`) all read it. Change a photo THERE only,
never in those places, so they stay in sync. (The nav menu is cached up to 5 minutes.)

### Final tweaks, 2026-11-04
- Footer column headings (Explore, Participate, About; `FooterCol` in `components/Footer.tsx`) are 18px, larger than the links under them, site-wide.
- Volunteer steps: "See open roles" / "Apply now" sit under the 1/2/3 steps; the hero shows two chips (the "100% volunteer-run" chip is gone).
- Share previews for /volunteer, /partner, /speak use the shared photos (see above); the /volunteer card eyebrow reads "Join the team".
- All Vercel comments from this round are resolved. Photos are Will's own from Signal (2026-10-24 set).

## Newsletter AI draft button (2026-11-14)

"AI draft" sits next to "New newsletter" on `/admin/newsletter/campaigns`
(`app/admin/newsletter/campaigns/AiDraftButton.tsx`). Step 1: type what the
email is about, pick the audience, and "Copy prompt"
puts a full prompt on the clipboard for any chat model (Claude, ChatGPT,
Copilot). Step 2: paste the answer (or upload a .json/.txt file) and "Create
draft" saves an ordinary `draft` and opens the editor. No model is called from
the site, so no API key or cost.

- Prompt and parser live in `lib/newsletter-ai-draft.ts` (client-safe).
  `buildAiPrompt` carries the block format, house rules, main site links,
  announced and past events (never `draft` ones) with their gallery links, but
  NO photo URLs; `parseAiDraft` pulls the JSON out of a chatty reply, drops ids
  (models repeat them), turns em/en dashes into commas or "to", drops GIF and
  logo blocks, blanks every image `src` and then runs
  `validateBlocks`. The server action `createNewsletterFromAiDraft` re-parses
  the text itself; `getAiDraftContext` loads events and gallery links when the modal
  opens, not on page load.
- Every image comes back blank (`src: ""`) with descriptive alt text, by
  Will's call 2026-11-14 (offering gallery photos meant the same lead photo
  every time). Don't reintroduce photo URLs without asking. Blank images
  render nothing in a sent email, and show as an empty picker in the editor,
  ready for the gallery picker.
- If you add or change a block type in `lib/newsletter-blocks.ts`, update the
  "Blocks" section of the prompt in `buildAiPrompt` to match.
- Sign-off rule (Will, 2026-11-14): newsletters end "~ TEDxNewy Team", never a
  named person. Same rule is in the drafts-as-code skill.
- The manual "Sync ticket holders" button (and `syncTicketHoldersNow`) was
  removed 2026-11-14 at Will's request. The daily cron still runs
  `syncTicketHolderSegment`; don't re-add a button for it.

## Slack notice for published social posts (LIVE since 2026-11-16; one message per post from the follow-up commit)

- `lib/social-slack.ts` `announcePublishedPosts()` runs at the end of the
  `/api/cron/newsletter` pass (every 5 minutes) and posts ONE Block Kit message
  per post to the Slack Incoming Webhook in `SLACK_SOCIAL_WEBHOOK_URL` (channel
  #team-brand, C0BDQPTMV4N): title, caption preview, a live link per channel
  (Instagram, LinkedIn, Facebook order) and the attached images ("+N more
  images" note). 2+ images go in ONE horizontal carousel (Slack `carousel` block,
  1 to 10 `card` elements, we cap at 10 like Instagram; each card is a
  `hero_image` plus an "N of M" title; Slack crops every hero image to a 4:3
  frame, about 314x236, so the hero URL is `/api/slack-card?src=<image>`, which
  letterboxes the whole picture on a blurred copy of itself in a 1200x900 JPEG
  so portrait 4:5 images are not cropped; allows only our Supabase storage and
  tedxnewy.com.au/images, redirects to the original on error); a single image stays a plain image block.
  Fallback chain in `announcePublishedPosts`: carousel, then stacked image blocks
  (max 4), then text only. **Verified 2026-11-19:** Incoming Webhooks DO accept
  carousel blocks (HTTP 200, no bot token needed). Cards render at roughly 310px
  wide with a decent hero image, scroll sideways with an arrow, and take far less
  vertical room than stacked images. No card size setting exists. Test with
  `node --env-file=.env.local scripts/slack-carousel-test.mts` (posts one labelled
  TEST message; `--dry` prints the JSON). The webhook var is sensitive on Vercel
  (pulls empty): copy it from api.slack.com/apps (app A0CJX8NTSRW, Incoming
  Webhooks) into `.env.local`. Layout is built by the pure `lib/social-slack-message.ts`;
  `lib/slack-notify.ts` is the sender (5s timeout, never throws, never logs the
  URL, no-op when unset).
- **If a channel did not post**, an "Error: N channel(s) not posted (names).
  Check in the admin portal here: <link to /admin/socials/<id>>" block goes at
  the top, and the links for the channels that did post are still shown.
- **Why a sweep, not a call in `publishChannel`:** Buffer's `createPost` returns
  before the post is live, and `permalink` stays null. The live URL is Buffer's
  `Post.externalLink`, available about a minute after sending, read by
  `getPostLinks()` in `lib/buffer-social.ts`.
- **A post is announced only when every channel has resolved**: live link,
  Buffer status `error`, our own publish failed for good, or 30 minutes with no
  link (shown as "posted, no link yet"). A channel still to be published or
  retried makes the whole post wait for the next pass, so there are never two
  messages for one post. Channels with no Buffer connection (manual run sheet)
  are left out and never waited for. Only results from the last 3 hours count,
  so enabling it never replays history, and a channel that never resolves is
  eventually dropped silently.
- Once per publish: every channel in a message gets `slackNotifiedAt` before
  the send (cleared if Slack fails, so the next pass retries). "Publish again"
  on a channel writes a fresh result, so that channel is announced again as its
  own one-channel message.
- Images are the post's `social_post_media` rows, skipping video and anything
  not png/jpg/gif (Slack cannot show webp or avif). Slack fetches them itself;
  ours are public (`tedxnewy.com.au/images/social/*.jpg` and the public
  Supabase `cms-uploads` bucket). If Slack rejects the message because an image
  cannot be fetched, it is resent once without images.
- Secret handling: webhook URL lives only in Vercel env, never commit it.

## System caps tab (`/admin/system-caps`, Settings next to Notifications)

- A glanceable grid of small tiles, each with label, status dot (green below
  70%, amber 70 to 89, red 90+), a big percentage, a thin bar and a grey
  "used / cap" line; hover or long press shows the 7 day average and 30 day
  projection. One overall line at the top ("All healthy" or "2 to watch").
  Manual tiles (grey) and the compact row of untracked services (cap plus a
  dashboard link) never change the overall status. Page
  `app/admin/system-caps/page.tsx`, tiles `Tiles.tsx`, data `lib/system-caps.ts`,
  maths `lib/system-caps-math.ts`, limits and manual readings
  `lib/system-caps-config.ts` (edit there; CSS classes are `adm-ctile*`, because
  `adm-tile` is the image tile).
- **Resend is read live** from `GET https://api.resend.com/usage` with the
  site's own `RESEND_API_KEY` (daily and monthly used and limit, straight from
  Resend; falls back to our send log and the constants if the call fails).
  Checked 2026-11-16: the TEDx account is Pro, 50,000 a month, no daily cap
  (Resend itself recorded 382 emails on 4 Nov), not the free 100 a day plan.
  The Resend MCP in the Claude workspace sees a different account (Built by
  Berry, free plan); do not use it for TEDx numbers. If the plan changes, edit
  `CAPS.resendDaily` and `CAPS.resendMonthly` in the config (free plan is
  100 and 3000).
- Database size, file storage and admin sign-ins come from `system_usage_daily`.
  If today has no row the page takes a live reading itself
  (`record_system_usage()` through the service client, once a day because the row
  then exists); the daily `/api/cron/ticket-holders` also records it. A tile only
  says "Setup" if the table truly does not exist (Postgres 42P01 or PostgREST
  PGRST205); an empty table is NOT treated as missing (that bug showed a false
  "apply the migration" message on 2026-11-16).
- Vercel function calls and credit are manual tiles (last reading and date in
  the config, from `vercel usage --scope claused`); update them when you check.
  Cron runs is calculated from the schedule. Migration
  `20261116_system_usage.sql` is applied.

## Social drafts via SQL, and the Vercel size limit (2026-11-05)

**Creating `/admin/socials` drafts without the browser.** Tables: `social_posts` (`title`, `caption`,
`channel_captions`, `channels` text[] of instagram/facebook/linkedin, `status` `draft`, `stage` `early`,
`created_by`) and `social_post_media` (`post_id`, `display_order` 10,20,30..., `image_url` = the FINAL
image, `source_image_url` = the original photo, `spec` jsonb = the designer settings, `media_type`
`image`). The editor only lets you reopen a slide in the designer when it has BOTH `spec` and
`source_image_url` (`canEdit` in `PostEditor.tsx`); a null spec still displays and publishes.
Insert posts and media in one statement (`with p as (insert ... returning id, title) ... join p on
p.title=...`), then read back counts. `execute_sql` confirmations expire after 2 minutes.

**The graphic is a baked image, not the gallery photo.** The designer draws photo + overlay + logo +
text onto a canvas in the browser and uploads a PNG to Supabase Storage `cms-uploads`. Writing to
`cms-uploads` needs an authenticated CMS admin, which the MCP does not have. So the headless renderer
(`scripts/social-graphics/`) builds the PNG and we host it as a static file in `public/images/social/`
(`https://tedxnewy.com.au/images/social/<name>.jpg`). Buffer fetches the URL at publish time, so it must
stay public and permanent. Gallery photos are NOT copied; they stay in Vercel Blob and are referenced
as `source_image_url` (`.../event-photos/signal-2026/signal-2026_NNN.webp`).

**Vercel function size limit.** A push of 25 full-size PNGs (about 52 MB) made the build fail:
"60-second-talk-night/opengraph-image.rsc is 266mb, exceeds 250mb" (production kept the last good
deploy). The project sits close to the 250 MB limit, so ANY large static addition can tip it.
Rule: only ever commit images to `public/` as compressed JPEG (quality ~88, progressive, about 200 KB
each), never PNG, and check `gh api repos/Zumihair/TEDxNewy/commits/main/status` shows `success` before
inserting rows that point at them. The first five posts' images (`day-*.png`) are still PNG and add to
the size; convert them if headroom gets tight (update the `image_url` rows too). Do not "fix" it with
`VERCEL_SUPPORT_LARGE_FUNCTIONS` without asking Will.

**Pushing the images without disturbing Will's branch.** Use a throwaway worktree off `origin/main`
(`git worktree add --detach <scratch> origin/main`), copy the files in, commit only them, `git push
origin HEAD:main`, then `git worktree remove --force`. Poll the image URL for HTTP 200 (a deploy takes
1 to 7 minutes) before inserting rows. Standing OK to push draft images (see memory); site code still waits.

**Design rules used for the Signal posts** (no dashes in copy; never call the event "Signal" in
captions or on-image text, say TEDxNewy; "In House Plants" with spaces on graphics):
- Instagram carousel = 4:5 (1080x1350), 10 images max, one ratio. Landscape photos lose about 47% of
  their width in a 4:5 crop, so group shots use `contain` (whole photo on a blurred copy).
- Text posts: headline about 24 characters or fewer, or it wraps with an orphan word.
- "Still buzzing" posts: 4 to 5 portrait photos, no text, `overlay` none, logo tl only; pick the
  black logo style when the top-left is light, white when dark (`autoLogo`).
- Contact-sheet the 320 gallery photos first (download `_thumb.webp`, label with PIL) to choose.
- To avoid reusing photos, ask the database: `select distinct source_image_url from social_post_media`
  (every slide stores its gallery photo there). Illustrations are `public/images/newsletter/illustration-*.jpg`.
- Open items from this batch: ideas-wall school name, Alex photo is a best match (270), booth wording, no partner handles.

## Monthly team huddle bot (Slack, LIVE 2026-11-19)

- **What it does:** on the 20th (from 9am Sydney) the bot posts a poll in #team-meetings (`C0CL2F06J5N`) with Mon, Tue, Wed and Thu at 7pm of the first week of next month (first Monday on or after the 1st, plus Tue to Thu). Everyone taps the days they can make (several allowed); it closes after 48 hours. The bot then DMs the organiser (`HUDDLE_OWNER_EMAIL`, default will@tedxnewy.com.au) the tallies with Confirm, pick another day, or extend 24 hours. Only that person can confirm. Confirming creates a Google Calendar event (60 minutes, the channel huddle link in the location and description) and emails invites to every Slack member who is not a bot, deactivated or a guest. The bot then posts the booking, an agenda message (button opens a modal; items become thread replies), reminders 24 hours and 1 hour before, and a "Minutes" thread 90 minutes after the start.
- **Code:** `lib/huddle.ts` (flow and the 5-minute sweep, called from `/api/cron/newsletter`), `lib/huddle-dates.ts` (Sydney time, slot maths), `lib/huddle-message.ts` (pure Block Kit), `lib/slack-api.ts` (bot token client and signature check), `lib/google-calendar.ts`, `app/api/slack/interactivity/route.ts` (Slack button endpoint, signature checked), `app/api/cron/huddle/route.ts` (manual trigger: `?action=test-open|open|sweep`, `Authorization: Bearer CRON_SECRET`). Tables `huddle_polls` and `huddle_votes` (migration `20261119_huddle_polls.sql`, service role only).
- **Env (production):** `SLACK_BOT_TOKEN`, `SLACK_SIGNING_SECRET`, `HUDDLE_CHANNEL_ID` (unset = the whole bot is off), `HUDDLE_LINK` (channel huddle link; it keeps working after a huddle ends), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`. Optional `HUDDLE_OWNER_EMAIL`. Sensitive vars pull empty from Vercel.
- **Slack app:** the same app as the social notice, renamed "TEDxNewy Bot" (A0CJX8NTSRW, was "TEDxNewy Website", then "TEDxNewy Socials"; icon is the red circle X). Bot scopes: incoming-webhook, chat:write, chat:write.public, users:read, users:read.email, im:write. Interactivity URL `https://tedxnewy.com.au/api/slack/interactivity`. Button `action_id`s must be unique within a block (a shared id gave `invalid_blocks`).
- **Google:** Cloud project "TEDx" (`tedx-511912`) in the tedxnewy.com.au organisation, consent screen Internal (refresh token does not expire), Desktop OAuth client, scope `calendar.events`, Calendar API enabled. Refresh token belongs to will@tedxnewy.com.au.
- **Test:** `?action=test-open` posts a poll marked "TEST ONLY, ignore" whose confirm invites only the organiser. Tested end to end 2026-11-19 (vote, close, confirm, invite, agenda thread). Test polls should be set to `cancelled` afterwards or their reminders post in the channel.
- **Open:** Slack showed no Edit button for posting permissions in #team-meetings (unknown cause), so the channel is not locked; thread replies work either way.

## Email signature (2027 design, live on main, commit 68befdf, 2026-11-20)

Status: live on main (merged by fast-forward and deployed 2026-11-20; the `email-signature-2027` branch is deleted). The three PNGs, the `/sig/banner` redirect and the banner cache header were checked on production.

Will chose the **M1 Block** mark plus the **V2 Geometric bands** banner after six concept rounds (concepts live in the
workspace under `Website/Assets/09_Created_Resources/Email_Signatures/`, finals in `2027 final/`).

- **Design.** Full signature (new emails): solid TED red X (88px) left, then name, role (red), email and phone rows (small
  icon plus live text), social icons, then the banner (600x120). Reply signature (changed 2026-11-23): NO X mark, everything
  flush left: name and role on one line, social icons, then the banner at 480x96. The main signature keeps the X. No licence line, no hairline, no tagline next to the icons (the tagline is
  inside the banner). Only the X and the banner are designed images; everything else is live text.
- **Code.** `lib/signature.ts` (`signatureHtml`, `signatureReplyHtml`), previewed and copied from
  `components/team-brand/Studio.tsx` (Resources, Email signature; also `/dev/admin-preview/studio/signature`).
  Table based, inline styles, explicit width and height on every image, alt text, Inter then Helvetica then Arial.
- **Socials.** Always TEDxNewy Facebook (https://www.facebook.com/TEDxNewy/) and Instagram (https://instagram.com/tedxnewy),
  plus the member's own LinkedIn from their profile. Other personal socials are not used in the signature.
  The optional Acknowledgement of Country line (`aoc`, default off) sits under the contact rows in the full signature only.
  The phone row only shows when the member has a phone.
- **Files** in `public/brand/sig/`: `x-mark.png` (182x176, shown at 91x88), `x-mark-sm.png` (91x88, no longer used since the reply signature dropped the X on 2026-11-23; kept because sent mail may still link it),
  `banner.png` (1200x240, shown at 600x120 and 480x96). Older `logo.png` and `icon-*.png` stay (mail and phone icons are
  still used). The red social icons come from `public/brand/social/`.
- **How to swap the banner (one commit):** replace `public/brand/sig/banner.png` (keep 1200x240) and, if the target page
  changes, edit the `/sig/banner` redirect in `next.config.js`. The banner image links to
  `https://tedxnewy.com.au/sig/banner`, which redirects (307) to `/subscribe` now, so signatures already sent never need
  touching. `/brand/sig/banner.png` has `Cache-Control: public, max-age=3600` so a swapped file refreshes on new opens.
  Gmail and Outlook cache images, so already sent mail can take up to about a day to show a new banner.
- **Images load from production.** Signature images always point at `tedxnewy.com.au`, so a signature copied from a
  preview or localhost only shows them once the change is on `main` (it is).
- **Dark mode.** Name and contact text use explicit black so it renders on white in light clients; Gmail and Outlook dark
  modes re-colour dark text on their own. The X, icons and banner are opaque or transparent PNGs that sit on any background.
- **Gmail setup (per person).** Admin, Resources, Email signature, Copy signature; Gmail Settings, See all
  settings, General, Signature, Create new "Full", paste; back on the admin page Copy the reply signature, create "Reply",
  paste; Signature defaults: For new emails use Full, On reply/forward use Reply; Save changes. The Gmail connector cannot
  set signatures, so this is a manual paste. Outlook: Settings, Signatures, New messages and Replies/forwards.
