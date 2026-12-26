# Exam Pass release checks

Apply the P1D changes after P1A–C. The database, webhook and checkout UI must move together. The three one-time Payment Links must have distinct URLs and IDs. Keep the case switch and episode catalog consistent with the assets actually provisioned.

## Exam Pass lengths

| Days | One-time USD | GitHub Actions secret (public URL) | Supabase function secret (plink ID) |
| --- | --- | --- | --- |
| 30 | $5.99 | REACT_APP_EXAM_PASS_LINK_30 | EXAM_PASS_PAYMENT_LINK_ID_30 |
| 90 | $11.99 | REACT_APP_EXAM_PASS_LINK_90 | EXAM_PASS_PAYMENT_LINK_ID_90 |
| 180 | $17.99 | REACT_APP_EXAM_PASS_LINK_180 | EXAM_PASS_PAYMENT_LINK_ID_180 |

The live 90-day link that already sells at $11.99 can serve as the 90-day link. Its ID may appear in both `EXAM_PASS_PAYMENT_LINK_ID_90` and `EXAM_PASS_PAYMENT_LINK_ID`. Give every live link the same settings as that one: Managed Payments on, tax collected automatically, and the confirmation page set to `https://learnmicrobes.com/mock-exam?pass=success`. The Terms and Refund Policy say the pass is sold through Link, which is only true with Managed Payments on.

Use one fixed item and quantity one per link. Disable adjustable quantity and optional products. Check the amount and term on each hosted page. The website prices are defined in `src/config/examPass.ts`. Never put a Stripe API key or signing secret in a build variable.

Compare the deployed checkout function and schema with the migrations before rollout. With approval, apply `20261225000000_exam_pass_lengths.sql` before the webhook change. The old function ignores duration and grants 90 days. Keep the old `EXAM_PASS_PAYMENT_LINK_ID` for legacy 90-day sessions. Configure all three new IDs before switching webhooks. Confirm the new webhook handles all terms before exposing the new links. Keep sandbox credentials, payment links and database separate from production.

## Learn Microbes production rollout on December 21, 2026

The SQL files in this release describe the target schema for a fresh environment. Production was upgraded manually in stages. Check the live schema, permissions and migration history before any database push. Reapplying these migrations could break active checkouts.

- The live checkout bridge and webhook deployment 8 accept old sessions and new opaque references. The `20261221000000` SQL is the stricter version and was never installed as written. `20261225000000_exam_pass_lengths.sql` and the current handler keep the live rules: account-ID orders still match, and permanent passes and subscription periods keep their own end dates. Run that one file in the SQL editor. Do not run `supabase db push`, because the live migration history does not list the manual changes. Keep the bridge until legacy clients and open orders have been reconciled. Never replay a real order to test it.
- The privacy changes and the exam claim function were installed in advance. Direct exam inserts must be disabled only after the new Pages build serves the claim-based client. Before rolling back to an insert-based client, restore its authenticated insert grant and own-row policy from the original mock exam migration.
- The private player signs matching MP4 and VTT paths under `lab-run-premium/cc-v1/`. Keep the original root objects available for the previous player during the rollback period. Only the seven free episodes belong in the site build.

## Staging rehearsal

1. Use an isolated Supabase project and Stripe test mode. Run the migrations in order, then run `supabase/tests/exam_pass_checkout.sql` against the disposable database. It creates synthetic identities and rolls back. Confirm the P1C exam claim test still passes.
2. Provide the Edge runtime with the three IDs above, the endpoint's `STRIPE_WEBHOOK_SECRET` and a restricted `STRIPE_RECONCILE_KEY` with read access to charges and disputes in the same environment. Keep these values out of the website build. The existing Supabase service role remains server-only.
3. Check `supabase/functions/stripe-webhook/index.ts` with its pinned dependencies. Run the Deno tests. Deploy to staging, keeping the existing Stripe signature verification. Subscribe to `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`, `charge.dispute.created`, `charge.dispute.updated` and `charge.dispute.closed`. Verify missing or invalid signatures fail before writes. A reconciliation outage must return 500 for retry.
4. Verify the payment link product, one-time amount, currency and final total against the displayed price. Set the existing return to `/mock-exam?pass=success` or `/pro?pass=success` on the staging domain. Use the matching build URLs above. Opening a payment link from the app supplies only a new opaque reference. Direct sales links outside the app cannot associate a buyer with a learner.
5. Sign in with test accounts. Test a paid episode, a case and a retake through checkout with a saved exam present. Confirm the waiting screen has no purchase button. Verify a delayed success with the original reference and a repeat delivery. A concurrent second learner must stay locked. Test two orders, full and partial refunds, dispute loss and win, a refund arriving first and pass expiry. Check that access on the same tab returns to the selected item. With browser storage cleared, provide general pass access after signing in.
6. Verify actual private playback, seeking, the end screen and renewal after a playback error. Verify all 14 private case records when the current case catalog is enabled. Confirm the five free cases still work. Synthetic storage objects cannot establish private media availability.
7. Reconcile the Stripe test ledger with the resulting pass records. Confirm each valid paid session maps to one learner. Resolve discrepancies before promotion.

## Cutover and recovery

Pause new checkout entry points during the coordinated switch. Keep existing pass reads and customer support available. Record the previous deployment versions. Check in-flight and legacy orders before and after switching. A reference must be issued within 30 minutes before Stripe creates the Checkout Session. Settlement may come later. Old account-ID links, missing, reused or expired references require receipt reconciliation. Do not infer account ownership from an email alone.

Review `stripe_events.outcome` for `unmatched`, `intent_mismatch` and `awaiting_checkout`. Some payment events may belong to other products. Cross-check the expected link and the order in Stripe. Check webhook failures separately because failed transactions do not write a processed event. Review historical grants and refunds separately. This migration does not backfill old events. Never replay a purchase as a new order to fix access.

Once a 30-day or 180-day pass has been sold, do not restore the previous `apply_exam_payment`. It would rewrite those passes to 90 days. Do not restore the previous webhook while the new links can still take payments, because it ignores them. Deactivate the 30-day and 180-day links first.

If fulfillment fails, pause sales, keep the event and pass records intact, and reconcile affected orders before reopening. Reverting only the client or only the webhook is unsafe. The migration removes the old grant and end function permissions. Verify the complete previous deployment and its database permissions in staging before using it as a fallback.
