# ELVORA - E-commerce website (React + Node/Express + MongoDB)

University of Lahore - ADBMS semester project.
Database: **MongoDB only** (single-node replica set `rs0`, needed for transactions and triggers).

## 0. Easiest way (no commands, good for showing the website)

1. Make sure MongoDB is running.
2. Double-click **`START-ELVORA.bat`** in the ELVORA folder. It starts the server and opens the website at `http://localhost:5000`.
   The first time it installs what is needed (a few minutes, internet needed).
3. Keep the black "ELVORA server" window open while showing the website. Close it (or run `STOP-ELVORA.bat`) when you are done.
4. Only if the front-end files were changed: run `REBUILD-WEBSITE.bat` once.
5. First time only, the database needs data: run `node seed.js` once inside `backend` (see section 2).

## Brand (logo and colours)

- Logo: `frontend/src/components/Logo.jsx` (the "Spark Bag" mark + ELVORA wordmark). Brand files: `frontend/public/brand/`, favicon: `frontend/public/favicon.svg`.
- Colours (in `frontend/tailwind.config.js`): Elvora Emerald `#0F3D3E` (brand), Champagne Gold `#D9B779` (accent), Ivory `#F7F4EE` (background).
- Fonts: Marcellus (logo and big headings), Inter (all other text). They are bundled, so no internet is needed.

## 1. Setup (first time only)

1. Put the project folder anywhere (for example on your Desktop). The commands below use `ELVORA` for that folder.
2. Make sure MongoDB is running as the replica set (same way as before).
3. Backend settings: in `backend` keep your own `.env`, or copy `.env.example` to `.env`.
   Check that `MONGO_URI` matches your MongoDB user and password, and set a long random `JWT_SECRET`.

## 2. Run the backend

```
cd ELVORA\backend
npm install
node seed.js 10000 50000      # fills realistic data (10,000 products, 50,000 orders). Takes a few minutes.
npm run dev                   # API on http://localhost:5000
```
Quick data (about 1 minute): `node seed.js` (2,700 products, 8,000 orders).
Seeding only empties users, products, orders, reviews, carts and logs. Indexes and validators stay.

## 3. Run the website

Open a second terminal:
```
cd ELVORA\frontend
npm install
npm run dev                   # open http://localhost:5173
```

## 4. Demo accounts (password for all: Password123)

| Role     | Email                    |
|----------|--------------------------|
| Customer | customer1@elvora.test    |
| Seller   | seller1@elvora.test      |
| Admin    | admin@elvora.test        |

## 5. What the website has

- **Two kinds of accounts:** on Sign up you choose **Customer** (to shop) or **Seller** (to sell). Sellers also give a store name
  and phone number; the store name is shown on their products ("Sold by"). On Login you choose Customer or Seller too
  (admins can log in from either). Admin accounts can never be created from the website.
- **Security:** passwords need 8+ characters with letters and numbers; login, sign-up, forgot-password and contact
  are rate-limited; security headers are sent; other websites cannot call the API (CORS).

- **Customer:** home page (hero video, flash sale with countdown, category banners), shop with search suggestions / filters / sorting / pages,
  product page with reviews and zoom, quick-view window, wishlist (heart), slide-in cart, checkout with **coupon codes**,
  order tracking line, cancel order, **printable invoice** (Print / Save as PDF), my account (details and password), **forgot password**, contact page, about page, welcome popup.
- **Seller (`/seller`):** own products, **add / edit with photo upload, description and specifications**, restock, stats, recent stock activity, **Orders tab** (orders that contain his products).
- **Admin (`/admin`):** sales reports with charts, order management and CSV export, **add / edit products with photos (choose the seller)**, delete, discount, customers and sellers,
  reviews, coupons, contact messages, alerts / stock audit / inventory log (trigger output).
