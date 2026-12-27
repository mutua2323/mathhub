const express = require('express');
const premium = require('./premium.json');
const { CONSUMER_KEY, CONSUMER_SECRET, SHORTCODE, TILL, PASSKEY, BASE_URL,
  DARAJA = 'https://sandbox.safaricom.co.ke', PORT = 3000 } = process.env;
premium.kcse = require('./bank-kcse.json');
premium.kcpe = require('./bank-kcpe.json');
const prices = { kcse: 500, kcpe: 250 };
const orders = new Map(), lastPush = new Map(); // in memory: lost on restart
const app = express();
app.use(express.json(), express.static('public'));

async function daraja(path, body) {
  const auth = Buffer.from(`${CONSUMER_KEY}:${CONSUMER_SECRET}`).toString('base64');
  const t = await (await fetch(`${DARAJA}/oauth/v1/generate?grant_type=client_credentials`,
    { headers: { Authorization: `Basic ${auth}` } })).json();
  const r = await fetch(DARAJA + path, { method: 'POST', body: JSON.stringify(body),
    headers: { Authorization: `Bearer ${t.access_token}`, 'Content-Type': 'application/json' } });
  return r.json();
}
function signed() {
  const Timestamp = new Date(Date.now() + 3 * 3600e3).toISOString().replace(/\D/g, '').slice(0, 14);
  return { BusinessShortCode: SHORTCODE, Timestamp,
    Password: Buffer.from(SHORTCODE + PASSKEY + Timestamp).toString('base64') };
}
premium.kcse.push(...premium.p1.map(x => ({ ...x, t: 'Mock Paper 1' })));
app.post('/api/pay', async (req, res) => {
  try {
    const { product } = req.body;
    const phone = String(req.body.phone).replace(/\D/g, '').replace(/^0/, '254');
    if (!/^254[17]\d{8}$/.test(phone) || !Object.hasOwn(prices, product))
      return res.status(400).json({ error: 'Enter a valid Safaricom number.' });
    if (Date.now() - (lastPush.get(phone) || 0) < 60000)
      return res.status(429).json({ error: 'Wait one minute before trying again.' });
    lastPush.set(phone, Date.now());
    const r = await daraja('/mpesa/stkpush/v1/processrequest', { ...signed(),
      TransactionType: process.env.TXTYPE || 'CustomerBuyGoodsOnline', Amount: prices[product],
      PartyA: phone, PartyB: TILL, PhoneNumber: phone,
      CallBackURL: `${BASE_URL}/api/callback`,
      AccountReference: 'MathsHub', TransactionDesc: 'Revision set' });
    if (r.ResponseCode !== '0') throw Error(r.errorMessage);
    orders.set(r.CheckoutRequestID, product);
    res.json({ id: r.CheckoutRequestID });
  } catch (e) { console.error(e); res.status(502).json({ error: 'Could not reach M-Pesa. Try again.' }); }
});
// Daraja needs a callback URL. Payment is confirmed by querying Safaricom, never by trusting this.
app.post('/api/callback', (req, res) => res.json({ ResultCode: 0, ResultDesc: 'Accepted' }));
app.post('/api/status', async (req, res) => {
  try {
    const product = orders.get(req.body.id);
    if (!product) return res.status(404).json({ error: 'Order not found.' });
    const r = await daraja('/mpesa/stkpushquery/v1/query', { ...signed(), CheckoutRequestID: req.body.id });
    if (r.ResultCode === undefined) return res.json({ state: 'pending' });
    if (String(r.ResultCode) !== '0')
      return res.json({ state: String(r.ResultCode) === '4999' ? 'pending' : 'failed' });
    res.json({ state: 'paid', questions: premium[product] });
  } catch (e) { console.error(e); res.json({ state: 'pending' }); }
});
app.listen(PORT, () => console.log(`http://localhost:${PORT}`));
