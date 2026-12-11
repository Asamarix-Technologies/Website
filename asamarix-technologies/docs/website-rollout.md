# Website rollout and ownership

This guide maps the acquisition audit to the website and gives the person responsible for each channel a way to verify it. The development branch is a review environment. A Git push does not verify a mailbox, create a calendar, publish to production or change a search engine’s index.

| Audit area | What a prospect can do | Owner’s next check |
| --- | --- | --- |
| 1. Target buyers | Choose logistics, SaaS or growing-business IT at `/industries/`. Each guide opens with a business decision and offers two starting points side by side, penetration testing and a sector-specific engineering or IT engagement. Visitors can discuss the broader project or request either service directly. | Check both starting points with recent buyers. Update the industry entry in `site/catalog.mjs` when the scope, sample or buyer decision changes. |
| 2. Independent proof | Review HoloSheaf as an internal product, inspect example reports and try the fictional carrier demo. | Obtain permission for a real client story or reference. Follow [the evidence and outreach guide](client-evidence.md). |
| 3. Offers and pricing | Compare six service scopes, expected inputs, planning windows, exclusions and deliverables. Ask about a discovery engagement, scoped delivery or ongoing advice. | Validate delivery capacity and quote assumptions. Publish numerical fees only after approving currency, taxes, scope and validity. |
| 4. Search visibility | Reach distinct service, industry and guide URLs with page titles, summaries, canonical URLs, social previews and a sitemap. Service pages have structured data. | On production verify Search Console ownership, submit `/sitemap.xml` and inspect representative URLs. Check indexing and search queries after release. |
| 5. Inquiry conversion | Carry a service selection into the inquiry, see what happens next and use the published email fallback. An approved calendar and reply target are optional. | Confirm the public alias reaches the monitored inbox. Use the contact checks below before enabling the calendar or a target. |
| 6. Supplier trust | Open `/trust/`, privacy and terms pages, request verification and print `/capabilities/` for procurement. | Verify credentials with issuers, entity details, working coverage, insurance and privacy language. Exchange restricted documents privately. |
| 7. Useful content | Browse 14 examples by audience or service. Open a PDF, or use one of four illustrated guides with a downloadable kit. | Assign an owner and review date to each guide. Check that files remain synthetic and retain stable URLs. |
| 8. Distribution and referrals | Use `/partners/` for a referral or joint briefing and explicitly request resource updates by email. | Run the permission-based outreach workflow. No campaign, automated subscription or social post is sent by the website. |
| 9. Public technical work | Try a warehouse/carrier reconciliation scenario from Projects. The repository landing page points to the site, project and resources. | After production release, update the GitHub organization profile, pinned repositories and public profile links. Keep client assets private. |
| 10. Lead handling and measurement | Submit a classified inquiry. Accepted mail carries a reference shared by the optional CRM handoff. Operators can calculate cohort conversion and outstanding follow-ups locally. | Configure a receiver, nominate an inbox owner and backup, and reconcile the inbox with the CRM. Review reporting definitions below. |

## Release from a checkout

1. Open the repository’s `asamarix-technologies` directory. Change service descriptions, resource metadata or industry choices in `site/catalog.mjs`. Change shared components in `site/sections.mjs`, page-specific content in `site/content/` and document metadata or shared navigation in `site/build.mjs`.
2. Run `node site/build.mjs` with Node 22 or newer. Commit the source and generated files together. Run `node site/build.mjs --check` and `node --test`. The tests use synthetic submissions and mock providers.
3. Run `python -m http.server 8000 --bind 127.0.0.1 --directory public` and open the local URL. Check phone and desktop navigation, a service inquiry, library filtering and reset, the printable capability statement, both Projects features, and PDF/ZIP downloads. Disable JavaScript to check the navigation, library and email fallback.
4. Review `dev` on Cloudflare Pages with the project root set to `asamarix-technologies` and output `public`. The generated site is committed, so the existing static deployment does not require a package install. Check preview access and its `X-Robots-Tag`. Keep preview out of search. The sitemap and canonical URLs always point to the public production domain.
5. With the owner’s approval, promote the reviewed commit through the normal production process. Verify the contact URL, unknown-page status, sitemap, social images, and that old project report links still redirect. A rollback should revert both the source and its generated files. Disabling the CRM, calendar or reply target only requires removing the corresponding setting and redeploying.

## Contact and CRM setup

