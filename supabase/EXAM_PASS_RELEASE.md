# Exam Pass release checks

Apply the P1D changes after P1A–C. The database, webhook and checkout UI must move together. The current payment link sells one 90-day term. Keep the case switch and episode catalog consistent with the assets actually provisioned.

## Learn Microbes production rollout on December 21, 2026

The SQL files in this release describe the target schema for a fresh environment. Production was upgraded manually in stages. Check the live schema, permissions and migration history before any database push. Reapplying these migrations could break active checkouts.

- The live checkout bridge and webhook deployment 8 accept old sessions and new opaque references. The checked-in checkout SQL and handler represent the eventual strict version. Keep the bridge until legacy clients and open orders have been reconciled. Never replay a real order to test it.
- The privacy changes and the exam claim function were installed in advance. Direct exam inserts must be disabled only after the new Pages build serves the claim-based client. Before rolling back to an insert-based client, restore its authenticated insert grant and own-row policy from the original mock exam migration.
- The private player signs matching MP4 and VTT paths under `lab-run-premium/cc-v1/`. Keep the original root objects available for the previous player during the rollback period. Only the seven free episodes belong in the site build.

## Staging rehearsal

1. Use an isolated Supabase project and Stripe test mode. Run the migrations in order, then run `supabase/tests/exam_pass_checkout.sql` against the disposable database. It creates synthetic identities and rolls back. Confirm the P1C exam claim test still passes.
2. Provide the Edge runtime with `EXAM_PASS_PAYMENT_LINK_ID`, the endpoint's `STRIPE_WEBHOOK_SECRET` and a restricted `STRIPE_RECONCILE_KEY` with read access to charges and disputes in the same environment. Keep these values out of the website build. The existing Supabase service role remains server-only.
3. Check `supabase/functions/stripe-webhook/index.ts` with its pinned dependencies. Run the Deno tests. Deploy to staging, keeping the existing Stripe signature verification. Subscribe to `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`, `charge.dispute.created`, `charge.dispute.updated` and `charge.dispute.closed`. Verify missing or invalid signatures fail before writes. A reconciliation outage must return 500 for retry.
4. Verify the payment link product, one-time amount, currency and final total against the displayed price. Set the existing return to `/mock-exam?pass=success` or `/pro?pass=success` on the staging domain. Use the matching build variables `REACT_APP_EXAM_PASS_LINK` and `REACT_APP_EXAM_PASS_PRICE`. Opening a payment link from the app supplies only a new opaque reference. Direct sales links outside the app cannot associate a buyer with a learner.
5. Sign in with test accounts. Test a paid episode, a case and a retake through checkout with a saved exam present. Confirm the waiting screen has no purchase button. Verify a delayed success with the original reference and a repeat delivery. A concurrent second learner must stay locked. Test two orders, full and partial refunds, dispute loss and win, a refund arriving first and pass expiry. Check that access on the same tab returns to the selected item. With browser storage cleared, provide general pass access after signing in.
6. Verify actual private playback, seeking, the end screen and renewal after a playback error. Verify all 14 private case records when the current case catalog is enabled. Confirm the five free cases still work. Synthetic storage objects cannot establish private media availability.
7. Reconcile the Stripe test ledger with the resulting pass records. Confirm each valid paid session maps to one learner. Resolve discrepancies before promotion.

## Cutover and recovery

Pause new checkout entry points during the coordinated switch. Keep existing pass reads and customer support available. Record the previous deployment versions. Check in-flight and legacy orders before and after switching. A reference must be issued within 30 minutes before Stripe creates the Checkout Session. Settlement may come later. Old account-ID links, missing, reused or expired references require receipt reconciliation. Do not infer account ownership from an email alone.

Review `stripe_events.outcome` for `unmatched`, `intent_mismatch` and `awaiting_checkout`. Some payment events may belong to other products. Cross-check the expected link and the order in Stripe. Check webhook failures separately because failed transactions do not write a processed event. Review historical grants and refunds separately. This migration does not backfill old events. Never replay a purchase as a new order to fix access.

If fulfillment fails, pause sales, keep the event and pass records intact, and reconcile affected orders before reopening. Reverting only the client or only the webhook is unsafe. The migration removes the old grant and end function permissions. Verify the complete previous deployment and its database permissions in staging before using it as a fallback.
