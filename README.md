# QR Table Ordering App

A full-stack app for restaurants. Customers scan a QR code at their table, browse the menu, order from their phone, and watch the order status update in real time, no waiter needed until the food actually shows up. There's also an admin panel for managing the menu, watching active orders come in, and handling tables.

## Stack

**Backend:** Node.js, Express, Prisma, PostgreSQL, JWT, multer

**Frontend:** React, Vite, React Router

Customers don't have real accounts. They either stay anonymous or just type in a name so staff know who ordered what. The admin panel is the only part that needs an actual login (JWT based).

## Project layout

```
backend/
  prisma/           schema.prisma and the seed script
  src/
    controllers/    logic for each endpoint (public and admin/)
    routes/         Express route definitions (public and admin/)
    middleware/      JWT auth, image upload handling
    lib/            Prisma Client instance
    utils/          asyncHandler, catches errors thrown inside async route handlers
  uploads/          product images uploaded from the admin panel

frontend/
  src/
    pages/client/   the customer facing screens (table, menu, cart, bill)
    pages/admin/    the admin panel (login, menu, orders, tables)
    components/     shared components, split into client/, admin/, common/
    context/        table session, cart, admin auth
    api/            fetch wrappers for talking to the backend
```

## Running it locally

### Backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set `DATABASE_URL` to your own PostgreSQL connection, and change `JWT_SECRET` to a random string of at least 32 characters (the server refuses to start otherwise).

```bash
npm run prisma:migrate
npm run seed
npm run dev
```

The server runs on port `4000` by default.

The seed script creates an admin account: **admin@restaurant.ro** and prints a random password (or uses `ADMIN_PAROLA` if set).

Run the tests (no database needed) with `npm test` inside `backend/`.

## Security

Scanning a table's QR code returns a signed visit token; every order and bill request must send it and only works for that visit. Admin login is rate limited and uploads accept only JPG, PNG, WebP and GIF.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Vite runs on port `5173` and proxies `/api` calls to the backend on port `4000` (see `vite.config.js`).

### Using it

**Customer side:** open `http://localhost:5173/masa/{id}?token={tokenQr}`. You get the id and token for a table from the admin panel under Tables, where each table already has its own QR code generated.

**Admin side:** `http://localhost:5173/admin/login`

## How it actually works

When a customer scans the QR code, the app looks up the table and starts a **visit**, basically a session tied to that table from the moment they sit down until they pay.

Orders are linked to the visit, not directly to the table. That way a table can send more than one order (say, mains first, dessert later) and both get tracked together instead of overwriting each other.

Each order moves through `waiting`, then `preparing`, then `ready`, then `served`. The customer's phone picks up the change automatically (checks every 4 seconds), and so does the kitchen/waiter screen. No refreshing needed.

At the end, the customer asks for the bill and "pays" (this part is simulated, there's no real payment processor hooked up). Once that happens the visit closes and the table frees up for the next people.

## A few things worth knowing

Customer identification is just a name, not a real account. That was a deliberate choice to keep things simple. Adding real accounts with order history would be a natural next step if this ever needed to go further.

Payment is fully simulated. No real processor is connected anywhere.

Each order item stores its own price at the time of ordering, separate from the product's current price. So if you change a price in the admin panel later, it won't retroactively change what past orders show as their total.

You can't delete a category or product if it's already in use (a category with products in it, or a product that's shown up in an order). The admin panel nudges you to disable it instead. This is mostly to avoid breaking foreign key relationships and losing order history.

## Live demo (Render)

New > Blueprint, pick this repository. Then put the External Database URL in `backend/.env` and run `npm run seed` once from `backend/`. The free database expires after 30 days.

## Demo data

`npm run seed` also creates 40 synthetic past orders, so pairing suggestions and the wait-time estimate have something to show. They are not real data.

## Staff accounts

`npm run admin:creeaza -- email parola bucatar` (or `ospatar`, `admin`). The kitchen sees only orders, waiters also see tables.

## Online payment (test mode)

Set `STRIPE_SECRET_KEY=sk_test_...` in `backend/.env`. Without it the option reports that it is not configured. There is no webhook: the bill is closed when the customer returns from Stripe.
