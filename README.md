# Sushi Lovers

Live: https://mariam899776.github.io/sushi-lovers/

A premium Japanese restaurant site with a real online ordering platform: menu, cart, checkout with
cash on delivery, customer accounts, order tracking and a full staff dashboard.

## Stack

- **Frontend** — React 18, Vite, Tailwind CSS, React Router, Recharts, Lucide icons
- **Backend** — Supabase (Postgres, Auth, Storage, Row Level Security)
- **Hosting** — GitHub Pages (static build), at https://mariam899776.github.io/sushi-lovers/

No API server: every price, discount and delivery fee is recomputed inside a Postgres function
(`place_order`) before an order row is written, so the browser can never set its own totals.

## Features

- Home page: hero, collections, best sellers, chef's picks, offers, reviews, map and hours
- Menu with search, category filters and sorting; dish pages with ingredients, allergens, calories,
  size / spice / extras / add-ons, quantity and special instructions
- Cart with persistence between visits, discount codes and delivery fee by zone
- Checkout: guest or signed-in, delivery details, coupon validation, order confirmation with ETA
- Accounts: register, sign in, password reset, profile, saved addresses, order history, favorites, reorder
- Order tracking: seven statuses with timestamps, public tracking by order number + phone
- Admin dashboard: revenue and order charts, menu CRUD with photo upload, categories, orders with
  status control and receipts, customers, discount codes, analytics and restaurant settings
- Reviews, newsletter signup, WhatsApp link, Google Maps embed, SEO metadata

## Database

`supabase/schema.sql` creates the tables, constraints, indexes, row level security policies and the
`place_order`, `validate_coupon`, `get_order` and `track_order` functions.
`supabase/seed.sql` loads the demo menu, options, coupons, reviews and settings.

Tables: `profiles`, `categories`, `menu_items`, `menu_item_images`, `menu_item_options`, `carts`,
`cart_items`, `orders`, `order_items`, `order_status_events`, `addresses`, `favorites`, `reviews`,
`coupons`, `restaurant_settings`, `newsletter_subscribers`.

## Local setup

```bash
npm install
cp .env.example .env      # then fill in your Supabase project URL and anon key
npm run dev
```

Run `supabase/schema.sql` then `supabase/seed.sql` in the Supabase SQL editor for a fresh project.

## Deployment

`npm run build` produces a static `dist/` folder. The site is published on GitHub Pages from the `docs/` folder on `main`, which is what
`npm run build` produces with `base: '/sushi-lovers/'`. `docs/404.html` is a copy of the built
`index.html` so client-side routes resolve there too. The live copy is
https://mariam899776.github.io/sushi-lovers/ . For any other host, set
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` at build time and keep the rewrite of every path
to `index.html`.

## Admin access

Admin rights live on `profiles.is_admin`. There is no default admin shipped in this repository: set the
flag on the account that should run the restaurant:

```sql
update public.profiles set is_admin = true where email = 'you@example.com';
```

## Payments

Cash on delivery works end to end. Card payment is structured but not connected: the checkout records
`payment_method = 'card'` and `payment_status = 'unpaid'`, so a provider such as Paymob or Stripe can be
added later by creating a payment intent at checkout and updating the status from its webhook.

## Notes

- Prices are in EGP and the restaurant details (address, phone, hours, delivery zones, fees) are
  editable from Admin → Settings.
- Product photography is stock imagery used as demo content; replace it with your own from the admin
  dish form.

## Before going live

The seeded content is a working demo, not the real restaurant's data. Replace these in the admin
dashboard (**Settings**) or in the database before the site is shared with customers:

- **Phone and WhatsApp** — the seeded numbers are placeholders; put the restaurant's real line there
- **Address and map** — the map uses `map_query`; set it to the exact street address
- **Opening hours** — displayed on the home and contact pages
- **Delivery zones and fees** — ten Cairo areas are seeded; adjust the fees to the real ones
- **Social links** — Instagram and Facebook point at the networks' home pages until the profiles exist
- **Menu and prices** — 31 dishes with EGP prices; edit or extend them from **Menu**

Two things need a decision from whoever runs the restaurant:

1. **Password reset emails.** Supabase's built-in mailer only delivers to project team members until a
   custom SMTP provider is configured (Authentication → Emails). Until then, "Forgot password" will not
   reach customers.
2. **Card payments.** Cash on delivery is fully wired. Card is off (`restaurant_settings.payment_card`)
   and the checkout shows it disabled on purpose; turning it on needs a payment provider such as Paymob
   with a server-side callback that flips `payment_status` to `paid`.

## Database setup order

```text
supabase/schema.sql          tables, indexes, RLS policies, functions
supabase/seed.sql            demo menu, options, coupons, reviews, settings, demo orders
supabase/functions-extra.sql get_order and track_order
supabase/grants.sql          table privileges for the anon and authenticated roles
supabase/polish.sql          final opening hours, delivery zones and map address
supabase/polish-orders.sql   order number and kitchen-status helpers
supabase/polish-cancel.sql   customer cancellation window
supabase/photos.sql          first photography pass (external CDN links)
supabase/photos2.sql        final photography pass: dish images served from public/img/menu
```

## Tests

There are no automated tests. The flows were checked by hand against the seeded menu: signup, ordering with options, tracking an order, and the admin pages.

## How this was built

I chose the idea, wrote the requirements and decided what shipped.
An AI assistant wrote a large part of the code with me, including most of the first drafts.
I reviewed every file, ran the app and the tests, and fixed what broke.
When something did not match what I wanted, I changed it or had it redone.
The limits above are things I ran into while testing, not guesses.
