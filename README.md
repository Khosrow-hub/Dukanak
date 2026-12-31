Here is the full README in one block. Click the copy button on the code block and paste the whole thing into `README.md` in your project root.

```markdown
# Dukanak

A WhatsApp-ready mini webshop for Afghan home businesses.

Dukanak gives small shop owners a simple, shareable online storefront. The seller registers, adds products, and shares one short link in WhatsApp or Facebook. Buyers open the link on any phone, browse, add to cart, and place an order. The order reaches the seller as a clear structured record instead of scattered chat messages.

Live app: `https://dukanak.vercel.app`

---

## Who uses it

- Buyer: not logged in. Opens `/shop/:slug`, browses, carts, checks out. No account needed.
- Seller: logs in at `/app/login`. Has one shop. Sees Dashboard, Products, Customers, Settings, Upgrade, View Shop.
- Platform admin: the owner of Dukanak. A seller account whose user id is also in the `platform_admins` table. Gets an extra Admin button and access to `/app/admin` to review payments and suspend shops.

---

## What is included

Seller side:
- Register and login with email and password
- Forgot password and reset password by email
- Shop settings: name, local name, city, description, WhatsApp number, wallet number, auto generated shop link name
- Products: name, price in AFN, description, photo compressed in browser, category, real stock quantity
- Managed categories with a dropdown, add, delete
- Product variants such as Small, Medium, Large with their own price and stock
- Orders dashboard with Bento style tiles, period filters, charts, top products, low stock alerts, CSV export
- Order detail page with buyer info, copy phone, wallet number, item list
- Customers list derived from orders, grouped by phone, with total spent and order history
- Cancelling an order restores stock exactly once
- In app badge for new orders in the header
- Subscription upgrade page with HesabPay QR and manual payment submission
- Platform admin page for payments, shop suspension, and audit log

Buyer side:
- Public storefront at `/shop/:slug` with search, category chips, product grid
- Product detail with variant picker
- Cart saved in localStorage
- Checkout with name, phone, city, address, notes, cash on delivery or wallet transfer
- Order confirmation page and WhatsApp fallback message to the seller
- Buyer details remembered on the same device for faster repeat checkout

Languages and layout:
- English, Dari, Pashto
- Dropdown language switch with automatic LTR and RTL direction
- Mobile first, Bento dashboard on desktop
- Four color theme

Platform:
- Public landing page at `/`
- Seller app under `/app/...`
- Buyer storefront at `/shop/:slug`
- Row level security on every table
- Server side price calculation in `create_order`
- Server side plan limit enforcement
- Storage access scoped to each seller shop folder

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router v6 |
| State | Zustand |
| Language | i18next, react-i18next |
| Image compression | browser-image-compression |
| QR code | qrcode.react |
| Backend and DB | Supabase (Auth, Postgres, Storage, RLS) |
| Hosting | Vercel |

---

## Project structure

```
dukanak/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vercel.json
├── .env.example
├── supabase/
│   └── schema.sql
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── vite-env.d.ts
    ├── components/
    │   ├── LanguageToggle.tsx
    │   └── ui/
    │       ├── Button.tsx
    │       ├── Input.tsx
    │       └── Card.tsx
    ├── i18n/
    │   ├── index.ts
    │   ├── fa.json
    │   └── ps.json
    ├── lib/
    │   └── supabase.ts
    ├── store/
    │   ├── useShopStore.ts
    │   └── useCartStore.ts
    └── pages/
        ├── Landing.tsx
        ├── Login.tsx
        ├── Register.tsx
        ├── ForgotPassword.tsx
        ├── ResetPassword.tsx
        ├── ShopSettings.tsx
        ├── Products.tsx
        ├── Customers.tsx
        ├── Dashboard.tsx
        ├── OrderDetail.tsx
        ├── Upgrade.tsx
        ├── Admin.tsx
        ├── Storefront.tsx
        ├── ProductDetail.tsx
        ├── Cart.tsx
        ├── Checkout.tsx
        └── OrderConfirm.tsx
```

