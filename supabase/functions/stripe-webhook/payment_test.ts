import { paymentFor } from './payment.ts';

const event = {
  id: 'evt_fixture', type: 'checkout.session.completed', created: 2000, livemode: false,
  data: {object: { payment_status: 'paid', payment_link: 'plink_fixture', mode: 'payment',
    id: 'cs_fixture', created: 1000, payment_intent: 'pi_fixture', amount_total: 1200, currency: 'usd',
    client_reference_id: 'lm_' + 'a'.repeat(32) }}
};
function stripe(refunded = false, statuses: string[] = []): typeof fetch {
  return async input => {
    const url = new URL(String(input));
    if (url.searchParams.get('payment_intent') !== 'pi_fixture') throw Error();
    const data = url.pathname.endsWith('/charges')
      ? [{ payment_intent:'pi_fixture', paid:true, status:'succeeded', amount:1200, livemode:false, currency:'usd', refunded }]
      : statuses.map(status => ({status}));
    return Response.json({data,has_more:false});
  };
}
Deno.test('only a paid, matching checkout can grant, including delayed success', async () => {
  if (await paymentFor(event,'plink_other','',stripe())) throw Error();
  const unpaid = {...event,data:{object:{...event.data.object,payment_status:'unpaid'}}};
  if (await paymentFor(unpaid,'plink_fixture','',stripe())) throw Error();
  const result = await paymentFor({...event,type:'checkout.session.async_payment_succeeded'},'plink_fixture','test',stripe());
  if (result?.p_order?.ref !== event.data.object.client_reference_id || result.p_order.paid_at !== new Date(2000000).toISOString()) throw Error();
});
Deno.test('reconciliation considers refund and current dispute even on late checkout',async () => {
  for (const [status,expected] of [['lost','disputed'],['needs_response','disputed'],['won','won']]) {
    const result = await paymentFor(event,'plink_fixture','test',stripe(false,[status]));
    if (result?.p_state !== expected) throw Error(status);
  }
  if ((await paymentFor(event,'plink_fixture','test',stripe(true,['won'])))?.p_state !== 'refunded') throw Error();
});
Deno.test('a partial refund leaves access and a closed dispute uses current status',async () => {
  const partial = await paymentFor({...event,type:'charge.refunded'},'plink_fixture','test',stripe());
  if (partial?.p_order !== null || partial.p_state !== 'clear') throw Error();
  const closed = await paymentFor({...event,type:'charge.dispute.closed'},'plink_fixture','test',stripe(false,['won']));
  if (closed?.p_state !== 'won') throw Error();
});
Deno.test('lookup failures and inconsistent amounts must be retried',async () => {
  for (const request of [async () => new Response(null,{status:503}),stripe()]) {
    const bad = {...event,data:{object:{...event.data.object,amount_total:5}}};
    try { await paymentFor(bad,'plink_fixture','test',request); } catch { continue; }
    throw Error('Expected retry');
  }
});
