# Ballet costume shop (demo)

A demo online shop for ballet costumes: browse costumes by photo, pick a size,
and pay with a Stripe **test** card. No real charges are ever made.

Built with Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4.

## Run it locally

```bash
npm install
cp .env.example .env.local   # optional: a Stripe test key
npm run dev                  # http://localhost:3000
```

Checks: `npm run lint`, `npm run typecheck`, `npm run build`.

## Where things live

| Path | What it is |
| --- | --- |
| `src/data/costumes.json` | The sample catalog, used when Supabase isn't set up. Prices are in cents. |
| `src/lib/catalog.ts` | Loads costumes and photos (server only): from Supabase when it's set up, otherwise from `costumes.json`. Cached, refreshed every minute or so. |
| `src/lib/supabase.ts` | The server-side Supabase client (reads `SUPABASE_URL` and `SUPABASE_SECRET_KEY`). |
| `src/app/checkout/actions.ts` | `placeTestOrder()`: re-prices the cart and saves the order to Supabase's `orders` table. |
| `supabase/` | `setup.sql` (tables and photo bucket) and `sample-costumes.sql` (the six sample costumes). |
| `netlify/functions/keep-supabase-awake.mts` | A daily ping so the free Supabase project never pauses. |
| `src/lib/costumes.ts` | Costume types (`Costume`, `Size`, `Category`), safe for the browser. |
| `src/lib/site.ts` | Shop name, tagline, contact email, currency and flat shipping. |
| `src/lib/format.ts` | Price formatting. |
| `src/lib/cart.ts` | The cart, saved in the browser: `useCart()`, `addToCart()`, `updateQuantity()`, `removeFromCart()`, `clearCart()`. |
| `src/lib/stripe.ts` | The server-side Stripe client (reads `STRIPE_SECRET_KEY`). |
| `src/app/cart/actions.ts` | `startCheckout()`: checks the cart against the catalog, then opens Stripe Checkout, or the built-in test checkout when no Stripe key is set. |
| `src/lib/test-orders.ts` | Test order types; the last order is also kept in the browser for the confirmation page. |
| `src/components/` | Shared UI: demo banner, header, footer, costume card and image, photo gallery, size picker with Add to cart, cart view. |
| `src/app/` | Pages: `/`, `/shop`, `/costume/[slug]`, `/cart`, `/checkout` (test checkout), `/success`. |
| `public/costumes/<slug>/` | Costume photos (4:5 portrait). |

### Photos

The current photos are generated placeholders. To use real photos, put them in
`public/costumes/<slug>/` (JPG or WebP, 4:5 portrait, about 1600×2000) and
update the `photos` paths and alt text in `src/data/costumes.json`.
`npm run placeholders` regenerates placeholders for any listed photo that is
missing.

## Costumes, photos and orders in Supabase

The shop can keep its costumes, photos and orders in [Supabase](https://supabase.com)
(free plan: 500 MB of data, 1 GB of photos, no card needed). Until it's set
up, everything works from `src/data/costumes.json` as before.

### One-time setup (about 10 minutes)

1. Sign up at [supabase.com](https://supabase.com/dashboard) (signing in with GitHub is easiest) and
   click **New project**. Pick any name and a region near your customers, and
   save the database password somewhere safe (the shop doesn't need it).
2. When the project is ready, open **SQL Editor**, paste the whole of
   [`supabase/setup.sql`](supabase/setup.sql) and click **Run**. Then do the
   same with [`supabase/sample-costumes.sql`](supabase/sample-costumes.sql) to
   copy in the six sample costumes.
3. Open **Project Settings**: copy the **Project URL** (under Data API) and a
   **secret key** (under API Keys, it starts with `sb_secret_`).
4. In Netlify, open **Project configuration > Environment variables** and add
   `SUPABASE_URL` and `SUPABASE_SECRET_KEY` with those values. Then go to
   **Deploys > Trigger deploy**.

### Day to day

- **Add or edit a costume:** **Table Editor > costumes**. Price is in dollars.
  The `slug` is the costume's web address and photo folder name (lowercase
  words with dashes, like `swan-lake-white-tutu`). Untick `for_sale` to hide a
  costume without deleting it; `featured` puts it on the home page; lower
  `sort_order` numbers show first.
- **Add photos:** **Storage > costume-photos**, open (or create) the folder
  named after the costume's slug, and drag photos in. Name them like
  `1-front-view.jpg`, `2-back-view.jpg`: the number sets the order and the
  words become the description screen readers announce ("Swan Lake White
  Tutu, front view"). Use 4:5 portrait photos, under 5 MB each; about
  1600×2000 is plenty.
- **See orders:** **Table Editor > orders**, newest at the bottom (click
  `created_at` to sort).

Changes show on the site within a few minutes, with no redeploy.

## Deploy on Netlify

The free Netlify plan allows a real, commercial shop. It includes 300 credits a
month: each deploy of the live site uses 15, each GB of traffic 20, and every
10,000 visits 2. Preview links for pull requests are free. If the month's
credits run out, the site pauses until the next month.

1. Sign in at [netlify.com](https://app.netlify.com) with GitHub (the free plan is enough).
2. Choose **Add new project > Import an existing project > GitHub**, pick
   `anniewly/ballet-costume-shop`, and allow Netlify access to the repository if asked.
3. Keep the detected settings (they come from `netlify.toml`) and click **Deploy**.
4. Optional, Stripe payments: without a Stripe key the site uses its own
   test checkout (see below). To use Stripe instead, in the [Stripe dashboard](https://dashboard.stripe.com/test/apikeys)
   (test mode), copy the **Secret key** (`sk_test_...`). In Netlify, open
   **Project configuration > Environment variables**, add `STRIPE_SECRET_KEY` with
   that value, then redeploy.

After that, every push to `main` deploys the live site, and every pull request
gets its own preview link. Photos shown with `next/image` are resized by
Netlify's image CDN.

### Test checkout

**Without Stripe (default):** Checkout opens the shop's own test checkout at
`/checkout`. Enter any name, email and address and click **Place test order**;
no card is asked for and nothing is charged. With Supabase set up, the order is
saved to the `orders` table; without it, it's kept only in that browser.

**With Stripe** (`STRIPE_SECRET_KEY` set): pay with the card `4242 4242 4242 4242`, any future expiry date, any CVC and
any US address. Paid test orders appear under **Payments** in the Stripe
dashboard (test mode). Shipping is a flat fee from `src/lib/site.ts`, and
addresses are limited to the US (`src/app/cart/actions.ts`).