---

## Routes

Landing:
- `/` landing page

Buyer storefront:
- `/shop/:slug`
- `/shop/:slug/product/:id`
- `/shop/:slug/cart`
- `/shop/:slug/checkout`
- `/shop/:slug/order/:orderId`

Seller and admin app:
- `/app/login`
- `/app/register`
- `/app/forgot-password`
- `/app/reset-password`
- `/app/settings`
- `/app/products`
- `/app/customers`
- `/app/upgrade`
- `/app/orders/:id`
- `/app/dashboard`
- `/app/admin`

Old paths `/login`, `/dashboard`, `/products`, `/settings`, `/upgrade`, `/customers`, `/admin`, `/orders/:id`, `/register`, `/forgot-password`, `/reset-password` redirect to their `/app/...` version.

---

## Database

Main tables:

- `shops`: one row per shop, owner, slug, plan, expiry, suspension
- `products`: product info, price, stock quantity, image URL
- `categories`: per shop managed categories
- `product_variants`: size, color or model variants with own price and stock
- `orders`: order header with buyer info, payment method, status, total
- `order_items`: line items with product and variant snapshots, price snapshot
- `platform_admins`: user ids allowed into the admin area
- `subscription_payments`: manual payment submissions for plan upgrades
- `audit_logs`: admin actions with actor, action, target, details

Views:

- `public_shops`: safe columns for public storefront reads, excludes owner and plan

Key functions:

- `create_order(...)`: server side price lookup, variant support, stock check and decrement, abuse guards
- `cancel_order(order_id)`: restores stock exactly once and marks order cancelled
- `approve_payment(payment_id)`: updates shop plan and payment in one transaction, writes audit row
- `reject_payment(payment_id)`: marks rejected, writes audit row
- `set_shop_suspended(shop_id, suspended)`: suspends or reactivates with audit
- `enforce_product_limit()`: trigger enforcing plan product limits
- `is_platform_admin()`: returns true if current user is in `platform_admins`
- `is_shop_owner(shop_id)`: returns true if current user owns that shop

Storage:

- Public bucket `product_images`, seller uploads only into a folder named with her shop id, public read for buyer images.

The full schema is in `supabase/schema.sql`.

---

## Local setup

Prerequisites:
- Node.js 18 or newer
- A Supabase project, free tier is enough

Install:

```
git clone https://github.com/YOUR_USERNAME/dukanak.git
cd dukanak
npm install
```

Environment variables:

Create `.env.local` in the project root next to `package.json`:

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
```

Do not commit `.env.local`. Use `.env.example` as the template.

Set up the database:

In Supabase dashboard:
1. Open SQL Editor and run the contents of `supabase/schema.sql`.
2. Open Authentication, Sign In / Providers, and turn Confirm email off for local testing.
3. Open Authentication, URL Configuration and set:
   - Site URL: `http://localhost:5173`
   - Redirect URLs: `http://localhost:5173/**`

Make yourself admin:

Register your account in the app, then in Supabase Authentication, Users copy your user id and run in SQL Editor:

```sql
insert into public.platform_admins (user_id)
values ('YOUR-USER-ID-HERE')
on conflict do nothing;
```

Refresh the app and the Admin button appears.

Run:

```
npm run dev
```

Open `http://localhost:5173`.

---

## Deploy to Vercel

1. Push the repo to GitHub.
2. In Vercel, add new project, import the repo.
3. Framework preset Vite, build `npm run build`, output `dist`.
4. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy.
6. In Supabase Authentication, URL Configuration, set Site URL and Redirect URLs to your Vercel domain, including `https://your-url.vercel.app/**`.
7. `vercel.json` already contains the SPA rewrite so refreshing any route works.

---

## Environment variable naming note

This is a Vite project. Variables must start with `VITE_`. Do not use `NEXT_PUBLIC_` names; those are ignored by Vite and will produce a white screen with "Missing Supabase environment variables" in the console.

---

