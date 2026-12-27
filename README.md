# Run
1. Node 20.6+. `npm install`
2. Copy `.env.example` to `.env`, fill in Daraja keys, then `npm start`.

BASE_URL must be a public HTTPS address. Test in the sandbox first (use the sandbox
paybill shortcode and change TransactionType to CustomerPayBillOnline).
For live Buy Goods: SHORTCODE is the store/head office number, TILL is the till number,
and DARAJA=https://api.safaricom.co.ke.
Host on a service that runs Node; static hosting alone cannot take payments.