- **Coupons to try:** `WELCOME10` (10%), `SAVE500` (Rs. 500 off orders above Rs. 5,000), `ELVORA20` (20% above Rs. 10,000). `OLD2020` is expired on purpose.
  Each customer can use a coupon once. The coupon is applied inside the checkout transaction.
- The server adds these coupons by itself when they are missing, so the welcome code always works.
- Cancelling an order gives the coupon back, so the customer can use it again.
- **Forgot password:** Login page > "Forgot password?" > enter email. There is no email server in this project, so the reset link is
  shown on the page (demo mode) and printed in the backend window. The link works 30 minutes, once. On a real shop set
  `DEMO_SHOW_RESET_LINK=false` in `.env` and e-mail the link instead.
- **Photo upload:** JPG / PNG / WEBP, max 4 MB, up to 5 per product. Files are saved in `backend/uploads/` (the server checks that the file
  really is an image). The first photo is the main photo; hover a photo to make it main or remove it.

## 6. Real photos and videos

**Everything is included in the project and works offline. Nothing to download.**

- **Product photos:** `frontend/public/images/products/`, 1-3 real photos per product type (`laptop.jpg`, `laptop-2.jpg`,
  `laptop-3.jpg`). Different products of the same type start with a different photo, and the second photo appears
  when you hover a product card. Photos uploaded by sellers are always shown first.
- **Category and hero photos:** `frontend/public/images/categories/` and `frontend/public/images/hero-store.jpg`.
- **Videos** (`frontend/public/videos/`): hero background (a clothing store, no people), one per category (they play when you hover a category),
  "How it works" steps, promo banners, the seller section and the login / sign-up panels. Videos only load and play
  while they are on screen; visitors who turn off animations in their system settings see a still photo instead.
- **Credits:** photos are Creative Commons images found through Openverse (creator and licence of every photo are in
  `frontend/public/images/CREDITS.json`); videos are from Mixkit (free licence, https://mixkit.co/license/).
- To change a photo or video, replace the file with your own using the same name, then run `REBUILD-WEBSITE.bat`.

## 7. Demo of procedures / triggers / functions

```
cd ELVORA\backend
node demo-programs.js
```

## 8. Troubleshooting

- `MongooseServerSelectionError`: MongoDB is not running, or the user/password in `.env` is wrong.
- `Transaction numbers are only allowed on a replica set`: start MongoDB with the `rs0` replica set.
- Website shows a network error: backend is not running on port 5000.
- Seed or checkout says `Document failed validation`: send the full error screenshot (usually a validator on `inventory_log` or `alerts`).
- Port busy: close the old terminal running node, or change `PORT` in `.env`.

## Marketplace features (catalogue upgrade)

- **9 categories**: Electronics, Clothing, Home, Books, Beauty, Accessories, Sports, Groceries, Furniture.
- **Real brands and models** (Apple, Samsung, Nike, Gul Ahmed, Dior, Rolex, Dawlance, Interwood...) with prices in PKR.
  The catalogue lives in `backend/catalog.js`; every model has its own clean photos in `frontend/public/images/products/`
  (product photos from DummyJSON; category videos from Mixkit, free licence).
- **Product page**: size and colour choice for clothing and shoes, delivery date estimate, 7-day returns and warranty box,
  seller scorecard (rating, positive reviews, number of products), and **questions & answers** (customers ask, the seller answers;
  sellers can see their questions at `GET /api/seller/questions`). New collection: `product_questions`.
- **Payments**: cash on delivery, card, JazzCash and Easypaisa. All online payments are demo payments: no real money is charged.
  The server updates the `orders` collection's `$jsonSchema` validator at startup so it accepts the new payment methods.

### Upgrading an existing database (keeps users and orders)

```
cd backend
node upgrade-catalog.js
```

This renames and re-photographs the products, adds the 4 new sellers (`seller11` to `seller14@elvora.test`, password `Password123`)
and some demo questions. Users, orders, reviews, carts and stock are kept. A fresh `node seed.js` already creates the new catalogue.
