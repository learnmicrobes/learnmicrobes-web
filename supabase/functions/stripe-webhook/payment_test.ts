import { paymentFor } from './payment.ts';

const links = { 30: 'plink_short', 90: 'plink_fixture', 180: 'plink_long' };
const event = {
  id: 'evt_fixture', type: 'checkout.session.completed', created: 2000, livemode: false,
  data: {object: { payment_status: 'paid', payment_link: 'plink_fixture', mode: 'payment',
    id: 'cs_fixture', created: 1000, payment_intent: 'pi_fixture', amount_total: 1200, currency: 'usd',
    client_reference_id: 'lm_' + 'a'.repeat(32) }}
};
function stripe(refunded = false, statuses: string[] = [], amount = 1200): typeof fetch {
  return async input => {
    const url = new URL(String(input));
    if (url.searchParams.get('payment_intent') !== 'pi_fixture') throw Error();
    const data = url.pathname.endsWith('/charges')
      ? [{ payment_intent:'pi_fixture', paid:true, status:'succeeded', amount, livemode:false, currency:'usd', refunded }]
      : statuses.map(status => ({status}));
    return Response.json({data,has_more:false});
  };
}
Deno.test('only a paid, matching checkout can grant, including delayed success', async () => {
  if (await paymentFor(event,{...links, 90: 'plink_other'},'',stripe())) throw Error();
  const unpaid = {...event,data:{object:{...event.data.object,payment_status:'unpaid'}}};
  if (await paymentFor(unpaid,links,'',stripe())) throw Error();
  const result = await paymentFor({...event,type:'checkout.session.async_payment_succeeded'},links,'test',stripe());
  if (result?.p_order?.ref !== event.data.object.client_reference_id || result.p_order.paid_at !== new Date(2000000).toISOString()) throw Error();
});
Deno.test('reconciliation considers refund and current dispute even on late checkout',async () => {
  for (const [status,expected] of [['lost','disputed'],['needs_response','disputed'],['won','won']]) {
    const result = await paymentFor(event,links,'test',stripe(false,[status]));
    if (result?.p_state !== expected) throw Error(status);
  }
  if ((await paymentFor(event,links,'test',stripe(true,['won'])))?.p_state !== 'refunded') throw Error();
});
Deno.test('a partial refund leaves access and a closed dispute uses current status',async () => {
  const partial = await paymentFor({...event,type:'charge.refunded'},links,'test',stripe());
  if (partial?.p_order !== null || partial.p_state !== 'clear') throw Error();
  const closed = await paymentFor({...event,type:'charge.dispute.closed'},links,'test',stripe(false,['won']));
  if (closed?.p_state !== 'won') throw Error();
});
Deno.test('lookup failures and inconsistent amounts must be retried',async () => {
  for (const request of [async () => new Response(null,{status:503}),stripe()]) {
    const bad = {...event,data:{object:{...event.data.object,amount_total:5}}};
    try { await paymentFor(bad,links,'test',request); } catch { continue; }
    throw Error('Expected retry');
  }
});

Deno.test('the signed link determines days, independent of tax and client metadata', async () => {
  for (const [days, total] of [[30, 599], [90, 1199], [180, 1799], [30, 650]] as const) {
    const object = { ...event.data.object, payment_link: links[days], amount_total: total, metadata: { days: 180 } };
    for (const type of ['checkout.session.completed', 'checkout.session.async_payment_succeeded']) {
      const paid = await paymentFor({ ...event, type, data: { object } }, links, 'test', stripe(false, [], total));
      if (paid?.p_order?.days !== days || paid.p_order.amount !== total) throw Error('Incorrect grant');
    }
  }
});

Deno.test('refunds reconcile by intent even if a link is no longer configured', async () => {
  const result = await paymentFor({ ...event, type: 'charge.refunded' }, { ...links, 30: undefined }, 'test', stripe(true));
  if (result?.p_state !== 'refunded' || result.p_order !== null) throw Error('Expected full refund');
});

Deno.test('orders carrying an account ID keep it, and other references are dropped', async () => {
  const account = '0b6f7c1e-1111-4222-8333-444455556666';
  for (const [ref, expected] of [[account, account], ['someone@example.invalid', ''], [undefined, '']]) {
    const object = { ...event.data.object, client_reference_id: ref };
    const paid = await paymentFor({ ...event, data: { object } }, links, 'test', stripe());
    if (paid?.p_order?.ref !== expected) throw Error('Wrong reference');
  }
});