The six baseline contact settings are documented in the [project README](../README.md#cloudflare-settings). Cloudflare serves the form only for an allowed, configured origin. Unconfigured previews show email without loading the challenge. The static server cannot test live delivery. Keep real provider credentials out of the repository.

| Optional setting | Behavior |
| --- | --- |
| `BOOKING_URL` | Approved HTTPS scheduling URL on calendly.com, cal.com, outlook.office.com or calendar.google.com. Use the direct page without a query, fragment, custom port or credentials. Invalid settings leave the link hidden. |
| `REPLY_BUSINESS_DAYS` | Integer from 1 through 10. Displays a reply target on the configured form. Only enable it when the inbox owner can meet it. |
| `CRM_WEBHOOK_URL` | HTTPS endpoint controlled by Asamarix or its approved processor. Use a path without URL credentials, a query or a fragment. Validate the supplier and access policy first. |
| `CRM_WEBHOOK_TOKEN` | Store as an encrypted secret. The receiver authenticates the bearer token and should accept each `Idempotency-Key` only once. Rotate it with the receiver. |

The service and resource links preselect a service when known. The Pages middleware stamps an allowlisted `utm_source` on local page links before the browser receives the HTML. It works on an immediate click and with JavaScript disabled. Tagged responses are private and uncached. The generated `public/_routes.json` routes the site's HTML pages through Functions, including ordinary visits. Allow for that request volume in Pages usage. Asset, PDF and ZIP requests use static delivery. The standalone static preview does not run middleware.

Supported categories are `linkedin`, `partner`, `referral`, `newsletter`, `event`, `github` and `search`. Missing attribution is recorded as unknown. Unrecognized query values, arbitrary referrers and personal identifiers are excluded. Do not tag links with customer names. The resource library's Copy link to results action shares the search (`q`) and service filter (`service`) without campaign tags.

Before a release, open a tagged home URL with JavaScript disabled and follow its inquiry link. Confirm that the server-rendered contact form retains the approved channel and service when selected. On mobile, activate Start inquiry with the keyboard and verify focus lands on the first field. Check one resource query in a fresh tab and compare it to the original selection.

### Repeat the buyer walkthroughs

Use the development preview and stop at the prefilled inquiry. Run a separate provider delivery check in an isolated test environment when needed.

| Buyer | Route and expected result |
| --- | --- |
| SaaS release owner | Follow a LinkedIn-tagged home link through Services to the testing offer. Read the release plan, open the API report, and check that the inquiry retains both the service and channel with scripts disabled. |
| Logistics director | Open the logistics industry guide. Launch the carrier demo directly from the dispatch question. A repeated reply keeps one booking, a mismatch holds dispatch, and the inquiry selects systems integration. |
| Business IT lead | At 390 by 844, use the mobile menu to reach the growing-business guide and choose infrastructure. The first required field fits in the first viewport and Start inquiry focuses it. |
| Procurement reviewer | Follow Trust to the capability statement. Print to A4 and US Letter and check that each is one page. Follow the founder’s verification route to a procurement inquiry. |
| Engineering manager | Search for web app, warehouse, carrier and API pentest. Combine the last query with the testing filter. Copy the link to a fresh tab, check the same result and open its PDF. |
| ERP delivery partner | From a partner-tagged home link, follow Partners to the partnership inquiry. Check the service, referring section and partner channel. |
| Buyer comparing vendors | Pause the Projects carousel for longer than one cycle, then resume. Review the labeled internal assessment and find the inquiry for comparable client work. Publish independent outcomes only with documented approval. |

After Turnstile verification, the function sends the full inquiry to the existing business inbox. Only accepted mail triggers the optional CRM request. The JSON contains `id`, `receivedAt` (UTC), `person`, `email`, `organization`, `service` (display label), `timeline` (display label), `via` and `channel`. The CRM receives no free-text message, IP or challenge response. Return a 2xx response within five seconds. Redirects are rejected. If the CRM times out or rejects delivery, the visitor still receives the email confirmation. A warning records only the inquiry reference. The inbox owner can recover the handoff using that reference. There is no background retry queue.

Use an isolated preview origin and test accounts for a supervised delivery check. Confirm one inbox message and one CRM record share an ID. Verify the receiver rejects a missing token and deduplicates a repeated ID. Turn off the receiver and check that accepted inquiries still reach the inbox. Restore or remove preview-only settings afterwards. The automated suite performs no real delivery.

## Measure response and conversion

Log each inquiry once using its ID. Assign an owner, a next action and a date. Record qualification when the team agrees there is a viable need, decision maker and next step. Record a meeting when held and a proposal when actually sent. Mark a deal won after acceptance. Mark it lost only when closed. Record reasons and sensitive details only in the approved CRM.

Create a local JSON export containing one row per inquiry received within the chosen reporting period. Keep all milestones updated through the reporting date. Use `ops/example.json` for the complete input shape. Required fields are `id`, `stage`, `channel` and `received`. Open stages also need `nextAction`. Add `replied`, `meeting`, `qualified` and `proposed` as milestones occur. Use ISO calendar dates in a single business time zone. Use recognized channel codes or `unknown`. No names, messages or emails are needed.

```sh
node ops/pipeline.mjs ops/example.json 2026-11-30
```

The result includes counts by current stage and acquisition channel, percentages of inquiries qualified and attending a meeting, wins divided by proposals, wins divided by closed decisions, median first reply in calendar days, and overdue or due-today follow-ups. A null percentage means the denominator was zero. Reply time covers only records with a reply, so review the reply count too. The report uses the supplied stage snapshot. Historical reports require a contemporaneous snapshot. Keep real exports outside both Git and the web root.

Each week reconcile accepted email IDs, review due follow-ups and record the owner’s next step. Each month compare a fixed intake cohort by channel and offer. Use aggregate landing-page visits from the approved hosting analytics separately if available. Unknown traffic, email-only inquiries and blocked tracking affect attribution. Do not treat a download as a qualified lead.
