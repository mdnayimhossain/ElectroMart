# ElectroMart — Full-stack e-commerce starter

Modern React + Vite storefront and Express + MongoDB API. Includes product browsing, cart, customer authentication, checkout, order history, admin product/order management, COD, and SSLCOMMERZ hosted online checkout.

## Online payment coverage

The checkout uses the SSLCOMMERZ hosted payment page in BDT. The gateway can present the channels enabled for your merchant account, including supported local/international cards (such as Visa, Mastercard, American Express and other configured card schemes), mobile financial services (such as bKash, Nagad, Rocket, Upay and other enabled wallets), internet banking, e-wallets and eligible card EMI. Exact methods depend on your merchant agreement, account activation, issuing bank and customer eligibility. Do not promise every method until SSLCOMMERZ confirms they are enabled for your store.

The app never collects or stores card numbers, expiry dates or CVV. Customers are redirected to the provider-hosted checkout. The backend validates the returned `val_id` against SSLCOMMERZ, checks transaction ID, BDT currency and exact amount, and also handles IPN. Orders are not marked paid from a browser redirect alone.

## Requirements

- Node.js 20+ (Node 22 recommended)
- MongoDB local or hosted
- SSLCOMMERZ merchant account and credentials for live payments
- Public HTTPS deployment for the API and frontend before real gateway callbacks can work

## Run the API

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Configure `MONGO_URI`, a long random `JWT_SECRET`, admin credentials, and payment variables in `server/.env`:

```env
SSLCOMMERZ_SANDBOX=true
SSLCOMMERZ_STORE_ID=your_sandbox_store_id
SSLCOMMERZ_STORE_PASSWORD=your_sandbox_store_password
API_PUBLIC_URL=https://your-public-api-domain
CLIENT_URL=https://your-store-domain
```

Use `SSLCOMMERZ_SANDBOX=true` and sandbox credentials for testing. For live transactions, set `SSLCOMMERZ_SANDBOX=false` and use the live Store ID and Store Password issued by SSLCOMMERZ. Never commit `.env` or expose credentials in frontend code.

**Important:** `API_PUBLIC_URL` must be the publicly reachable HTTPS base URL of the deployed API. SSLCOMMERZ calls these endpoints:

- `POST /api/payments/sslcommerz/success`
- `POST /api/payments/sslcommerz/fail`
- `POST /api/payments/sslcommerz/cancel`
- `POST /api/payments/sslcommerz/ipn`

For local development, gateway callbacks need a public HTTPS tunnel pointed at port 5000; localhost is not reachable by the payment provider.

## Run the frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. Set `VITE_API_URL` in `client/.env` if the API is hosted somewhere other than `http://localhost:5000/api`.

## Before production

1. Complete SSLCOMMERZ merchant onboarding and verify which card, wallet, net-banking and EMI channels are enabled.
2. Test successful, failed, cancelled, duplicate callback, IPN and refund/reconciliation scenarios in sandbox.
3. Deploy both apps over HTTPS and configure exact public callback URLs.
4. Add operational monitoring, backups, order/payment reconciliation, rate limits and production security review.
5. Confirm stock reservation policy and refund handling with the business.

This is an integration-ready starter, not a certified or production-audited commerce platform. Payment acceptance in live mode requires merchant approval and valid live credentials.
