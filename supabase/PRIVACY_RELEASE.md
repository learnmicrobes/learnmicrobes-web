# P1E privacy operations

Apply after P1D. This covers the website. The live service settings, retention periods and legal review remain open until verified by the owner. Never paste real records, tokens, patient data or raw network captures into the release notes.

## Data and disposal

| Purpose | Data and recipient | Lifetime and removal |
| --- | --- | --- |
| Sign-in and progress | Supabase Auth and database hold the account, optional profile, bookmarks, Learn progress, quiz attempts and mock starts. Signed-in leaderboard readers see rank, study statistics and a filtered display name. Google sign-in is optional. | Remove account-linked records on verified account deletion. Review inactive accounts and provider backups separately. |
| Study continuity | Browser storage holds guest limits, local settings, account-scoped study data, draft answers, plans, unfinished exams and playback position. Guest study work uses tab storage. Remembered sessions persist. | Sign-out can leave local work. Clear site data on each device for removal. Warn about lost drafts. Server attempt counts remain. |
| Content and hosting | GitHub Pages, Google Fonts, cdnjs and Supabase receive connection metadata. Supabase also serves private media with signed links. | Confirm provider logs, region, backup rotation and access. A direct link can reach a host with its initial query. Keep callback URLs, signed links and searches out of logs and support exports. |
| Purchase | Stripe handles card details. Our database stores temporary checkout references, event and transaction identifiers, payment status, amount, currency and dates. | Account deletion removes checkout references and detaches passes. Separate necessary financial history remains potentially identifiable through Stripe. Document the accounting and dispute schedule. |
| Optional analytics | A browser choice permits the existing GA4 tag on approved sections. The site supplies general section, activity, limited flags, offer location and selected social channel. Google can also process device data and identifiers. | Opt-out clears accessible root-path GA cookies and the local visit counter. Existing reports require separate review. Document GA retention and exports. |
| Email and feedback | Supabase lists and profile preference are separate. External forms, response sheets, support mail, downloads and mailing-provider copies require separate handling. | Remove one-time records after use or cancellation. Suppress withdrawals before any send. Review legacy rows and remove unneeded notes and exports. |

## Email permissions and requests

| Source | Scope and record |
| --- | --- |
| Home app form, app_waitlist | One launch email only. Source home_hero, created_at and app-launch-2026-12-20. |
| Atlas update forms, email_signups | Occasional new Atlas and tools updates. Source, created_at and consent version 2026-11-17. |
| Account settings, profiles | Occasional Learn Microbes updates and study-tool news. email_update_opt_in and latest change time and version account-news-2026-12-20. |
| Pro interest form, pro_waitlist | Email about requested features if they launch. Optional interests and note, created_at and feature-interest-2026-12-20. |

A version records the wording associated with a submission. Public forms do not prove ownership of the address. Historical null versions stay unknown. Verify permission and address ownership before sending. Do not merge lists or upload them to ad audiences.

1. Assign an owner and backup for support@learnmicrobes.com. Test inbound handling, cancellation, unsubscribe links and suppression in the actual sending service before outreach. The website provides email requests. It does not automate suppression or send campaigns.
2. For an opt-out, pause the requested scope promptly. For all mail, clear the account news preference and remove matching entries across all three lists, pending exports and provider queues. Keep only the minimum suppression record needed to prevent re-import. Check the forms and any spreadsheets too.
3. For access, correction or deletion, verify control through a trusted channel before disclosing records or modifying an account. Never ask for a password, full card details or patient information. Match Auth ID, verified address, other verified addresses supplied by the person, independent lists and any previously exported copies. Explain outstanding pass and local-work consequences first.
4. For confirmed deletion, revoke sessions and use the authorized Supabase Auth **hard delete** procedure. A ban or soft deletion does not run the SQL delete trigger. Verify profile, bookmarks, progress, quiz and mock records, checkout references and linked app entries are gone. Verify address-only cleanup for the confirmed address. Resolve previous addresses and conflicting account links separately. Check that paid grants are detached and inactive and refunds stay recorded.
5. Verify provider copies and separate forms, document exceptions, advise the learner about local data and reply through the verified channel. Track completion and reapply deletions and suppressions after any backup restore before resuming sends.

## Release checks

- Apply 20261221010000_privacy_preferences.sql to staging before the frontend. Use a disposable database for the rollback tests in supabase/tests. Rehearse a deletion via the actual Auth admin path. Check that unverified addresses cannot erase independent subscriptions.
- With synthetic values, inspect browser requests, console and authorized host, function and payment logs across sign-in, recovery, search, checkout, return and opt-out. Log identifiers only where required to reconcile a transaction. Restrict access and redact before sharing.
- Run a clean visit, refusal, opt-in, another tab, withdrawal, Global Privacy Control and Do Not Track. The app limits GA to HTTPS on the two production hostnames. For QA, intercept the production origin locally and replace the tag with a recorder. Verify the real tag separately in an authorized test environment with a test property. Check for duplicate page views and automatic events, query strings, page titles, form fields, referrers, account fields and checkout links.
- In GA Admin inspect linked destinations, data sharing, Google signals, ads personalization, user-provided data and enhanced measurement including history, forms, outbound clicks and site search. Disable unintended collection before launch. Verify the retention configuration and inspect historical reports for identifiers. If checks fail, keep the tag disabled.
- Earlier examples in docs/utm-links.md do not establish creative attribution under P1E. Only a recognized channel on an eligible tagged landing with existing consent reaches the custom event. The site omits campaign and creative strings. Do not treat opted-in counts as total traffic or use them alone for paid acquisition decisions.
- Record the business identity, markets, age range, provider retention and backup periods, request deadlines, contact details and applicable consent and email requirements with qualified review before expansion. Match the public notice to the verified settings.

Google references for review include [avoiding personal information](https://support.google.com/analytics/answer/6366371) and [enhanced measurement](https://support.google.com/analytics/answer/9216061).
