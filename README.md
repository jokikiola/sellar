# Sacred But Fully Known

Sellar is the storefront for Funke Allen’s book *Sacred But Fully Known*. Readers can browse the catalog, create an account, buy a hard copy or e-copy with Paystack, track orders, download a paid e-book, leave a review, and send an enquiry. An admin area covers books, orders, users, reviews, FAQs, legal pages, and enquiries.

Live site: [https://sellar-orcin.vercel.app](https://sellar-orcin.vercel.app)

![Sacred But Fully Known homepage](docs/screenshot-home.png)

## Features

- Landing page, catalog, and book details, with reviews, author notes, FAQs, and contact
- Light, dark, and system theme
- Email sign-up, sign-in, Google sign-in, and password reset
- Hard-copy checkout with delivery address, and e-copy checkout with download after payment
- Paystack payments (card, bank transfer, USSD, QR) with webhook signature checks and amount matching
- Order history and delivery status for signed-in customers
- Private e-book download from Supabase Storage after a successful payment
- Admin dashboard for catalog, orders, users, reviews, FAQs, legal copy, and enquiries
- In-memory rate limits on sign-in, sign-up, password reset, orders, reviews, and enquiries

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy the example environment file and fill in your keys:

```bash
cp .env.example .env.local
```

Required values:

- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the Supabase project
- `SUPABASE_SERVICE_ROLE_KEY` for server-side order, payment, and download work
- `PAYSTACK_SECRET_KEY` for checkout and webhook verification
- `NEXT_PUBLIC_SITE_URL` for local redirects (`http://localhost:3001` in the example)
- `SITE_URL` as the public origin used by the server at runtime
- `PAYSTACK_CALLBACK_ORIGIN` as an HTTPS origin Paystack can redirect to (an ngrok URL while developing)

3. Apply the SQL files in `supabase/migrations/` to the Supabase project, in filename order.

4. In Supabase Auth, enable email and Google sign-in, and add your site URL plus `/auth/callback` as a redirect URL.

5. Promote an admin after that user has signed up:

```sql
update public.profiles
set role = 'admin'
where email = 'you@example.com';
```

6. Upload each e-copy PDF to the private `ebooks` bucket, or send it to `POST /api/products/<id>/file` as multipart field `file`.

7. Point the Paystack webhook at `https://YOUR_DOMAIN/api/paystack/webhook`.

8. Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If you set `NEXT_PUBLIC_SITE_URL` to port 3001, run `npm run dev -- --port 3001`.

## Tests

```bash
npm test
```

The suite covers Paystack webhook signatures, paid-amount mismatches, and the in-memory rate limiter.

## Rate limiting

`lib/rate-limit.ts` keeps attempt counts in a process-local `Map`. That is fine for one server, but the counts reset on restart and are not shared if the app runs on more than one instance. At scale, move the store to Redis or to the database so every instance sees the same limits.
